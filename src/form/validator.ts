import {
  isArray,
  isBool,
  isError,
  isFiniteNumber,
  isInteger,
  isNullish,
  isNumber,
  isObject,
  isString,
  isValidDate,
} from "_utils/index";
import type { Locale } from "../locale/types";
import type { FormInstance, Rule, RuleObject } from "./context";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_RE = /^(https?:\/\/)[\w.-]+(\.[\w.-]+)+([/?#].*)?$/i;

function formatMsg(template: string, vars: Record<string, string | number | undefined>): string {
  return template.replace(/\$\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ""));
}

function isEmpty(val: unknown): boolean {
  if (isNullish(val)) return true;
  if (isString(val) && val.length === 0) return true;
  if (isArray(val) && val.length === 0) return true;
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
  customMessages?: Record<string, string>,
  messageVariables?: Record<string, string>
): Promise<string | null> {
  const value = rule.transform ? rule.transform(rawValue) : rawValue;
  const pickMsg = (fallback: string) =>
    isString(rule.message) ? formatMsg(rule.message, { label, ...messageVariables }) : fallback;

  const tpl = (key: keyof Locale["Form"]["defaultValidateMessages"]) =>
    customMessages?.[key] ?? messages[key];

  // Custom async/sync validator
  if (rule.validator) {
    try {
      await rule.validator(rule, value);
      return null;
    } catch (err) {
      if (isString(rule.message)) return rule.message;
      if (isError(err)) return err.message;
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
  if (rule.whitespace && isString(value) && value.trim().length === 0) {
    return pickMsg(formatMsg(tpl("whitespace"), { label }));
  }

  // Type check
  if (rule.type) {
    let valid = true;
    switch (rule.type) {
      case "string":
        valid = isString(value);
        break;
      case "number":
        valid = isFiniteNumber(value);
        break;
      case "integer":
        valid = isInteger(value);
        break;
      case "float":
        valid = isFiniteNumber(value) && !isInteger(value);
        break;
      case "boolean":
        valid = isBool(value);
        break;
      case "array":
        valid = isArray(value);
        break;
      case "object":
        valid = isObject(value) && !isArray(value);
        break;
      case "email":
        valid = isString(value) && EMAIL_RE.test(value);
        break;
      case "url":
        valid = isString(value) && URL_RE.test(value);
        break;
      case "date":
        valid = isValidDate(value) || (isString(value) && !Number.isNaN(Date.parse(value)));
        break;
    }
    if (!valid) {
      return pickMsg(formatMsg(tpl("type"), { label, type: rule.type }));
    }
  }

  // Pattern check (reset lastIndex for /g or /y flags)
  if (rule.pattern && isString(value)) {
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
  if (isString(value) || isArray(value)) {
    if (rule.len !== undefined && value.length !== rule.len) {
      return pickMsg(formatMsg(tpl("lenString"), { label, len: rule.len }));
    }
    if (rule.min !== undefined && value.length < rule.min) {
      return pickMsg(formatMsg(tpl("minString"), { label, min: rule.min }));
    }
    if (rule.max !== undefined && value.length > rule.max) {
      return pickMsg(formatMsg(tpl("maxString"), { label, max: rule.max }));
    }
  } else if (isNumber(value)) {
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
  options: {
    validateFirst?: boolean | "parallel";
    triggerName?: string;
    messageVariables?: Record<string, string>;
  } = {}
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
    if (resolvedRules.length === 0) {
      return { errors, warnings };
    }
    return new Promise<ValidateResult>((resolve) => {
      let settled = false;
      let remaining = resolvedRules.length;
      const warningByIndex = Array.from<string | undefined>({ length: resolvedRules.length });

      const collectWarnings = (): string[] =>
        warningByIndex.filter((w): w is string => w !== undefined);

      const finishRule = (rule: RuleObject, index: number, msg: string | null) => {
        if (settled) return;
        remaining -= 1;
        if (msg) {
          if (rule.warningOnly) {
            warningByIndex[index] = msg;
          } else {
            settled = true;
            resolve({ errors: [msg], warnings: collectWarnings() });
            return;
          }
        }
        if (remaining === 0) {
          settled = true;
          resolve({ errors: [], warnings: collectWarnings() });
        }
      };

      for (let i = 0; i < resolvedRules.length; i++) {
        const rule = resolvedRules[i];
        void runSingleRule(
          rule,
          value,
          label,
          messages,
          customMessages,
          options.messageVariables
        ).then(
          (msg) => finishRule(rule, i, msg),
          (err) => finishRule(rule, i, isError(err) ? err.message : String(err))
        );
      }
    });
  }

  for (const rule of resolvedRules) {
    const msg = await runSingleRule(
      rule,
      value,
      label,
      messages,
      customMessages,
      options.messageVariables
    );
    if (!msg) continue;
    if (rule.warningOnly) warnings.push(msg);
    else {
      errors.push(msg);
      if (options.validateFirst) break;
    }
  }

  return { errors, warnings };
}
