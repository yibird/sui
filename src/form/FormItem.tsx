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
  cx,
  isBrowser,
  isFunc,
  isNumber,
  isObject,
  isPlainObject,
  isString,
  prefersReducedMotion,
  resolveSemantic,
  type SemanticProps,
} from "_utils/index";
import {
  CheckCircleFilled,
  CloseCircleFilled,
  ExclamationCircleFilled,
  Loader,
  QuestionCircle,
} from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import { Tooltip, type TooltipProps } from "../tooltip";
import { ErrorList } from "./FormErrorList";
import {
  FormContext,
  FormItemInputContext,
  FormListPrefixContext,
  INTERNAL_HOOK_KEY,
  toArrayPath,
  type FormInstance,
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

export type FormItemSlots = "root" | "label" | "content" | "extra" | "help" | "helpItem";

export type FeedbackIcons = (itemStatus: {
  status: ValidateStatus;
  errors?: JSX.Element[];
  warnings?: JSX.Element[];
}) => Partial<Record<"success" | "warning" | "error", JSX.Element | false>>;

export interface FormItemControlProps {
  id: string;
  value: unknown;
  onChange: (val: unknown) => void;
  onBlur: () => void;
  status: ValidateStatus;
}

interface FormItemCommonProps extends SemanticProps<FormItemSlots, FormItemCommonProps> {
  name?: NamePath;
  label?: JSX.Element;
  layout?: "horizontal" | "vertical";
  labelCol?: FormItemColProps;
  wrapperCol?: FormItemColProps;
  labelAlign?: "left" | "right" | "start" | "end";
  colon?: boolean;
  required?: boolean;
  tooltip?: JSX.Element | (Partial<TooltipProps> & { title: JSX.Element; icon?: JSX.Element });
  extra?: JSX.Element;
  help?: JSX.Element;
  rules?: Rule[];
  messageVariables?: Record<string, string>;
  initialValue?: unknown;
  valuePropName?: string;
  trigger?: string;
  validateTrigger?: string | string[] | false;
  validateFirst?: boolean | "parallel";
  validateDebounce?: number;
  validateStatus?: ValidateStatus;
  hasFeedback?: boolean | { icons?: FeedbackIcons };
  normalize?: (value: unknown, prevValue: unknown) => unknown;
  getValueProps?: (value: unknown) => Record<string, unknown>;
  dependencies?: NamePath[];
  noStyle?: boolean;
  hidden?: boolean;
  preserve?: boolean;
  htmlFor?: string;
}

export type FormItemProps =
  | (FormItemCommonProps & {
      shouldUpdate:
        | true
        | ((prevValues: Record<string, unknown>, nextValues: Record<string, unknown>) => boolean);
      children?: JSX.Element | ((form: FormInstance) => JSX.Element);
    })
  | (FormItemCommonProps & {
      shouldUpdate?: false | undefined;
      children?: JSX.Element | ((control: FormItemControlProps) => JSX.Element);
    });

function depValSig(v: unknown): string {
  if (v === null) return "null";
  const t = typeof v;
  if (t === "object") return JSON.stringify(v);
  return `${t}:${String(v)}`;
}

function getColStyle(col?: FormItemColProps): JSX.CSSProperties | undefined {
  if (!col) return undefined;
  const style: JSX.CSSProperties = {};
  if (col.flex !== undefined) {
    style.flex = isNumber(col.flex) ? `${col.flex} ${col.flex} auto` : col.flex;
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
  const itemCfgPart = createMemo(() => {
    const cfg = cfgPart();
    const formCls = formCtx?.().itemClasses;
    const formSty = formCtx?.().itemStyles;
    if (!cfg && !formCls && !formSty) return undefined;
    const rawClasses = typeof cfg?.classes === "function" ? cfg.classes({ props }) : cfg?.classes;
    const rawStyles = typeof cfg?.styles === "function" ? cfg.styles({ props }) : cfg?.styles;
    const rc = rawClasses as Record<string, string | undefined> | undefined;
    const rs = rawStyles as Record<string, JSX.CSSProperties | undefined> | undefined;
    return {
      classes: {
        label: cx(rc?.label, formCls?.label) || undefined,
        content: cx(rc?.content, formCls?.content) || undefined,
        extra: cx(rc?.extra, formCls?.extra) || undefined,
        help: cx(rc?.help, formCls?.help) || undefined,
        helpItem: cx(rc?.helpItem, formCls?.helpItem) || undefined,
      },
      styles: {
        label: rs?.label || formSty?.label ? { ...rs?.label, ...formSty?.label } : undefined,
        content:
          rs?.content || formSty?.content ? { ...rs?.content, ...formSty?.content } : undefined,
        extra: rs?.extra || formSty?.extra ? { ...rs?.extra, ...formSty?.extra } : undefined,
        help: rs?.help || formSty?.help ? { ...rs?.help, ...formSty?.help } : undefined,
        helpItem:
          rs?.helpItem || formSty?.helpItem ? { ...rs?.helpItem, ...formSty?.helpItem } : undefined,
      },
    };
  });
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
        validateDebounce: () => props.validateDebounce ?? formCtx?.().validateDebounce,
        messageVariables: () => props.messageVariables,
        preserve: () =>
          listPrefix?.().isReindexing?.()
            ? true
            : (props.preserve ?? untrack(() => formCtx?.().preserve ?? true)),
        initialValue: () => props.initialValue,
        getLabel: () => (isString(props.label) ? props.label : undefined),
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
        sig: deps.map((d) => depValSig(hooks.getFieldValueReactive(d))).join("|"),
        form,
        path: fullNamePath(),
        hasN,
      };
    },
    (val, prev) => {
      if (!prev || !val.form || !val.hasN || val.sig === prev.sig) return;
      const hooks = val.form.getInternalHooks(INTERNAL_HOOK_KEY);
      if (!hooks) return;
      const meta = hooks.getFieldMeta(val.path);
      if (meta.touched || meta.validated || meta.errors.length > 0) {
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
    const itemFeedbackIcons = isObject(props.hasFeedback) ? props.hasFeedback.icons : undefined;
    const customIcons = (itemFeedbackIcons ?? formCtx?.().feedbackIcons)?.({
      status: s,
      errors: fieldMeta().errors,
      warnings: fieldMeta().warnings,
    });
    if (s === "validating") {
      icon = <Loader size={14} class={`${config().prefixCls}-spin-icon`} />;
    } else if (s === "success") {
      icon = customIcons?.success ?? (
        <CheckCircleFilled size={14} style={{ color: "var(--s-success)" }} />
      );
    } else if (s === "warning") {
      icon = customIcons?.warning ?? (
        <ExclamationCircleFilled size={14} style={{ color: "var(--s-warning)" }} />
      );
    } else if (s === "error") {
      icon = customIcons?.error ?? (
        <CloseCircleFilled size={14} style={{ color: "var(--s-error)" }} />
      );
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
    hasFeedback: Boolean(props.hasFeedback),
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
  const resolvedLabelAlign = () => {
    const raw = props.labelAlign ?? formCtx?.().labelAlign ?? "right";
    if (raw === "start" || raw === "left") return "left";
    return "right";
  };
  const requiredMark = () => formCtx?.().requiredMark ?? true;

  const globalTooltipConfig = () => {
    const raw = cfgPart()?.tooltip;
    return isPlainObject(raw) ? (raw as Record<string, unknown>) : undefined;
  };
  const itemTooltipConfig = () => {
    const tip = props.tooltip;
    if (isPlainObject(tip) && "title" in tip) {
      return tip as Record<string, unknown> & { title: JSX.Element; icon?: JSX.Element };
    }
    return null;
  };
  const mergedTooltipProps = createMemo<Partial<TooltipProps>>(() => {
    const globalCfg = globalTooltipConfig();
    const itemCfg = itemTooltipConfig();
    const out: Record<string, unknown> = {};
    if (globalCfg) {
      for (const [k, v] of Object.entries(globalCfg)) {
        if (k !== "icon") out[k] = v;
      }
    }
    if (itemCfg) {
      for (const [k, v] of Object.entries(itemCfg)) {
        if (k !== "icon") out[k] = v;
      }
    } else {
      out.title = props.tooltip as JSX.Element;
    }
    return out as Partial<TooltipProps>;
  });
  const tooltipIcon = () => {
    const itemIcon = itemTooltipConfig()?.icon;
    if (itemIcon !== undefined) return itemIcon;
    return globalTooltipConfig()?.icon as JSX.Element | undefined;
  };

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
        <Show
          when={props.tooltip !== undefined && props.tooltip !== null && props.tooltip !== false}
        >
          <Tooltip {...mergedTooltipProps()}>
            <span class={`${prefix()}-item-tooltip`}>
              {tooltipIcon() ?? <QuestionCircle size={14} />}
            </span>
          </Tooltip>
        </Show>
        <Show when={mark === "optional" && !req}>
          <span class={`${prefix()}-item-optional`}>{locale().optional}</span>
        </Show>
      </>
    );
  };

  let prevUpdateValues: Record<string, unknown> | undefined = untrack(() => {
    const form = formCtx?.().form;
    return props.shouldUpdate && form
      ? (form.getFieldsValue(true) as Record<string, unknown>)
      : undefined;
  });
  const [updateTick, setUpdateTick] = createSignal(0);

  createEffect(
    () => {
      const su = props.shouldUpdate;
      const form = formCtx?.().form;
      if (!su || !form) return null;
      const hooks = form.getInternalHooks(INTERNAL_HOOK_KEY);
      hooks?.getStoreVersion();
      return { su, form, values: form.getFieldsValue(true) as Record<string, unknown> };
    },
    (next) => {
      if (!next) {
        prevUpdateValues = undefined;
        return;
      }
      const prev = prevUpdateValues;
      prevUpdateValues = next.values;
      if (!prev) return;
      if (isFunc(next.su)) {
        if (next.su(prev, next.values)) {
          setUpdateTick((t) => t + 1);
        }
      } else {
        setUpdateTick((t) => t + 1);
      }
    }
  );

  const renderedChildren = () => {
    const child = props.children;
    if (isFunc(child)) {
      if (props.shouldUpdate) {
        updateTick();
        return untrack(() => {
          const form = formCtx?.().form;
          if (child.length === 0) return (child as () => JSX.Element)();
          return form ? (child as (f: FormInstance) => JSX.Element)(form) : null;
        });
      }
      if (child.length === 0) {
        return (child as () => JSX.Element)();
      }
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
            const raw = getFieldValue();
            return props.getValueProps ? props.getValueProps(raw) : raw;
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
            props.layout && `${prefix()}-item-${props.layout}`,
            status() && `${prefix()}-item-has-${status()}`,
            hasHelp() && `${prefix()}-item-with-help`,
            props.extra !== undefined && `${prefix()}-item-has-extra`,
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
                  class={semantic.cls("help")}
                  style={semantic.sty("help")}
                  itemClass={semantic.cls("helpItem")}
                  itemStyle={semantic.sty("helpItem")}
                />
              </div>
              <Show when={props.extra !== undefined}>
                <div
                  class={semantic.cls("extra", `${prefix()}-item-extra`)}
                  style={semantic.sty("extra")}
                >
                  {props.extra}
                </div>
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
