import { createEffect, createMemo, untrack, useContext, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import { resolveSemantic, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { normalizeSize, type SizeType, type VariantType } from "../config-provider/context";
import {
  FormContext,
  FormProviderContext,
  INTERNAL_HOOK_KEY,
  type FieldData,
  type FormContextValue,
  type FormInstance,
  type FormLayout,
  type RequiredMark,
  type ValidateErrorEntity,
} from "./context";
import { useForm, useFormInstance, useWatch } from "./useForm";
import { FormItem, type FormItemColProps } from "./FormItem";
import { FormList } from "./FormList";
import { ErrorList } from "./FormErrorList";
import { FormProvider } from "./FormProvider";
import "./style/index.less";

export type FormSlots = "root" | "label" | "content";

export interface FormProps<Values = Record<string, unknown>>
  extends ParentProps, SemanticProps<FormSlots> {
  prefixCls?: string;
  form?: FormInstance<Values>;
  name?: string;
  initialValues?: Partial<Values>;
  layout?: FormLayout;
  labelCol?: FormItemColProps;
  wrapperCol?: FormItemColProps;
  labelAlign?: "left" | "right";
  labelWrap?: boolean;
  colon?: boolean;
  requiredMark?: RequiredMark;
  size?: SizeType;
  disabled?: boolean;
  variant?: VariantType;
  validateTrigger?: string | string[] | false;
  validateMessages?: Record<string, string>;
  scrollToFirstError?: boolean | ScrollIntoViewOptions;
  preserve?: boolean;
  autoComplete?: string;
  onFinish?: (values: Values) => void;
  onFinishFailed?: (errorInfo: ValidateErrorEntity<Values>) => void;
  onValuesChange?: (changedValues: Record<string, unknown>, allValues: Values) => void;
  onFieldsChange?: (changedFields: FieldData[], allFields: FieldData[]) => void;
  onSubmit?: (e: SubmitEvent) => void;
}

function FormBase<Values = Record<string, unknown>>(props: FormProps<Values>) {
  const config = useConfig();
  const cfgPart = useComponentConfig("form");
  const providerCtx = useContext(FormProviderContext);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("form", props.prefixCls);

  const [formInstance] = useForm<Values>(untrack(() => props.form));
  let initialized = false;
  let needsInitialNotify = false;

  const mergedMessages = () => {
    const pm = providerCtx?.validateMessages?.();
    const fm = props.validateMessages;
    if (!pm && !fm) return undefined;
    if (!pm) return fm;
    if (!fm) return pm;
    return { ...pm, ...fm };
  };

  // Seed initialValues synchronously before child Form.Items mount so Switch/Rate/etc. read them on first paint
  untrack(() => {
    const initHooks = formInstance.getInternalHooks(INTERNAL_HOOK_KEY);
    if (initHooks) {
      initHooks.setPreserve(props.preserve !== false);
      const msgs = mergedMessages();
      if (msgs) initHooks.setValidateMessages(msgs);
      if (props.initialValues) {
        initHooks.setInitialValues(props.initialValues as Record<string, unknown>, true, true);
        initialized = true;
        needsInitialNotify = true;
      }
    }
  });

  createEffect(
    () => ({
      init: props.initialValues,
      preserve: props.preserve,
      msgs: mergedMessages(),
    }),
    ({ init, preserve, msgs }) => {
      const hooks = formInstance.getInternalHooks(INTERNAL_HOOK_KEY);
      if (!hooks) return;
      hooks.setPreserve(preserve !== false);
      hooks.setValidateMessages(msgs);
      if (init && !initialized) {
        hooks.setInitialValues(init as Record<string, unknown>, true);
        initialized = true;
      } else if (needsInitialNotify) {
        needsInitialNotify = false;
        hooks.notifyVersion();
      }
      hooks.setCallbacks({
        onFinish: (values) => {
          props.onFinish?.(values as Values);
          if (props.name && providerCtx) {
            providerCtx.triggerFormFinish(props.name, {
              values: values as Record<string, unknown>,
              forms: {},
            });
          }
        },
        onFinishFailed: (errorInfo) => {
          props.onFinishFailed?.(errorInfo as ValidateErrorEntity<Values>);
          if (props.scrollToFirstError && errorInfo.errorFields.length > 0) {
            const opts =
              typeof props.scrollToFirstError === "object" ? props.scrollToFirstError : undefined;
            formInstance.scrollToField(errorInfo.errorFields[0].name, opts);
          }
        },
        onValuesChange: (changed, all) => {
          props.onValuesChange?.(changed, all as Values);
        },
        onFieldsChange: (changed, all) => {
          props.onFieldsChange?.(changed, all);
          if (props.name && providerCtx) {
            providerCtx.triggerFormChange(props.name, {
              changedFields: changed,
              forms: {},
            });
          }
        },
      });
    }
  );

  createEffect(
    () => props.name,
    (name) => {
      if (name && providerCtx) {
        return providerCtx.registerForm(name, formInstance as FormInstance);
      }
    }
  );

  const resolvedSize = () => normalizeSize(props.size ?? config().componentSize);

  const ctx = createMemo<FormContextValue>(() => ({
    form: formInstance as FormInstance,
    name: props.name,
    layout: props.layout ?? "horizontal",
    labelCol: props.labelCol,
    wrapperCol: props.wrapperCol,
    labelAlign: props.labelAlign ?? "right",
    labelWrap: props.labelWrap,
    colon: props.colon !== false && (props.layout ?? "horizontal") !== "vertical",
    requiredMark: props.requiredMark ?? true,
    size: resolvedSize(),
    disabled: props.disabled ?? config().componentDisabled,
    variant: props.variant ?? config().variant,
    validateTrigger: props.validateTrigger ?? "onChange",
    preserve: props.preserve !== false,
  }));

  const handleSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    e.stopPropagation();
    props.onSubmit?.(e);
    formInstance.submit();
  };

  return (
    <FormContext value={ctx}>
      <form
        id={props.name}
        name={props.name}
        autocomplete={props.autoComplete as "on" | "off" | undefined}
        novalidate
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${props.layout ?? "horizontal"}`,
          `${prefix()}-${resolvedSize()}`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root") as JSX.CSSProperties | undefined}
        onSubmit={handleSubmit}
      >
        {props.children}
      </form>
    </FormContext>
  );
}

export const Form = Object.assign(FormBase, {
  Item: FormItem,
  List: FormList,
  ErrorList,
  Provider: FormProvider,
  useForm,
  useFormInstance,
  useWatch,
});

export { FormItem, FormList, ErrorList, FormProvider, useForm, useFormInstance, useWatch };
export default Form;
