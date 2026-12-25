import { useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SizeType, VariantType } from "../config-provider/context";
import { SpaceCompactContext } from "../space/context";
import { FormContext, FormItemInputContext, type ValidateStatus } from "./context";
import { useConfig } from "../_hooks/useConfig";

export type InputStatus = "" | "error" | "warning";

export interface UseFormItemOptions {
  size?: () => SizeType | undefined;
  disabled?: () => boolean | undefined;
  variant?: () => VariantType | undefined;
  status?: () => InputStatus | undefined;
  id?: () => string | undefined;
  /** Default valuePropName expected by this control when bound in Form.Item (e.g. "value" | "checked" | "fileList") */
  propName?: string;
}

export function useFormItemControl(opts: UseFormItemOptions = {}) {
  const config = useConfig();
  const compact = useContext(SpaceCompactContext);
  const formCtx = useContext(FormContext);
  const itemCtx = useContext(FormItemInputContext);

  const isFormItemInput = () => Boolean(itemCtx?.().isFormItemInput);
  const isBound = () => Boolean(itemCtx?.().isBound);

  const size = (): SizeType =>
    opts.size?.() ??
    compact().compactSize ??
    formCtx?.().size ??
    config().componentSize ??
    "middle";

  const disabled = (): boolean =>
    Boolean(opts.disabled?.() ?? formCtx?.().disabled ?? config().componentDisabled);

  const variant = (): VariantType =>
    opts.variant?.() ?? formCtx?.().variant ?? config().variant ?? "outlined";

  const validateStatus = (): ValidateStatus => {
    const p = opts.status?.();
    if (p) return p;
    return itemCtx?.().status ?? "";
  };

  const status = (): InputStatus => {
    const vs = validateStatus();
    if (vs === "error" || vs === "warning") return vs;
    return "";
  };

  const id = (): string | undefined => opts.id?.() ?? itemCtx?.().id;
  const ariaInvalid = (): "true" | undefined => (validateStatus() === "error" ? "true" : undefined);
  const ariaDescribedBy = (): string | undefined => itemCtx?.().ariaDescribedBy;
  const hasFeedback = (): boolean => Boolean(itemCtx?.().hasFeedback);
  const feedbackIcon = (): JSX.Element | undefined => itemCtx?.().feedbackIcon;

  const getValue = <T>(propValue: T | undefined): T | undefined => {
    if (propValue !== undefined) return propValue;
    const item = itemCtx?.();
    if (item?.isBound) {
      return item.getValue() as T | undefined;
    }
    return undefined;
  };

  const emitChange = (val: unknown) => {
    const item = itemCtx?.();
    if (item?.isBound) {
      item.onFieldChange(val);
    }
  };

  const emitBlur = () => {
    const item = itemCtx?.();
    if (item?.isBound) {
      item.onFieldBlur();
    }
  };

  const isControlled = (propValue?: unknown): boolean => propValue !== undefined || isBound();

  return {
    isFormItemInput,
    isBound,
    isControlled,
    isCompact: () => compact().isCompact,
    size,
    disabled,
    variant,
    status,
    validateStatus,
    id,
    ariaInvalid,
    ariaDescribedBy,
    hasFeedback,
    feedbackIcon,
    getValue,
    emitChange,
    emitBlur,
    formItem: () => itemCtx?.() ?? null,
    form: () => formCtx?.() ?? null,
  };
}
