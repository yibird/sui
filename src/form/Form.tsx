import { createEffect, createMemo, onSettled, untrack, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { isObject, resolveSemantic } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { ConfigContext, normalizeSize } from "../config-provider/context";
import {
  FormContext,
  FormProviderContext,
  INTERNAL_HOOK_KEY,
  type FormContextValue,
  type FormInstance,
  type ValidateErrorEntity,
} from "./context";
import { useForm, useFormInstance, useWatch } from "./useForm";
import { FormItem } from "./FormItem";
import { FormList } from "./FormList";
import { ErrorList } from "./FormErrorList";
import { FormProvider } from "./FormProvider";
import type { FormProps } from "./types";
import "./style/index.less";

function normalizeLabelAlign(
  align: "left" | "right" | "start" | "end" | undefined
): "left" | "right" {
  if (align === "start" || align === "left") return "left";
  return "right";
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
    const cm = cfgPart()?.validateMessages;
    const pm = providerCtx?.validateMessages?.();
    const fm = props.validateMessages;
    if (!cm && !pm && !fm) return undefined;
    return { ...cm, ...pm, ...fm };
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
          const scrollCfg =
            props.scrollToFirstError ?? untrack(() => cfgPart()?.scrollToFirstError);
          if (scrollCfg && errorInfo.errorFields.length > 0) {
            const opts = isObject(scrollCfg)
              ? (scrollCfg as ScrollIntoViewOptions & { focus?: boolean })
              : undefined;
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
        onValidate: (name, status, errors) => {
          props.onValidate?.(name, status, errors);
        },
      });
    }
  );

  onSettled(() => () => {
    if (props.clearOnDestroy) {
      formInstance.getInternalHooks(INTERNAL_HOOK_KEY)?.clearAllFields();
    }
  });

  createEffect(
    () => props.name,
    (name) => {
      if (name && providerCtx) {
        return providerCtx.registerForm(name, formInstance as FormInstance);
      }
    }
  );

  const resolvedSize = () => normalizeSize(props.size ?? config().componentSize);

  const nestedConfig = createMemo(() => {
    const p = config();
    return {
      ...p,
      componentDisabled: props.disabled ?? p.componentDisabled,
      componentSize: props.size ?? p.componentSize,
      variant: props.variant ?? p.variant,
    };
  });

  const ctx = createMemo<FormContextValue>(() => {
    const rawClasses =
      typeof props.classes === "function" ? props.classes({ props }) : props.classes;
    const rawStyles = typeof props.styles === "function" ? props.styles({ props }) : props.styles;
    return {
      form: formInstance as FormInstance,
      name: props.name,
      layout: props.layout ?? "horizontal",
      labelCol: props.labelCol,
      wrapperCol: props.wrapperCol,
      labelAlign: normalizeLabelAlign(props.labelAlign ?? cfgPart()?.labelAlign ?? "right"),
      labelWrap: props.labelWrap ?? cfgPart()?.labelWrap,
      colon: props.colon !== undefined ? props.colon : (cfgPart()?.colon ?? true),
      requiredMark:
        props.requiredMark !== undefined ? props.requiredMark : (cfgPart()?.requiredMark ?? true),
      size: resolvedSize(),
      disabled: props.disabled ?? config().componentDisabled,
      variant: props.variant ?? cfgPart()?.variant ?? config().variant,
      validateTrigger: props.validateTrigger ?? "onChange",
      validateDebounce: props.validateDebounce,
      preserve: props.preserve !== false,
      feedbackIcons: props.feedbackIcons,
      itemClasses: rawClasses
        ? {
            label: rawClasses.label,
            content: rawClasses.content,
            help: rawClasses.help,
            helpItem: rawClasses.helpItem,
            extra: rawClasses.extra,
          }
        : undefined,
      itemStyles: rawStyles
        ? {
            label: rawStyles.label,
            content: rawStyles.content,
            help: rawStyles.help,
            helpItem: rawStyles.helpItem,
            extra: rawStyles.extra,
          }
        : undefined,
    };
  });

  const handleSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    e.stopPropagation();
    props.onSubmit?.(e);
    formInstance.submit();
  };

  return (
    <FormContext value={ctx}>
      <form
        ref={(el) => {
          props.ref?.({
            ...(formInstance as FormInstance<Values>),
            nativeElement: el,
          });
        }}
        id={props.name}
        name={props.name}
        autocomplete={
          (props.autoComplete ??
            props.autocomplete ??
            cfgPart()?.autoComplete ??
            cfgPart()?.autocomplete) as "on" | "off" | undefined
        }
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
        onReset={(e) => {
          e.preventDefault();
          formInstance.resetFields();
          props.onReset?.(e);
        }}
      >
        <ConfigContext value={nestedConfig}>{props.children}</ConfigContext>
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
