import { createEffect, createMemo, createSignal, omit, onSettled, Show, untrack } from "solid-js";
import { Dynamic, type JSX } from "@solidjs/web";
import {
  copyToClipboard,
  getTextareaMetrics,
  isArray,
  isFunc,
  isNode,
  isNumber,
  isObject,
  isString,
  resolveSemantic,
} from "_utils/index";
import { Check, Copy, Edit, Enter as EnterIcon } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import { observeResize } from "_hooks/useResizeObserver";
import { useRafFn } from "_hooks/useRafFn";
import { Tooltip } from "../tooltip";
import type { TooltipProps } from "../tooltip/types";
import type {
  BaseTypographyProps,
  CopyConfig,
  EditConfig,
  EllipsisConfig,
  TypographyLinkProps,
  TypographyTitleProps,
} from "./types";
import "./style/index.less";

function resolveEllipsisTooltip(
  tt: EllipsisConfig["tooltip"]
): Omit<TooltipProps, "children"> | undefined {
  if (!tt) return undefined;
  if (
    isObject(tt) &&
    !isNode(tt) &&
    !isArray(tt) &&
    ("title" in tt || "placement" in tt || "color" in tt)
  ) {
    return tt as Omit<TooltipProps, "children">;
  }
  return tt === true ? {} : { title: tt as JSX.Element };
}

const isBlockTag = (tag: string) =>
  tag === "div" || tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4" || tag === "h5";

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
  const prefix = () => config().getPrefixCls("typography", props.prefixCls);

  const [copied, setCopied] = createSignal(false);
  const [editingInner, setEditingInner] = createSignal(false);
  const [draft, setDraft] = createSignal("");
  const [isOverflowing, setIsOverflowing] = createSignal(false);
  let copyTimer: number | undefined;
  let focusRafId: number | undefined;
  let disposed = false;
  const [textareaEl, setTextareaEl] = createSignal<HTMLTextAreaElement | undefined>(undefined);
  const [rootEl, setRootEl] = createSignal<HTMLElement | null>(null);
  let textRef: HTMLSpanElement | undefined;
  let headRef: HTMLSpanElement | undefined;
  let editSettled = false;

  const editCfg = createMemo<EditConfig>(() => (isObject(props.editable) ? props.editable : {}));
  const copyCfg = createMemo<CopyConfig>(() => (isObject(props.copyable) ? props.copyable : {}));
  const ellipsisCfg = createMemo<EllipsisConfig>(() =>
    isObject(props.ellipsis) ? props.ellipsis : {}
  );

  const isEditing = () =>
    Boolean(
      props.editable && (editCfg().editing !== undefined ? editCfg().editing : editingInner())
    );

  // Sync draft, reset editSettled, and focus textarea when editing enters controlled or uncontrolled
  let prevEditing = false;
  createEffect(
    () => isEditing(),
    (editing) => {
      if (editing && !prevEditing) {
        editSettled = false;
        setDraft(untrack(() => editCfg().text ?? getPlainText()));
        if (typeof window !== "undefined") {
          if (focusRafId !== undefined) window.cancelAnimationFrame(focusRafId);
          focusRafId = window.requestAnimationFrame(() => {
            focusRafId = undefined;
            const el = untrack(textareaEl);
            el?.focus();
            el?.select();
          });
        }
      } else if (!editing && prevEditing) {
        setTextareaEl(undefined);
      }
      prevEditing = editing;
    }
  );

  const [expanded, setExpanded] = useControlledState<boolean>({
    value: () => ellipsisCfg().expanded,
    defaultValue: untrack(() => Boolean(ellipsisCfg().defaultExpanded)),
  });

  const getPlainText = () => {
    const ch = props.children;
    if (isString(ch) || isNumber(ch)) {
      return String(ch);
    }
    return textRef?.textContent ?? untrack(rootEl)?.textContent ?? "";
  };

  const startEdit = () => {
    if (props.disabled || !props.editable) return;
    editSettled = false;
    setDraft(editCfg().text ?? getPlainText());
    if (editCfg().editing === undefined) setEditingInner(true);
    editCfg().onStart?.();
    if (focusRafId !== undefined) window.cancelAnimationFrame(focusRafId);
    focusRafId = window.requestAnimationFrame(() => {
      focusRafId = undefined;
      const el = untrack(textareaEl);
      el?.focus();
      el?.select();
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
    if (props.disabled) return;
    const raw = copyCfg().text;
    let text = "";
    if (isFunc(raw)) {
      text = await raw();
    } else if (raw !== undefined) {
      text = raw;
    } else {
      text = getPlainText();
    }
    if (
      copyCfg().format === "text/html" &&
      typeof navigator !== "undefined" &&
      navigator.clipboard?.write &&
      typeof ClipboardItem !== "undefined"
    ) {
      try {
        const htmlBlob = new Blob([text], { type: "text/html" });
        const textBlob = new Blob([text], { type: "text/plain" });
        await navigator.clipboard.write([
          new ClipboardItem({ "text/html": htmlBlob, "text/plain": textBlob }),
        ]);
      } catch {
        await copyToClipboard(text);
      }
    } else {
      await copyToClipboard(text);
    }
    if (disposed) return;
    setCopied(true);
    copyCfg().onCopy?.(e);
    if (copyTimer !== undefined) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => {
      copyTimer = undefined;
      if (!disposed) setCopied(false);
    }, 3000);
  };

  createEffect(
    () => ({
      editing: isEditing(),
      el: textareaEl(),
      text: draft(),
      autoSize: editCfg().autoSize,
    }),
    ({ editing, el, autoSize }) => {
      if (!editing || !el) return;
      if (autoSize === false) {
        el.style.height = "";
        el.style.minHeight = "";
        el.style.maxHeight = "";
        el.style.overflowY = "auto";
        return;
      }

      const { lineHeight, borderY, boxExtra, isBorderBox } = getTextareaMetrics(
        el,
        undefined,
        true
      );

      const minRows = isObject(autoSize) ? autoSize.minRows : undefined;
      const maxRows = isObject(autoSize) ? autoSize.maxRows : undefined;
      const minHeight =
        minRows !== undefined ? Math.round(minRows * lineHeight + boxExtra) : undefined;
      const maxHeight =
        maxRows !== undefined ? Math.round(maxRows * lineHeight + boxExtra) : undefined;

      el.style.height = "auto";
      let nextHeight = el.scrollHeight;
      if (isBorderBox) {
        nextHeight += borderY;
      }
      if (minHeight !== undefined) {
        el.style.minHeight = `${minHeight}px`;
        nextHeight = Math.max(nextHeight, minHeight);
      } else {
        el.style.minHeight = "";
      }
      if (maxHeight !== undefined) {
        el.style.maxHeight = `${maxHeight}px`;
        if (nextHeight > maxHeight) {
          nextHeight = maxHeight;
          el.style.overflowY = "auto";
        } else {
          el.style.overflowY = "hidden";
        }
      } else {
        el.style.maxHeight = "";
        el.style.overflowY = "hidden";
      }
      el.style.height = `${nextHeight}px`;
    }
  );

  let latestEllipsis = false;

  const measureOverflow = () => {
    if (!latestEllipsis || untrack(expanded)) return;
    const el = textRef ?? untrack(rootEl);
    if (!el) return;
    if (el.clientWidth === 0 && el.clientHeight === 0) return;
    const headOver = headRef ? headRef.scrollWidth > headRef.clientWidth + 1 : false;
    const over =
      headOver || el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
    if (over !== untrack(isOverflowing)) {
      setIsOverflowing(over);
      ellipsisCfg().onEllipsis?.(over);
    }
  };

  const scheduleMeasureOverflow = useRafFn(measureOverflow, { leading: true });

  createEffect(
    () => ({
      el: Boolean(props.ellipsis),
      exp: expanded(),
      ch: props.children,
      rows: isObject(props.ellipsis) ? (props.ellipsis.rows ?? 1) : 1,
      suffix: isObject(props.ellipsis) ? props.ellipsis.suffix : undefined,
    }),
    ({ el, exp }) => {
      latestEllipsis = el;
      if (!el || exp) return;
      const raf = requestAnimationFrame(measureOverflow);
      return () => cancelAnimationFrame(raf);
    }
  );

  createEffect(
    () => (props.ellipsis && !isEditing() && !expanded() ? rootEl() : null),
    (el) => {
      if (!el) return;
      return observeResize(el, scheduleMeasureOverflow);
    }
  );

  onSettled(() => {
    if (untrack(() => Boolean(props.ellipsis))) {
      measureOverflow();
    }
    return () => {
      disposed = true;
      scheduleMeasureOverflow.cancel();
      if (focusRafId !== undefined) {
        window.cancelAnimationFrame(focusRafId);
        focusRafId = undefined;
      }
      if (copyTimer !== undefined) {
        window.clearTimeout(copyTimer);
        copyTimer = undefined;
      }
      setTextareaEl(undefined);
    };
  });

  const triggers = createMemo(() => editCfg().triggerType ?? ["icon"]);
  const hasEllipsis = () => Boolean(props.ellipsis) && !expanded();
  const rows = () => ellipsisCfg().rows ?? 1;
  const isSingleLineEllipsis = () => hasEllipsis() && rows() <= 1;
  const isMiddleEllipsis = () => isSingleLineEllipsis() && Boolean(ellipsisCfg().suffix);
  const isMultiLineEllipsis = () => hasEllipsis() && rows() > 1;
  const canExpand = () => Boolean(ellipsisCfg().expandable);
  const canCollapse = () => ellipsisCfg().expandable === "collapsible";

  const copyTooltipTitle = () => {
    const tt = copyCfg().tooltips;
    if (tt === false) return undefined;
    if (isArray(tt)) return copied() ? tt[1] : tt[0];
    return copied() ? locale().copied : locale().copy;
  };

  const copyIconNode = () => {
    const ic = copyCfg().icon;
    if (Array.isArray(ic)) return copied() ? ic[1] : ic[0];
    if (ic && !copied()) return ic;
    return copied() ? <Check size={14} /> : <Copy size={14} />;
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

  const shimmerStyle = createMemo<JSX.CSSProperties | undefined>(() => {
    const sh = props.shimmer;
    if (!isObject(sh) || sh.duration === undefined) return undefined;
    const d = sh.duration;
    const total = isArray(d) ? Math.max(0.1, d[0] + d[1]) : Math.max(0.1, d + 1);
    return { "animation-duration": `${total}s` };
  });

  const actionsNode = () => (
    <span
      class={semantic.cls(
        "actions",
        `${prefix()}-actions`,
        props.actions?.placement === "start" && `${prefix()}-actions-start`
      )}
      style={semantic.sty("actions")}
    >
      <Show when={props.editable && triggers().includes("icon")}>
        <Tooltip title={editTooltipTitle()}>
          <button
            type="button"
            disabled={props.disabled}
            tabindex={editCfg().tabIndex}
            class={semantic.cls("edit", semantic.cls("action", `${prefix()}-edit`))}
            style={semantic.sty("edit", semantic.sty("action"))}
            aria-label={locale().edit}
            onClick={(e) => {
              e.stopPropagation();
              startEdit();
            }}
          >
            {editCfg().icon ?? <Edit size={14} />}
          </button>
        </Tooltip>
      </Show>
      <Show when={props.copyable}>
        <Tooltip title={copyTooltipTitle()}>
          <button
            type="button"
            disabled={props.disabled}
            tabindex={copyCfg().tabIndex}
            class={semantic.cls(
              "copy",
              semantic.cls("action", `${prefix()}-copy`, copied() && `${prefix()}-copy-success`)
            )}
            style={semantic.sty("copy", semantic.sty("action"))}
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
            semantic.cls("action", `${prefix()}-expand`, expanded() && `${prefix()}-collapse`)
          )}
          style={semantic.sty("expand", semantic.sty("action"))}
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
  );

  const dir = () => props.direction ?? config().direction;

  const contentNode = () => (
    <>
      <Show when={props.actions?.placement === "start"}>{actionsNode()}</Show>
      <span
        ref={(el) => {
          textRef = el;
        }}
        class={
          isMiddleEllipsis()
            ? `${prefix()}-ellipsis-text-single ${prefix()}-ellipsis-has-suffix`
            : isSingleLineEllipsis()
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
        <Show
          when={isMiddleEllipsis()}
          fallback={
            <>
              {wrapDecorations(props.children, props)}
              <Show when={ellipsisCfg().suffix}>{ellipsisCfg().suffix}</Show>
            </>
          }
        >
          <span
            ref={(el) => {
              headRef = el;
            }}
            class={`${prefix()}-ellipsis-head`}
          >
            {wrapDecorations(props.children, props)}
          </span>
          <span class={`${prefix()}-ellipsis-suffix`}>{ellipsisCfg().suffix}</span>
        </Show>
      </span>
      <Show when={props.actions?.placement !== "start"}>{actionsNode()}</Show>
    </>
  );

  const elementNode = () => (
    <Show
      when={!isEditing()}
      fallback={
        <div class={`${prefix()}-edit-content${dir() === "rtl" ? ` ${prefix()}-rtl` : ""}`}>
          <textarea
            ref={(el) => {
              setTextareaEl(el);
            }}
            rows={
              isObject(editCfg().autoSize)
                ? ((editCfg().autoSize as { minRows?: number }).minRows ?? 1)
                : 1
            }
            maxlength={editCfg().maxLength}
            class={semantic.cls("textarea", `${prefix()}-edit-textarea`)}
            style={semantic.sty("textarea")}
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
          <Show when={editCfg().enterIcon !== null}>
            <span class={`${prefix()}-edit-enter-icon`} aria-hidden="true">
              {editCfg().enterIcon ?? <EnterIcon size={13} />}
            </span>
          </Show>
        </div>
      }
    >
      <Dynamic
        component={props.tag}
        ref={setRootEl}
        id={props.id}
        href={props.disabled ? undefined : props.href}
        target={props.target}
        rel={props.target === "_blank" ? (props.rel ?? "noopener noreferrer") : props.rel}
        title={props.title}
        dir={props.direction}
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
          isBlockTag(props.tag) && `${prefix()}-block`,
          dir() === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root", shimmerStyle())}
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

  const tooltipObj = createMemo(() => resolveEllipsisTooltip(ellipsisCfg().tooltip));
  const tooltipTitle = createMemo(() => {
    const obj = tooltipObj();
    if (!hasEllipsis() || !isOverflowing() || !obj) return undefined;
    if (obj.title !== undefined) return obj.title;
    const ch = props.children;
    return isString(ch) ? ch : getPlainText();
  });

  // Always keep Tooltip mounted when ellipsis.tooltip is configured so toggling expanded never remounts DOM
  return (
    <Show when={Boolean(tooltipObj())} fallback={elementNode()}>
      <Tooltip
        {...tooltipObj()}
        title={tooltipTitle()}
        wrapperStyle={
          isBlockTag(props.tag)
            ? { display: "flex", width: "100%", ...tooltipObj()?.wrapperStyle }
            : tooltipObj()?.wrapperStyle
        }
      >
        {elementNode()}
      </Tooltip>
    </Show>
  );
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
