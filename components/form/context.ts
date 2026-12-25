import {
  createComponent,
  createContext,
  createMemo,
  untrack,
  useContext,
  type Accessor,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SizeType, VariantType } from "../config-provider/context";

export type NamePath = string | number | Array<string | number>;
export type ValidateStatus = "" | "success" | "warning" | "error" | "validating";
export type FormLayout = "horizontal" | "vertical" | "inline";
export type RequiredMark =
  | boolean
  | "optional"
  | ((label: JSX.Element, info: { required: boolean }) => JSX.Element);

export type RuleType =
  | "string"
  | "number"
  | "boolean"
  | "array"
  | "object"
  | "email"
  | "url"
  | "integer"
  | "float"
  | "date";

export interface RuleObject {
  required?: boolean;
  type?: RuleType;
  min?: number;
  max?: number;
  len?: number;
  pattern?: RegExp;
  enum?: unknown[];
  whitespace?: boolean;
  message?: string | JSX.Element;
  warningOnly?: boolean;
  validateTrigger?: string | string[];
  transform?: (value: unknown) => unknown;
  validator?: (rule: RuleObject, value: unknown) => Promise<void> | void;
}

export type Rule = RuleObject | ((form: FormInstance) => RuleObject);

export interface FieldError {
  name: Array<string | number>;
  errors: string[];
  warnings: string[];
}

export interface FieldData {
  name: NamePath;
  value?: unknown;
  touched?: boolean;
  validating?: boolean;
  errors?: string[];
  warnings?: string[];
  validated?: boolean;
}

export interface ValidateErrorEntity<Values = Record<string, unknown>> {
  values: Values;
  errorFields: FieldError[];
  outOfDate: boolean;
}

export interface ValidateFieldsOptions {
  validateOnly?: boolean;
  recursive?: boolean;
}

export interface FormInstance<Values = Record<string, unknown>> {
  getFieldValue: (name: NamePath) => unknown;
  getFieldsValue: (nameList?: NamePath[] | true) => Values;
  setFieldValue: (name: NamePath, value: unknown) => void;
  setFieldsValue: (values: Partial<Values>) => void;
  resetFields: (fields?: NamePath[]) => void;
  validateFields: (nameList?: NamePath[], options?: ValidateFieldsOptions) => Promise<Values>;
  submit: () => void;
  getFieldError: (name: NamePath) => string[];
  getFieldWarning: (name: NamePath) => string[];
  getFieldsError: (nameList?: NamePath[]) => FieldError[];
  isFieldTouched: (name: NamePath) => boolean;
  isFieldsTouched: (nameList?: NamePath[] | boolean, allTouched?: boolean) => boolean;
  isFieldValidating: (name: NamePath) => boolean;
  scrollToField: (name: NamePath, options?: ScrollIntoViewOptions) => void;
  setFields: (fields: FieldData[]) => void;
  getInternalHooks: (key: symbol) => FormInternalHooks | null;
}

export interface FormFieldEntity {
  id: string;
  namePath: Array<string | number>;
  rules: () => Rule[];
  validateTrigger: () => string[];
  validateFirst: () => boolean | "parallel";
  preserve: () => boolean;
  initialValue: () => unknown;
  getLabel?: () => string | undefined;
  focus?: () => void;
  getElement?: () => HTMLElement | null;
}

export interface FormInternalHooks {
  registerField: (entity: FormFieldEntity) => () => void;
  setCallbacks: (cbs: FormCallbacks) => void;
  setInitialValues: (values: Record<string, unknown>, init: boolean, silent?: boolean) => void;
  setValidateMessages: (messages: Record<string, string> | undefined) => void;
  setPreserve: (preserve: boolean) => void;
  getFieldMeta: (name: NamePath) => {
    errors: string[];
    warnings: string[];
    touched: boolean;
    validating: boolean;
    validated: boolean;
  };
  dispatchValueChange: (name: NamePath, value: unknown) => void;
  dispatchFieldBlur: (name: NamePath) => void;
  validateSingleField: (name: NamePath, triggerName?: string) => Promise<void>;
  subscribeField: (name: NamePath, listener: () => void) => () => void;
  getStoreVersion: Accessor<number>;
  notifyVersion: () => void;
  getFieldValueReactive: (name: NamePath) => unknown;
}

export interface FormCallbacks<Values = Record<string, unknown>> {
  onFinish?: (values: Values) => void;
  onFinishFailed?: (errorInfo: ValidateErrorEntity<Values>) => void;
  onValuesChange?: (changedValues: Record<string, unknown>, allValues: Values) => void;
  onFieldsChange?: (changedFields: FieldData[], allFields: FieldData[]) => void;
}

export const INTERNAL_HOOK_KEY = Symbol("SUI_FORM_INTERNAL");

export interface FormContextValue {
  form: FormInstance;
  name?: string;
  layout: FormLayout;
  labelCol?: { span?: number; offset?: number; flex?: string | number };
  wrapperCol?: { span?: number; offset?: number; flex?: string | number };
  labelAlign?: "left" | "right";
  labelWrap?: boolean;
  colon: boolean;
  requiredMark: RequiredMark;
  size?: SizeType;
  disabled?: boolean;
  variant?: VariantType;
  validateTrigger: string | string[] | false;
  preserve: boolean;
  feedbackIcons?: (info: {
    status: ValidateStatus;
    errors?: JSX.Element[];
    warnings?: JSX.Element[];
  }) => Partial<Record<"success" | "warning" | "error", JSX.Element>>;
}

export interface FormItemInputContextValue {
  id?: string;
  namePath?: Array<string | number>;
  status: ValidateStatus;
  hasFeedback?: boolean;
  feedbackIcon?: JSX.Element;
  ariaDescribedBy?: string;
  isFormItemInput: true;
  errors: string[];
  warnings: string[];
  isBound: boolean;
  valuePropName: string;
  getValue: () => unknown;
  onFieldChange: (val: unknown) => void;
  onFieldBlur: () => void;
}

export interface FormProviderContextValue {
  validateMessages?: () => Record<string, string> | undefined;
  registerForm: (name: string, form: FormInstance) => () => void;
  triggerFormChange: (
    name: string,
    info: { changedFields: FieldData[]; forms: Record<string, FormInstance> }
  ) => void;
  triggerFormFinish: (
    name: string,
    info: { values: Record<string, unknown>; forms: Record<string, FormInstance> }
  ) => void;
}

export interface FormListPrefixContextValue {
  prefixPath: Array<string | number>;
}

// Optional contexts MUST default to null (Solid 2.0 treats undefined as missing provider)
export const FormContext = createContext<Accessor<FormContextValue> | null>(null);
export const FormItemInputContext = createContext<Accessor<FormItemInputContextValue> | null>(null);
export const FormProviderContext = createContext<FormProviderContextValue | null>(null);
export const FormListPrefixContext = createContext<Accessor<FormListPrefixContextValue> | null>(
  null
);

export interface NoFormStyleProps {
  children?: JSX.Element;
  status?: boolean;
  override?: boolean;
}

export function NoFormStyle(props: NoFormStyleProps): JSX.Element {
  const parentCtx = useContext(FormItemInputContext);
  const isolatedCtx = createMemo<FormItemInputContextValue>(() => {
    const p = parentCtx!();
    if (props.override || !props.status) return p;
    return {
      ...p,
      status: "",
      hasFeedback: false,
      feedbackIcon: undefined,
      ariaDescribedBy: undefined,
      errors: [],
      warnings: [],
      isBound: false,
    };
  });

  const value = untrack(() => (props.override || !props.status || !parentCtx ? null : isolatedCtx));

  return createComponent(FormItemInputContext, {
    value,
    get children() {
      return props.children;
    },
  }) as JSX.Element;
}

// === Pure immutable NamePath helpers ===
export function toArrayPath(name: NamePath | undefined): Array<string | number> {
  if (name === undefined || name === null) return [];
  return Array.isArray(name) ? name : [name];
}

export function serializePath(path: Array<string | number>): string {
  return path.map((seg) => String(seg)).join(".");
}

export function pathsEqual(a: Array<string | number>, b: Array<string | number>): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (String(a[i]) !== String(b[i])) return false;
  }
  return true;
}

export function cloneValue<T>(val: T): T {
  if (val === null || typeof val !== "object") return val;
  if (val instanceof Date) return new Date(val.getTime()) as unknown as T;
  if (val instanceof RegExp) return new RegExp(val.source, val.flags) as unknown as T;
  if (typeof File !== "undefined" && val instanceof File) return val;
  if (typeof Blob !== "undefined" && val instanceof Blob) return val;
  if (Array.isArray(val)) return val.map((item) => cloneValue(item)) as unknown as T;
  const proto = Object.getPrototypeOf(val);
  if (proto !== Object.prototype && proto !== null) return val;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
    out[k] = cloneValue(v);
  }
  return out as T;
}

export function getByPath(obj: unknown, path: Array<string | number>): unknown {
  let cur: unknown = obj;
  for (const seg of path) {
    if (cur === null || cur === undefined || typeof cur !== "object") return undefined;
    cur = (cur as Record<string | number, unknown>)[seg];
  }
  return cur;
}

export function setByPath(
  obj: Record<string, unknown>,
  path: Array<string | number>,
  value: unknown
): Record<string, unknown> {
  if (path.length === 0) return obj;
  const root = cloneValue(obj);
  let cur: Record<string | number, unknown> = root;
  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i];
    const nextKey = path[i + 1];
    const existing = cur[key];
    if (existing !== null && typeof existing === "object") {
      cur[key] = Array.isArray(existing)
        ? [...existing]
        : { ...(existing as Record<string, unknown>) };
    } else {
      cur[key] = typeof nextKey === "number" ? [] : {};
    }
    cur = cur[key] as Record<string | number, unknown>;
  }
  const lastKey = path[path.length - 1];
  cur[lastKey] = value;
  return root;
}

export function deleteByPath(
  obj: Record<string, unknown>,
  path: Array<string | number>
): Record<string, unknown> {
  if (path.length === 0) return obj;
  const root = cloneValue(obj);
  let cur: Record<string | number, unknown> = root;
  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i];
    const existing = cur[key];
    if (existing === null || typeof existing !== "object") return root;
    cur = existing as Record<string | number, unknown>;
  }
  const lastKey = path[path.length - 1];
  if (Array.isArray(cur) && typeof lastKey === "number") {
    cur.splice(lastKey, 1);
  } else {
    delete cur[lastKey];
  }
  return root;
}

export function mergeObjects(
  base: Record<string, unknown>,
  patch: Record<string, unknown>
): Record<string, unknown> {
  const out = cloneValue(base);
  for (const [k, v] of Object.entries(patch)) {
    if (
      v !== null &&
      typeof v === "object" &&
      !Array.isArray(v) &&
      !(v instanceof Date) &&
      Object.getPrototypeOf(v) === Object.prototype &&
      out[k] !== null &&
      typeof out[k] === "object" &&
      !Array.isArray(out[k]) &&
      Object.getPrototypeOf(out[k]) === Object.prototype
    ) {
      out[k] = mergeObjects(out[k] as Record<string, unknown>, v as Record<string, unknown>);
    } else {
      out[k] = cloneValue(v);
    }
  }
  return out;
}
