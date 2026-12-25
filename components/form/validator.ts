import type { Locale } from "../locale/types";
import type { FormInstance, Rule, RuleObject } from "./context";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_RE = /^(https?:\/\/)[\w.-]+(\.[\w.-]+)+([/?#].*)?$/i;

function formatMsg(template: string, vars: Record<string, string | number | undefined>): string {
  return template.replace(/\$\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ""));
}

function isEmpty(val: unknown): boolean {
  if (val === undefined || val === null) return true;
  if (typeof val === "string" && val.length === 0) return true;
  if (Array.isArray(val) && val.length === 0) return true;
  return false;
}

export interface ValidateResult {
  errors: string[];
  warnings: string[];
}

async function runSingleRule(
  rule: RuleObject,
  rawValue: unknown,
  label: string,
  messages: Locale["Form"]["defaultValidateMessages"],
  customMessages?: Record<string, string>
): Promise<string | null> {
  const value = rule.transform ? rule.transform(rawValue) : rawValue;
  const pickMsg = (fallback: string) =>
    typeof rule.message === "string" ? rule.message : fallback;

  const tpl = (key: keyof Locale["Form"]["defaultValidateMessages"]) =>
    customMessages?.[key] ?? messages[key];

  // Custom async/sync validator
  if (rule.validator) {
    try {
      await rule.validator(rule, value);
      return null;
    } catch (err) {
      if (typeof rule.message === "string") return rule.message;
      if (err instanceof Error) return err.message;
      return String(err);
    }
  }

  // Required check
  if (rule.required) {
    const empty = rule.type === "boolean" ? value !== true : isEmpty(value);
    if (empty) {
      return pickMsg(formatMsg(tpl("required"), { label }));
    }
  }

  if (isEmpty(value)) return null;

  // Whitespace check
  if (rule.whitespace && typeof value === "string" && value.trim().length === 0) {
    return pickMsg(formatMsg(tpl("whitespace"), { label }));
  }

  // Type check
  if (rule.type) {
    let valid = true;
    switch (rule.type) {
      case "string":
        valid = typeof value === "string";
        break;
      case "number":
        valid = typeof value === "number" && Number.isFinite(value);
        break;
      case "integer":
        valid = typeof value === "number" && Number.isInteger(value);
        break;
      case "float":
        valid = typeof value === "number" && Number.isFinite(value) && !Number.isInteger(value);
        break;
      case "boolean":
        valid = typeof value === "boolean";
        break;
      case "array":
        valid = Array.isArray(value);
        break;
      case "object":
        valid = typeof value === "object" && value !== null && !Array.isArray(value);
        break;
      case "email":
        valid = typeof value === "string" && EMAIL_RE.test(value);
        break;
      case "url":
        valid = typeof value === "string" && URL_RE.test(value);
        break;
      case "date":
        valid =
          value instanceof Date
            ? !Number.isNaN(value.getTime())
            : typeof value === "string" && !Number.isNaN(Date.parse(value));
        break;
    }
    if (!valid) {
      return pickMsg(formatMsg(tpl("type"), { label, type: rule.type }));
    }
  }

  // Pattern check (reset lastIndex for /g or /y flags)
  if (rule.pattern && typeof value === "string") {
    rule.pattern.lastIndex = 0;
    if (!rule.pattern.test(value)) {
      return pickMsg(formatMsg(tpl("pattern"), { label }));
    }
  }

  // Enum check
  if (rule.enum && !rule.enum.includes(value)) {
    return pickMsg(formatMsg(tpl("enum"), { label, enum: rule.enum.join(", ") }));
  }

  // Length / min / max checks
  if (typeof value === "string" || Array.isArray(value)) {
    if (rule.len !== undefined && value.length !== rule.len) {
      return pickMsg(formatMsg(tpl("lenString"), { label, len: rule.len }));
    }
    if (rule.min !== undefined && value.length < rule.min) {
      return pickMsg(formatMsg(tpl("minString"), { label, min: rule.min }));
    }
    if (rule.max !== undefined && value.length > rule.max) {
      return pickMsg(formatMsg(tpl("maxString"), { label, max: rule.max }));
    }
  } else if (typeof value === "number") {
    if (rule.len !== undefined && value !== rule.len) {
      return pickMsg(formatMsg(tpl("lenString"), { label, len: rule.len }));
    }
    if (rule.min !== undefined && value < rule.min) {
      return pickMsg(formatMsg(tpl("minNumber"), { label, min: rule.min }));
    }
    if (rule.max !== undefined && value > rule.max) {
      return pickMsg(formatMsg(tpl("maxNumber"), { label, max: rule.max }));
    }
  }

  return null;
}

export async function validateRules(
  rules: Rule[],
  value: unknown,
  form: FormInstance,
  label: string,
  messages: Locale["Form"]["defaultValidateMessages"],
  customMessages?: Record<string, string>,
  options: { validateFirst?: boolean | "parallel"; triggerName?: string } = {}
): Promise<ValidateResult> {
  const resolvedRules: RuleObject[] = rules
    .map((r) => (typeof r === "function" ? r(form) : r))
    .filter((r) => {
      if (!options.triggerName || !r.validateTrigger) return true;
      const list = Array.isArray(r.validateTrigger) ? r.validateTrigger : [r.validateTrigger];
      return list.includes(options.triggerName);
    });

  const errors: string[] = [];
  const warnings: string[] = [];

  if (options.validateFirst === "parallel") {
    const results = await Promise.all(
      resolvedRules.map(async (rule) => ({
        rule,
        msg: await runSingleRule(rule, value, label, messages, customMessages),
      }))
    );
    for (const { rule, msg } of results) {
      if (!msg) continue;
      if (rule.warningOnly) warnings.push(msg);
      else {
        errors.push(msg);
        break;
      }
    }
    return { errors, warnings };
  }

  for (const rule of resolvedRules) {
    const msg = await runSingleRule(rule, value, label, messages, customMessages);
    if (!msg) continue;
    if (rule.warningOnly) warnings.push(msg);
    else {
      errors.push(msg);
      if (options.validateFirst) break;
    }
  }

  return { errors, warnings };
}
