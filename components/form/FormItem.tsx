import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  onSettled,
  Show,
  untrack,
  useContext,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  CheckCircleFilled,
  CloseCircleFilled,
  cx,
  ExclamationCircleFilled,
  isBrowser,
  LoaderIcon,
  prefersReducedMotion,
  QuestionCircleIcon,
  resolveSemantic,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import { Tooltip } from "../tooltip";
import { ErrorList } from "./FormErrorList";
import {
  FormContext,
  FormItemInputContext,
  FormListPrefixContext,
  INTERNAL_HOOK_KEY,
  toArrayPath,
  type FormItemInputContextValue,
  type NamePath,
  type Rule,
  type ValidateStatus,
} from "./context";

export interface FormItemColProps {
  span?: number;
  offset?: number;
  flex?: string | number;
}

export interface FormItemProps extends SemanticProps<"root" | "label" | "content"> {
  name?: NamePath;
  label?: JSX.Element;
  labelCol?: FormItemColProps;
  wrapperCol?: FormItemColProps;
  labelAlign?: "left" | "right";
  colon?: boolean;
  required?: boolean;
  tooltip?: JSX.Element;
  extra?: JSX.Element;
  help?: JSX.Element;
  rules?: Rule[];
  initialValue?: unknown;
  valuePropName?: string;
  trigger?: string;
  validateTrigger?: string | string[] | false;
  validateFirst?: boolean | "parallel";
  validateStatus?: ValidateStatus;
  hasFeedback?: boolean;
  normalize?: (value: unknown, prevValue: unknown) => unknown;
  dependencies?: NamePath[];
  shouldUpdate?:
    | boolean
    | ((prevValues: Record<string, unknown>, nextValues: Record<string, unknown>) => boolean);
  noStyle?: boolean;
  hidden?: boolean;
  preserve?: boolean;
  htmlFor?: string;
  children?:
    | JSX.Element
    | ((control: {
        id: string;
        value: unknown;
        onChange: (val: unknown) => void;
        onBlur: () => void;
        status: ValidateStatus;
      }) => JSX.Element);
}

function getColStyle(col?: FormItemColProps): JSX.CSSProperties | undefined {
  if (!col) return undefined;
  const style: JSX.CSSProperties = {};
  if (col.flex !== undefined) {
    style.flex = typeof col.flex === "number" ? `${col.flex} ${col.flex} auto` : col.flex;
  } else if (col.span !== undefined) {
    const pct = `${(col.span / 24) * 100}%`;
    style.flex = `0 0 ${pct}`;
    style["max-width"] = pct;
  }
  if (col.offset !== undefined) {
    style["margin-inline-start"] = `${(col.offset / 24) * 100}%`;
  }
  return style;
}

function useStatus() {
  const ctx = useContext(FormItemInputContext);
  return createMemo(() => ({
    status: ctx?.().status ?? ("" as ValidateStatus),
    errors: ctx?.().errors ?? [],
    warnings: ctx?.().warnings ?? [],
  }));
}

function FormItemBase(props: FormItemProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("form");
  const formCtx = useContext(FormContext);
  const listPrefix = useContext(FormListPrefixContext);
  const locale = useLocale("Form");
  const itemCfgPart = () => {
    const cfg = cfgPart();
    if (!cfg) return undefined;
    return {
      classes: {
        label: cfg.classes?.label,
        content: cfg.classes?.content,
      },
      styles: {
        label: cfg.styles?.label,
        content: cfg.styles?.content,
      },
    };
  };
  const semantic = resolveSemantic(itemCfgPart, () => props);
  const prefix = () => config().getPrefixCls("form");
  const fieldUid = `s-field-${createUniqueId()}`;

  const [metaTick, setMetaTick] = createSignal(0);

  const fullNamePath = createMemo<Array<string | number>>(() => {
    if (props.name === undefined) return [];
    const base = listPrefix?.().prefixPath ?? [];
    return [...base, ...toArrayPath(props.name)];
  });

  const hasName = () => props.name !== undefined;
  const inputId = () =>
    props.htmlFor ??
    (hasName()
      ? `${formCtx?.().name ? `${formCtx()!.name}_` : ""}${fullNamePath().join("_")}`
      : fieldUid);
  const helpId = () => `${inputId()}_help`;

  const resolvedTriggers = (): string[] => {
    const vt =
      props.validateTrigger !== undefined
        ? props.validateTrigger
        : (formCtx?.().validateTrigger ?? "onChange");
    if (vt === false) return [];
    return Array.isArray(vt) ? vt : [vt];
  };

  let containerRef: HTMLDivElement | undefined;

  // Register field entity with FormInstance
  createEffect(
    () => ({
      form: formCtx?.().form,
      path: fullNamePath(),
      pathKey: fullNamePath().join("."),
      hasN: hasName(),
      id: inputId(),
    }),
    ({ form, path, hasN, id }) => {
      if (!form || !hasN) return;
      const hooks = form.getInternalHooks(INTERNAL_HOOK_KEY);
      if (!hooks) return;
      const unregister = hooks.registerField({
        id,
        namePath: path,
        rules: () => props.rules ?? [],
        validateTrigger: () => untrack(resolvedTriggers),
        validateFirst: () => props.validateFirst ?? false,
        preserve: () => props.preserve ?? untrack(() => formCtx?.().preserve ?? true),
        initialValue: () => props.initialValue,
        getLabel: () => (typeof props.label === "string" ? props.label : undefined),
        getElement: () => containerRef ?? null,
        focus: () => {
          const focusable = containerRef?.querySelector<HTMLElement>(
            "input:not([type=hidden]):not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex='0']"
          );
          focusable?.focus();
        },
      });
      const unsub = hooks.subscribeField(path, () => setMetaTick((t) => t + 1));
      return () => {
        unsub();
        unregister();
      };
    }
  );

  // Re-validate when dependencies change
  createEffect(
    () => {
      const deps = props.dependencies;
      const form = formCtx?.().form;
      const hasN = hasName();
      if (!deps || deps.length === 0 || !form || !hasN) {
        return {
          sig: "",
          form: null as typeof form | null,
          path: [] as Array<string | number>,
          hasN: false,
        };
      }
      const hooks = form.getInternalHooks(INTERNAL_HOOK_KEY);
      if (!hooks) {
        return {
          sig: "",
          form: null as typeof form | null,
          path: [] as Array<string | number>,
          hasN: false,
        };
      }
      return {
        sig: deps.map((d) => JSON.stringify(hooks.getFieldValueReactive(d))).join("|"),
        form,
        path: fullNamePath(),
        hasN,
      };
    },
    (val, prev) => {
      if (!prev || !val.form || !val.hasN || val.sig === prev.sig) return;
      const hooks = val.form.getInternalHooks(INTERNAL_HOOK_KEY);
      if (!hooks) return;
      if (hooks.getFieldMeta(val.path).touched) {
        void hooks.validateSingleField(val.path);
      }
    }
  );

  onSettled(() => {
    setMetaTick((t) => t + 1);
  });

  const fieldMeta = createMemo(() => {
    metaTick();
    const hooks = formCtx?.().form.getInternalHooks(INTERNAL_HOOK_KEY);
    if (!hooks || !hasName()) {
      return { errors: [], warnings: [], touched: false, validating: false, validated: false };
    }
    return hooks.getFieldMeta(fullNamePath());
  });

  const status = createMemo<ValidateStatus>(() => {
    if (props.validateStatus !== undefined) return props.validateStatus;
    const m = fieldMeta();
    if (m.validating) return "validating";
    if (m.errors.length > 0) return "error";
    if (m.warnings.length > 0) return "warning";
    if (m.validated && m.touched) return "success";
    return "";
  });

  const [feedbackClosing, setFeedbackClosing] = createSignal(false);
  const [lastFeedbackStatus, setLastFeedbackStatus] = createSignal<ValidateStatus>("");
  let feedbackExitTimer: number | undefined;

  createEffect(
    () => ({ has: Boolean(props.hasFeedback), s: status() }),
    ({ has, s }) => {
      if (feedbackExitTimer !== undefined) {
        window.clearTimeout(feedbackExitTimer);
        feedbackExitTimer = undefined;
      }
      if (has && s) {
        setLastFeedbackStatus(s);
        setFeedbackClosing(false);
        return;
      }
      const motionOff =
        !isBrowser ||
        prefersReducedMotion() ||
        Boolean(containerRef?.closest('[data-motion="off"]'));
      if (untrack(lastFeedbackStatus) && !motionOff) {
        setFeedbackClosing(true);
        feedbackExitTimer = window.setTimeout(() => {
          feedbackExitTimer = undefined;
          if (!untrack(() => Boolean(props.hasFeedback) && Boolean(status()))) {
            setFeedbackClosing(false);
            setLastFeedbackStatus("");
          }
        }, 200);
        return () => {
          if (feedbackExitTimer !== undefined) {
            window.clearTimeout(feedbackExitTimer);
            feedbackExitTimer = undefined;
          }
        };
      }
      setFeedbackClosing(false);
      setLastFeedbackStatus("");
    }
  );

  onSettled(() => () => {
    if (feedbackExitTimer !== undefined) {
      window.clearTimeout(feedbackExitTimer);
      feedbackExitTimer = undefined;
    }
  });

  const feedbackIcon = createMemo<JSX.Element | undefined>(() => {
    if (!props.hasFeedback) return undefined;
    const s = status() || (feedbackClosing() ? lastFeedbackStatus() : "");
    if (!s) return undefined;
    let icon: JSX.Element | undefined;
    if (s === "validating") {
      icon = <LoaderIcon size={14} class={`${config().prefixCls}-spin-icon`} />;
    } else if (s === "success") {
      icon = <CheckCircleFilled size={14} style={{ color: "var(--s-success)" }} />;
    } else if (s === "warning") {
      icon = <ExclamationCircleFilled size={14} style={{ color: "var(--s-warning)" }} />;
    } else if (s === "error") {
      icon = <CloseCircleFilled size={14} style={{ color: "var(--s-error)" }} />;
    }
    if (!icon) return undefined;
    return (
      <span
        class={cx(`${prefix()}-item-feedback-icon`, `${prefix()}-item-feedback-icon-${s}`)}
        data-closing={feedbackClosing() ? "" : undefined}
        aria-hidden={feedbackClosing() ? "true" : undefined}
      >
        {icon}
      </span>
    );
  });

  const isRequired = createMemo(() => {
    if (props.required !== undefined) return props.required;
    const form = formCtx?.().form;
    return (props.rules ?? []).some((r) => {
      const obj = typeof r === "function" ? (form ? r(form) : {}) : r;
      return Boolean(obj.required);
    });
  });

  const hasHelp = () =>
    props.help !== undefined || fieldMeta().errors.length > 0 || fieldMeta().warnings.length > 0;

  const getFieldValue = () => {
    metaTick();
    const hooks = formCtx?.().form.getInternalHooks(INTERNAL_HOOK_KEY);
    if (!hooks || !hasName()) return undefined;
    return hooks.getFieldValueReactive(fullNamePath());
  };

  const handleFieldChange = (val: unknown) => {
    const form = formCtx?.().form;
    const hooks = form?.getInternalHooks(INTERNAL_HOOK_KEY);
    if (!hooks || !hasName()) return;
    const prev = form!.getFieldValue(fullNamePath());
    const next = props.normalize ? props.normalize(val, prev) : val;
    hooks.dispatchValueChange(fullNamePath(), next);
  };

  const handleFieldBlur = () => {
    const hooks = formCtx?.().form.getInternalHooks(INTERNAL_HOOK_KEY);
    if (!hooks || !hasName()) return;
    hooks.dispatchFieldBlur(fullNamePath());
  };

  const itemInputCtx = createMemo<FormItemInputContextValue>(() => ({
    id: inputId(),
    namePath: hasName() ? fullNamePath() : undefined,
    status: status(),
    hasFeedback: props.hasFeedback,
    feedbackIcon: feedbackIcon(),
    ariaDescribedBy: hasHelp() ? helpId() : undefined,
    isFormItemInput: true,
    errors: fieldMeta().errors,
    warnings: fieldMeta().warnings,
    isBound: Boolean(formCtx && hasName()),
    valuePropName: props.valuePropName ?? "value",
    getValue: getFieldValue,
    onFieldChange: handleFieldChange,
    onFieldBlur: handleFieldBlur,
  }));

  const resolvedLabelCol = () => props.labelCol ?? formCtx?.().labelCol;
  const resolvedWrapperCol = () => props.wrapperCol ?? formCtx?.().wrapperCol;
  const resolvedColon = () =>
    props.colon !== undefined ? props.colon : (formCtx?.().colon ?? true);
  const resolvedLabelAlign = () => props.labelAlign ?? formCtx?.().labelAlign ?? "right";
  const requiredMark = () => formCtx?.().requiredMark ?? true;

  const renderLabelText = () => {
    const lbl = props.label;
    const req = isRequired();
    const mark = requiredMark();
    if (typeof mark === "function") {
      return mark(lbl, { required: req });
    }
    return (
      <>
        <span>{lbl}</span>
        <Show when={props.tooltip !== undefined}>
          <Tooltip title={props.tooltip}>
            <span class={`${prefix()}-item-tooltip`}>
              <QuestionCircleIcon size={14} />
            </span>
          </Tooltip>
        </Show>
        <Show when={mark === "optional" && !req}>
          <span class={`${prefix()}-item-optional`}>{locale().optional}</span>
        </Show>
      </>
    );
  };

  const renderedChildren = () => {
    const child = props.children;
    if (typeof child === "function" && child.length > 0) {
      return untrack(() =>
        (
          child as (c: {
            id: string;
            value: unknown;
            onChange: (val: unknown) => void;
            onBlur: () => void;
            status: ValidateStatus;
          }) => JSX.Element
        )({
          get id() {
            return inputId();
          },
          get value() {
            return getFieldValue();
          },
          onChange: handleFieldChange,
          onBlur: handleFieldBlur,
          get status() {
            return status();
          },
        })
      );
    }
    return child as JSX.Element;
  };

  return (
    <FormItemInputContext value={itemInputCtx}>
      <Show when={!props.noStyle} fallback={renderedChildren()}>
        <div
          ref={(el) => {
            containerRef = el;
          }}
          class={semantic.cls(
            "root",
            `${prefix()}-item`,
            status() && `${prefix()}-item-has-${status()}`,
            hasHelp() && `${prefix()}-item-with-help`,
            props.hidden && `${prefix()}-item-hidden`
          )}
          style={semantic.sty("root")}
        >
          <div class={`${prefix()}-item-row`}>
            <Show when={props.label !== undefined}>
              <div
                class={semantic.cls(
                  "label",
                  `${prefix()}-item-label`,
                  resolvedLabelAlign() === "left" && `${prefix()}-item-label-left`,
                  formCtx?.().labelWrap && `${prefix()}-item-label-wrap`
                )}
                style={semantic.sty("label", getColStyle(resolvedLabelCol()))}
              >
                <label
                  for={inputId()}
                  class={cx(
                    isRequired() && requiredMark() !== false && `${prefix()}-item-required`,
                    requiredMark() === "optional" && `${prefix()}-item-required-mark-optional`,
                    !resolvedColon() && `${prefix()}-item-no-colon`
                  )}
                >
                  {renderLabelText()}
                </label>
              </div>
            </Show>

            <div
              class={semantic.cls("content", `${prefix()}-item-control`)}
              style={semantic.sty("content", getColStyle(resolvedWrapperCol()))}
            >
              <div class={`${prefix()}-item-control-input`}>
                <div class={`${prefix()}-item-control-input-content`}>{renderedChildren()}</div>
              </div>
              <div id={helpId()}>
                <ErrorList
                  errors={fieldMeta().errors}
                  warnings={fieldMeta().warnings}
                  help={props.help}
                  helpStatus={status()}
                />
              </div>
              <Show when={props.extra !== undefined}>
                <div class={`${prefix()}-item-extra`}>{props.extra}</div>
              </Show>
            </div>
          </div>
        </div>
      </Show>
    </FormItemInputContext>
  );
}

export const FormItem = Object.assign(FormItemBase, { useStatus });
export default FormItem;
