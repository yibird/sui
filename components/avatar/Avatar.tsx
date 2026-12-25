import {
  children,
  createContext,
  createEffect,
  createMemo,
  createSignal,
  For,
  onSettled,
  Show,
  useContext,
  type Accessor,
  type ParentProps,
} from "solid-js";
import { Portal, type JSX } from "@solidjs/web";
import { isBrowser, resolveSemantic, UserIcon, type SemanticProps } from "_utils/index";
import { RESPONSIVE_ARRAY, useBreakpoint, type Breakpoint } from "_hooks/useBreakpoint";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import "./style/index.less";

export type AvatarSlots = "root" | "image" | "string" | "icon";
export type AvatarSize =
  | number
  | "small"
  | "default"
  | "medium"
  | "large"
  | Partial<Record<Breakpoint, number>>;
export type AvatarShape = "circle" | "square";

interface AvatarGroupContextValue {
  size?: AvatarSize;
  shape?: AvatarShape;
}

const AvatarGroupContext = createContext<Accessor<AvatarGroupContextValue>>(() => ({}));

export interface AvatarProps extends ParentProps, SemanticProps<AvatarSlots> {
  prefixCls?: string;
  src?: string;
  srcSet?: string;
  alt?: string;
  icon?: JSX.Element;
  size?: AvatarSize;
  shape?: AvatarShape;
  gap?: number;
  draggable?: boolean;
  crossOrigin?: "" | "anonymous" | "use-credentials";
  onError?: () => boolean | void;
}

export interface AvatarGroupProps extends ParentProps, SemanticProps<"root" | "excess"> {
  prefixCls?: string;
  size?: AvatarSize;
  shape?: AvatarShape;
  /** Legacy Antd v4/v5 shorthand */
  maxCount?: number;
  maxStyle?: JSX.CSSProperties;
  maxPopoverTrigger?: "hover" | "click";
  max?: {
    count?: number;
    style?: JSX.CSSProperties;
    class?: string;
    popover?: {
      trigger?: "hover" | "click";
      placement?: "top" | "bottom";
    };
  };
}

// Authentic Ant Design 6.x exact Avatar sizes: 24 / 32 / 40
const PRESET_SIZES: Record<"small" | "default" | "medium" | "large", number> = {
  small: 24,
  default: 32,
  medium: 32,
  large: 40,
};

function AvatarBase(props: AvatarProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("avatar");
  const groupCtx = useContext(AvatarGroupContext);
  const screens = useBreakpoint();
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("avatar", props.prefixCls);

  const [imgError, setImgError] = createSignal(false);
  const [scale, setScale] = createSignal(1);
  let avatarRef: HTMLSpanElement | undefined;
  let textRef: HTMLSpanElement | undefined;

  createEffect(
    () => props.src,
    () => {
      setImgError(false);
    }
  );

  const rawSize = () => props.size ?? groupCtx().size ?? "default";
  const resolvedSize = createMemo<number>(() => {
    const raw = rawSize();
    if (typeof raw === "number") return raw;
    if (typeof raw === "string") return PRESET_SIZES[raw] ?? PRESET_SIZES.default;
    const current = screens();
    for (const bp of RESPONSIVE_ARRAY) {
      if (current[bp] && raw[bp] !== undefined) return raw[bp] as number;
    }
    if (raw.xs !== undefined) return raw.xs;
    return PRESET_SIZES.default;
  });

  // Ant Design 6 exact icon font sizes: 14px (sm) / 18px (md/default) / 24px (lg) / size / 2 (numeric)
  const iconFontSize = createMemo<number>(() => {
    const raw = rawSize();
    if (typeof raw === "string") {
      if (raw === "small") return 14;
      if (raw === "large") return 24;
      return 18;
    }
    return resolvedSize() / 2;
  });

  const shape = () => props.shape ?? groupCtx().shape ?? "circle";
  const showImage = () => Boolean(props.src && !imgError());
  const hasChildren = () =>
    props.children !== undefined && props.children !== null && props.children !== "";

  const measureScale = (size: number, gap: number, img: boolean) => {
    if (img || !textRef || !avatarRef) {
      setScale(1);
      return;
    }
    const textWidth = textRef.offsetWidth;
    const boxWidth = avatarRef.offsetWidth || size;
    if (textWidth > 0 && boxWidth > 0) {
      const available = Math.max(1, boxWidth - gap * 2);
      setScale(available < textWidth ? available / textWidth : 1);
    }
  };

  createEffect(
    () => ({ text: props.children, size: resolvedSize(), gap: props.gap ?? 4, img: showImage() }),
    ({ size, gap, img }) => {
      measureScale(size, gap, img);
      if (isBrowser) {
        const raf = requestAnimationFrame(() => measureScale(size, gap, img));
        return () => cancelAnimationFrame(raf);
      }
    }
  );

  onSettled(() => {
    measureScale(resolvedSize(), props.gap ?? 4, showImage());
  });

  const sizeStyle = createMemo<JSX.CSSProperties>(() => {
    const px = resolvedSize();
    return {
      width: `${px}px`,
      height: `${px}px`,
      "font-size": `${iconFontSize()}px`,
    };
  });

  return (
    <span
      ref={avatarRef}
      class={semantic.cls(
        "root",
        prefix(),
        `${prefix()}-${shape()}`,
        showImage() && `${prefix()}-image`
      )}
      style={semantic.sty("root", sizeStyle())}
    >
      <Show
        when={showImage()}
        fallback={
          <Show
            when={props.icon !== undefined && !hasChildren()}
            fallback={
              <Show
                when={hasChildren()}
                fallback={
                  <span
                    class={semantic.cls("icon", `${prefix()}-icon`)}
                    style={semantic.sty("icon")}
                  >
                    <UserIcon size={iconFontSize()} />
                  </span>
                }
              >
                <span
                  ref={textRef}
                  class={semantic.cls("string", `${prefix()}-string`)}
                  style={semantic.sty("string", {
                    transform: `scale(${scale()}) translateX(-50%)`,
                  })}
                >
                  {props.children}
                </span>
              </Show>
            }
          >
            <span class={semantic.cls("icon", `${prefix()}-icon`)} style={semantic.sty("icon")}>
              {props.icon}
            </span>
          </Show>
        }
      >
        <img
          src={props.src}
          srcset={props.srcSet}
          alt={props.alt ?? ""}
          draggable={
            props.draggable === undefined
              ? undefined
              : (String(props.draggable) as "true" | "false")
          }
          crossorigin={props.crossOrigin}
          class={semantic.cls("image", `${prefix()}-img`)}
          style={semantic.sty("image")}
          onError={() => {
            const ret = props.onError?.();
            if (ret !== false) setImgError(true);
          }}
        />
      </Show>
    </span>
  );
}

function AvatarGroup(props: AvatarGroupProps) {
  const config = useConfig();
  const locale = useLocale("Avatar");
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("avatar-group", props.prefixCls);

  const [popoverOpen, setPopoverOpen] = createSignal(false);
  const [popoverPos, setPopoverPos] = createSignal<{
    top: number;
    left: number;
    bottom: boolean;
    arrowShift: number;
  }>({
    top: 0,
    left: 0,
    bottom: false,
    arrowShift: 0,
  });
  let excessRef: HTMLSpanElement | undefined;
  let popoverRef: HTMLDivElement | undefined;
  let closeTimer: number | undefined;

  const cancelClose = () => {
    if (closeTimer !== undefined) {
      window.clearTimeout(closeTimer);
      closeTimer = undefined;
    }
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimer = window.setTimeout(() => setPopoverOpen(false), 120);
  };

  const updatePopoverPos = () => {
    if (!isBrowser || !excessRef) return;
    const rect = excessRef.getBoundingClientRect();
    const preferBottom = props.max?.popover?.placement === "bottom" || rect.top < 64;
    const vw = window.innerWidth;
    const estHalf = 90;
    const triggerCenter = rect.left + rect.width / 2;
    const left = Math.max(estHalf + 8, Math.min(triggerCenter, vw - estHalf - 8));
    setPopoverPos({
      top: preferBottom ? rect.bottom + 10 : rect.top - 10,
      left,
      bottom: preferBottom,
      arrowShift: triggerCenter - left,
    });
  };

  const openPopover = () => {
    cancelClose();
    updatePopoverPos();
    setPopoverOpen(true);
  };

  createEffect(
    () => popoverOpen(),
    (isOpen) => {
      if (!isBrowser || !isOpen) return;
      const onDocClick = (e: MouseEvent) => {
        const target = e.target as Node;
        if (excessRef?.contains(target) || popoverRef?.contains(target)) return;
        setPopoverOpen(false);
      };
      const onScroll = () => updatePopoverPos();
      document.addEventListener("mousedown", onDocClick);
      window.addEventListener("scroll", onScroll, true);
      window.addEventListener("resize", onScroll);
      return () => {
        cancelClose();
        document.removeEventListener("mousedown", onDocClick);
        window.removeEventListener("scroll", onScroll, true);
        window.removeEventListener("resize", onScroll);
      };
    }
  );

  const maxCount = () => props.max?.count ?? props.maxCount;
  const trigger = () => props.max?.popover?.trigger ?? props.maxPopoverTrigger ?? "hover";

  const groupCtxValue = createMemo<AvatarGroupContextValue>(() => ({
    size: props.size,
    shape: props.shape,
  }));

  function AvatarGroupInner() {
    // Evaluate children inside <AvatarGroupContext> so child <Avatar>s inherit size & shape!
    const resolved = children(() => props.children);
    const allItems = createMemo(() =>
      resolved.toArray().filter((c) => c !== null && c !== undefined && c !== false)
    );

    const visibleItems = createMemo(() => {
      const m = maxCount();
      const list = allItems();
      return m !== undefined && list.length > m ? list.slice(0, m) : list;
    });

    const hiddenItems = createMemo(() => {
      const m = maxCount();
      const list = allItems();
      return m !== undefined && list.length > m ? list.slice(m) : [];
    });

    return (
      <div
        class={semantic.cls("root", prefix(), config().direction === "rtl" && `${prefix()}-rtl`)}
        style={semantic.sty("root")}
      >
        <For each={visibleItems()}>{(node) => node}</For>
        <Show when={hiddenItems().length > 0}>
          <span
            ref={excessRef}
            class={`${prefix()}-excess-wrap`}
            onMouseEnter={() => {
              if (trigger() === "hover") openPopover();
            }}
            onMouseLeave={() => {
              if (trigger() === "hover") scheduleClose();
            }}
            onClick={() => {
              if (trigger() === "click") {
                if (popoverOpen()) setPopoverOpen(false);
                else openPopover();
              }
            }}
          >
            <AvatarBase
              size={props.size}
              shape={props.shape}
              class={semantic.cls("excess", `${prefix()}-excess`, props.max?.class)}
              style={semantic.sty("excess", props.max?.style ?? props.maxStyle)}
              aria-label={locale().more}
            >
              {`+${hiddenItems().length}`}
            </AvatarBase>
            <Show when={popoverOpen()}>
              <Portal>
                <div
                  ref={popoverRef}
                  class={`${prefix()}-popover ${prefix()}-popover-portal ${popoverPos().bottom ? `${prefix()}-popover-bottom` : ""}`}
                  style={{ top: `${popoverPos().top}px`, left: `${popoverPos().left}px` }}
                  role={trigger() === "click" ? "dialog" : "tooltip"}
                  aria-label={locale().more}
                  onMouseEnter={() => {
                    if (trigger() === "hover") cancelClose();
                  }}
                  onMouseLeave={() => {
                    if (trigger() === "hover") scheduleClose();
                  }}
                >
                  <div
                    class={`${prefix()}-popover-arrow`}
                    style={
                      popoverPos().arrowShift !== 0
                        ? { left: `calc(50% + ${popoverPos().arrowShift}px)` }
                        : undefined
                    }
                    aria-hidden="true"
                  />
                  <AvatarGroupContext value={groupCtxValue}>
                    <For each={hiddenItems()}>{(node) => node}</For>
                  </AvatarGroupContext>
                </div>
              </Portal>
            </Show>
          </span>
        </Show>
      </div>
    );
  }

  return (
    <AvatarGroupContext value={groupCtxValue}>
      <AvatarGroupInner />
    </AvatarGroupContext>
  );
}

export const Avatar = Object.assign(AvatarBase, { Group: AvatarGroup });
export { AvatarGroup };
export default Avatar;
