import {
  createEffect,
  createMemo,
  createSignal,
  omit,
  onSettled,
  Show,
  untrack,
  type ParentProps,
} from "solid-js";
import { Dynamic, type JSX } from "@solidjs/web";
import {
  CheckIcon,
  CopyIcon,
  copyToClipboard,
  EditIcon,
  EnterIcon,
  resolveSemantic,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import { Tooltip } from "../tooltip";
import "./style/index.less";

export type TypographySlots = "root" | "copy" | "edit" | "expand";
export type TypographyType = "secondary" | "success" | "warning" | "danger";

export interface CopyConfig {
  text?: string | (() => Promise<string> | string);
  onCopy?: (e?: MouseEvent) => void;
  icon?: [JSX.Element, JSX.Element] | JSX.Element;
  tooltips?: boolean | [JSX.Element, JSX.Element];
  format?: "text/plain" | "text/html";
  tabIndex?: number;
}

export interface EditConfig {
  editing?: boolean;
  icon?: JSX.Element;
  tooltip?: boolean | JSX.Element;
  text?: string;
  maxLength?: number;
  autoSize?: boolean | { minRows?: number; maxRows?: number };
  triggerType?: Array<"icon" | "text">;
  enterIcon?: JSX.Element;
  onStart?: () => void;
  onChange?: (value: string) => void;
  onCancel?: () => void;
  onEnd?: () => void;
}

export interface EllipsisConfig {
  rows?: number;
  expandable?: boolean | "collapsible";
  expanded?: boolean;
  defaultExpanded?: boolean;
  suffix?: string;
  symbol?: JSX.Element | ((expanded: boolean) => JSX.Element);
  tooltip?: boolean | JSX.Element;
  onExpand?: (e: MouseEvent, info: { expanded: boolean }) => void;
}

export interface BaseTypographyProps extends ParentProps, SemanticProps<TypographySlots> {
  type?: TypographyType;
  disabled?: boolean;
  mark?: boolean;
  code?: boolean;
  keyboard?: boolean;
  underline?: boolean;
  delete?: boolean;
  strong?: boolean;
  italic?: boolean;
  copyable?: boolean | CopyConfig;
  editable?: boolean | EditConfig;
  ellipsis?: boolean | EllipsisConfig;
  shimmer?: boolean;
  title?: string;
}

function wrapDecorations(content: JSX.Element, props: BaseTypographyProps): JSX.Element {
  let node = content;
  if (props.strong) node = <strong>{node}</strong>;
  if (props.underline) node = <u>{node}</u>;
  if (props.delete) node = <del>{node}</del>;
  if (props.code) node = <code>{node}</code>;
  if (props.mark) node = <mark>{node}</mark>;
  if (props.keyboard) node = <kbd>{node}</kbd>;
  if (props.italic) node = <i>{node}</i>;
  return node;
}

function BaseBlock(
  props: BaseTypographyProps & {
    tag: "span" | "div" | "article" | "a" | "h1" | "h2" | "h3" | "h4" | "h5";
    href?: string;
    target?: string;
    rel?: string;
    onClick?: JSX.EventHandler<HTMLElement, MouseEvent>;
  }
) {
  const config = useConfig();
  const cfgPart = useComponentConfig("typography");
  const locale = useLocale("Typography");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("typography");

  const [copied, setCopied] = createSignal(false);
  const [editingInner, setEditingInner] = createSignal(false);
  const [draft, setDraft] = createSignal("");
  const [isOverflowing, setIsOverflowing] = createSignal(false);
  let copyTimer: number | undefined;
  let textareaRef: HTMLTextAreaElement | undefined;
  let rootRef: HTMLElement | undefined;
  let textRef: HTMLSpanElement | undefined;
  let editSettled = false;

  const editCfg = createMemo<EditConfig>(() =>
    typeof props.editable === "object" ? props.editable : {}
  );
  const copyCfg = createMemo<CopyConfig>(() =>
    typeof props.copyable === "object" ? props.copyable : {}
  );
  const ellipsisCfg = createMemo<EllipsisConfig>(() =>
    typeof props.ellipsis === "object" ? props.ellipsis : {}
  );

  const isEditing = () =>
    Boolean(
      props.editable && (editCfg().editing !== undefined ? editCfg().editing : editingInner())
    );

  const [expanded, setExpanded] = useControlledState<boolean>({
    value: () => ellipsisCfg().expanded,
    defaultValue: untrack(() => Boolean(ellipsisCfg().defaultExpanded)),
  });

  const getPlainText = () => {
    const ch = props.children;
    if (typeof ch === "string" || typeof ch === "number") {
      return String(ch);
    }
    return textRef?.textContent ?? rootRef?.textContent ?? "";
  };

  const startEdit = () => {
    if (props.disabled || !props.editable) return;
    editSettled = false;
    setDraft(editCfg().text ?? getPlainText());
    if (editCfg().editing === undefined) setEditingInner(true);
    editCfg().onStart?.();
    requestAnimationFrame(() => {
      textareaRef?.focus();
      textareaRef?.select();
    });
  };

  const commitEdit = (overrideText?: string) => {
    if (editSettled) return;
    editSettled = true;
    const val = overrideText !== undefined ? overrideText : draft();
    editCfg().onChange?.(val);
    editCfg().onEnd?.();
    if (editCfg().editing === undefined) setEditingInner(false);
  };

  const cancelEdit = () => {
    if (editSettled) return;
    editSettled = true;
    editCfg().onCancel?.();
    if (editCfg().editing === undefined) setEditingInner(false);
  };

  const handleCopy = async (e: MouseEvent) => {
    e.stopPropagation();
    const raw = copyCfg().text;
    let text = "";
    if (typeof raw === "function") {
      text = await raw();
    } else if (raw !== undefined) {
      text = raw;
    } else {
      text = getPlainText();
    }
    await copyToClipboard(text);
    setCopied(true);
    copyCfg().onCopy?.(e);
    if (copyTimer !== undefined) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => setCopied(false), 3000);
  };

  createEffect(
    () => ({ editing: isEditing(), text: draft(), autoSize: editCfg().autoSize }),
    ({ editing, autoSize }) => {
      if (!editing || !textareaRef) return;
      if (autoSize === false) {
        textareaRef.style.height = "";
        textareaRef.style.minHeight = "";
        textareaRef.style.maxHeight = "";
        textareaRef.style.overflowY = "auto";
        return;
      }

      const cs = window.getComputedStyle(textareaRef);
      const lineHeight = parseFloat(cs.lineHeight) || (parseFloat(cs.fontSize) || 14) * 1.5714;
      const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
      const borderY =
        (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
      const boxExtra = cs.boxSizing === "border-box" ? padY + borderY : 0;

      const minRows = typeof autoSize === "object" ? autoSize.minRows : undefined;
      const maxRows = typeof autoSize === "object" ? autoSize.maxRows : undefined;
      const minHeight =
        minRows !== undefined ? Math.round(minRows * lineHeight + boxExtra) : undefined;
      const maxHeight =
        maxRows !== undefined ? Math.round(maxRows * lineHeight + boxExtra) : undefined;

      textareaRef.style.height = "auto";
      let nextHeight = textareaRef.scrollHeight;
      if (cs.boxSizing === "border-box") {
        nextHeight += borderY;
      }
      if (minHeight !== undefined) {
        textareaRef.style.minHeight = `${minHeight}px`;
        nextHeight = Math.max(nextHeight, minHeight);
      } else {
        textareaRef.style.minHeight = "";
      }
      if (maxHeight !== undefined) {
        textareaRef.style.maxHeight = `${maxHeight}px`;
        if (nextHeight > maxHeight) {
          nextHeight = maxHeight;
          textareaRef.style.overflowY = "auto";
        } else {
          textareaRef.style.overflowY = "hidden";
        }
      } else {
        textareaRef.style.maxHeight = "";
        textareaRef.style.overflowY = "hidden";
      }
      textareaRef.style.height = `${nextHeight}px`;
    }
  );

  let latestEllipsis = false;

  const measureOverflow = () => {
    if (!latestEllipsis || untrack(expanded)) return;
    const el = textRef ?? rootRef;
    if (!el) return;
    if (el.clientWidth === 0 && el.clientHeight === 0) return;
    const over = el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
    setIsOverflowing(over);
  };

  createEffect(
    () => ({
      el: Boolean(props.ellipsis),
      exp: expanded(),
      ch: props.children,
      rows: typeof props.ellipsis === "object" ? (props.ellipsis.rows ?? 1) : 1,
      suffix: typeof props.ellipsis === "object" ? props.ellipsis.suffix : undefined,
    }),
    ({ el }) => {
      latestEllipsis = el;
      const raf = requestAnimationFrame(measureOverflow);
      return () => cancelAnimationFrame(raf);
    }
  );

  onSettled(() => {
    measureOverflow();
    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined" && rootRef) {
      ro = new ResizeObserver(measureOverflow);
      ro.observe(rootRef);
    }
    return () => {
      ro?.disconnect();
      if (copyTimer !== undefined) window.clearTimeout(copyTimer);
    };
  });

  const triggers = createMemo(() => editCfg().triggerType ?? ["icon"]);
  const hasEllipsis = () => Boolean(props.ellipsis) && !expanded();
  const rows = () => ellipsisCfg().rows ?? 1;
  const isSingleLineEllipsis = () => hasEllipsis() && rows() <= 1;
  const isMultiLineEllipsis = () => hasEllipsis() && rows() > 1;
  const canExpand = () => Boolean(ellipsisCfg().expandable);
  const canCollapse = () => ellipsisCfg().expandable === "collapsible";

  const copyTooltipTitle = () => {
    const tt = copyCfg().tooltips;
    if (tt === false) return undefined;
    if (Array.isArray(tt)) return copied() ? tt[1] : tt[0];
    return copied() ? locale().copied : locale().copy;
  };

  const copyIconNode = () => {
    const ic = copyCfg().icon;
    if (Array.isArray(ic)) return copied() ? ic[1] : ic[0];
    if (ic && !copied()) return ic;
    return copied() ? <CheckIcon size={14} /> : <CopyIcon size={14} />;
  };

  const editTooltipTitle = () => {
    const tt = editCfg().tooltip;
    if (tt === false) return undefined;
    return tt === undefined || tt === true ? locale().edit : tt;
  };

  const expandSymbol = () => {
    const sym = ellipsisCfg().symbol;
    if (typeof sym === "function") return sym(expanded());
    if (sym !== undefined) return sym;
    return expanded() ? locale().collapse : locale().expand;
  };

  const contentNode = () => (
    <>
      <span
        ref={(el) => {
          textRef = el;
        }}
        class={
          isSingleLineEllipsis()
            ? `${prefix()}-ellipsis-text-single`
            : isMultiLineEllipsis()
              ? `${prefix()}-ellipsis-text-multi`
              : undefined
        }
        style={
          isMultiLineEllipsis()
            ? ({ "-webkit-line-clamp": rows() } as JSX.CSSProperties)
            : undefined
        }
        onClick={() => {
          if (triggers().includes("text")) startEdit();
        }}
      >
        {wrapDecorations(props.children, props)}
        <Show when={ellipsisCfg().suffix && !expanded()}>{ellipsisCfg().suffix}</Show>
      </span>
      <span class={`${prefix()}-actions`}>
        <Show when={props.editable && triggers().includes("icon")}>
          <Tooltip title={editTooltipTitle()}>
            <button
              type="button"
              class={semantic.cls("edit", `${prefix()}-edit`)}
              style={semantic.sty("edit")}
              aria-label={locale().edit}
              onClick={(e) => {
                e.stopPropagation();
                startEdit();
              }}
            >
              {editCfg().icon ?? <EditIcon size={14} />}
            </button>
          </Tooltip>
        </Show>
        <Show when={props.copyable}>
          <Tooltip title={copyTooltipTitle()}>
            <button
              type="button"
              tabindex={copyCfg().tabIndex}
              class={semantic.cls(
                "copy",
                `${prefix()}-copy`,
                copied() && `${prefix()}-copy-success`
              )}
              style={semantic.sty("copy")}
              aria-label={copied() ? locale().copied : locale().copy}
              onClick={handleCopy}
            >
              {copyIconNode()}
            </button>
          </Tooltip>
        </Show>
        <Show
          when={canExpand() && ((isOverflowing() && !expanded()) || (expanded() && canCollapse()))}
        >
          <button
            type="button"
            class={semantic.cls(
              "expand",
              `${prefix()}-expand`,
              expanded() && `${prefix()}-collapse`
            )}
            style={semantic.sty("expand")}
            onClick={(e) => {
              const next = !expanded();
              setExpanded(next);
              ellipsisCfg().onExpand?.(e, { expanded: next });
            }}
          >
            {expandSymbol()}
          </button>
        </Show>
      </span>
    </>
  );

  const elementNode = () => (
    <Show
      when={!isEditing()}
      fallback={
        <div class={`${prefix()}-edit-content`}>
          <textarea
            ref={(el) => {
              textareaRef = el;
            }}
            rows={
              typeof editCfg().autoSize === "object"
                ? ((editCfg().autoSize as { minRows?: number }).minRows ?? 1)
                : 1
            }
            maxlength={editCfg().maxLength}
            class={`${prefix()}-edit-textarea`}
            value={draft()}
            onInput={(e) => setDraft(e.currentTarget.value)}
            onBlur={(e) => commitEdit(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                cancelEdit();
              } else if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
                e.preventDefault();
                commitEdit(e.currentTarget.value);
              }
            }}
          />
          <span class={`${prefix()}-edit-enter-icon`} aria-hidden="true">
            {editCfg().enterIcon ?? <EnterIcon size={13} />}
          </span>
        </div>
      }
    >
      <Dynamic
        component={props.tag}
        ref={(el: HTMLElement) => {
          rootRef = el;
        }}
        href={props.disabled ? undefined : props.href}
        target={props.target}
        rel={props.target === "_blank" ? (props.rel ?? "noopener noreferrer") : props.rel}
        title={props.title}
        tabindex={props.tag === "a" && props.disabled ? -1 : undefined}
        aria-disabled={props.disabled ? "true" : undefined}
        class={semantic.cls(
          "root",
          prefix(),
          props.tag === "a" && `${prefix()}-link`,
          props.type && `${prefix()}-${props.type}`,
          props.disabled && `${prefix()}-disabled`,
          props.shimmer && `${prefix()}-shimmer`,
          isSingleLineEllipsis() && `${prefix()}-ellipsis-single`,
          isMultiLineEllipsis() && `${prefix()}-ellipsis-multi`,
          props.tag === "div" && `${prefix()}-block`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root")}
        onClick={(e: MouseEvent) => {
          if (props.disabled) {
            e.preventDefault();
            return;
          }
          (props.onClick as ((ev: MouseEvent) => void) | undefined)?.(e);
        }}
      >
        {contentNode()}
      </Dynamic>
    </Show>
  );

  const tooltipContent = createMemo(() => {
    const tt = ellipsisCfg().tooltip;
    if (!hasEllipsis() || !tt) return undefined;
    if (tt === true) {
      const ch = props.children;
      return typeof ch === "string" ? ch : undefined;
    }
    return tt;
  });

  // Always keep Tooltip mounted when ellipsis.tooltip is configured so toggling expanded never remounts DOM
  return (
    <Show when={Boolean(ellipsisCfg().tooltip)} fallback={elementNode()}>
      <Tooltip
        title={tooltipContent()}
        wrapperStyle={props.tag === "div" ? { display: "flex", width: "100%" } : undefined}
      >
        {elementNode()}
      </Tooltip>
    </Show>
  );
}

export interface TypographyTitleProps extends BaseTypographyProps {
  level?: 1 | 2 | 3 | 4 | 5;
}

export interface TypographyLinkProps extends BaseTypographyProps {
  href?: string;
  target?: string;
  rel?: string;
  onClick?: JSX.EventHandler<HTMLAnchorElement, MouseEvent>;
}

function TypographyRoot(props: BaseTypographyProps) {
  return <BaseBlock {...props} tag="article" />;
}

function TypographyText(props: BaseTypographyProps) {
  return <BaseBlock {...props} tag="span" />;
}

function TypographyParagraph(props: BaseTypographyProps) {
  return <BaseBlock {...props} tag="div" />;
}

function TypographyTitle(props: TypographyTitleProps) {
  const level = () => props.level ?? 1;
  const tag = () => `h${level()}` as "h1" | "h2" | "h3" | "h4" | "h5";
  const rest = omit(props, "level");
  return <BaseBlock {...rest} tag={tag()} />;
}

function TypographyLink(props: TypographyLinkProps) {
  return (
    <BaseBlock
      {...(props as BaseTypographyProps)}
      tag="a"
      href={props.href}
      target={props.target}
      rel={props.rel}
      onClick={props.onClick as JSX.EventHandler<HTMLElement, MouseEvent>}
    />
  );
}

export const Typography = Object.assign(TypographyRoot, {
  Text: TypographyText,
  Title: TypographyTitle,
  Paragraph: TypographyParagraph,
  Link: TypographyLink,
});

export { TypographyText, TypographyTitle, TypographyParagraph, TypographyLink };
export default Typography;
