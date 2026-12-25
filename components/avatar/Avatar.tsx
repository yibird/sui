import { children, createContext, createEffect, createMemo, createSignal, For, Show, useContext, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import { resolveSemantic, UserIcon, type SemanticProps } from "_utils/index";
import { RESPONSIVE_ARRAY, useBreakpoint, type Breakpoint } from "_hooks/useBreakpoint";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import "./style/index.less";

export type AvatarSlots = "root" | "image" | "string" | "icon";
export type AvatarSize = number | "small" | "default" | "large" | Partial<Record<Breakpoint, number>>;
export type AvatarShape = "circle" | "square";

interface AvatarGroupContextValue {
  size?: AvatarSize;
  shape?: AvatarShape;
}

const AvatarGroupContext = createContext<AvatarGroupContextValue>({});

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

// Authentic Ant Design 5.x exact Avatar sizes: 24 / 32 / 40
const PRESET_SIZES: Record<"small" | "default" | "large", number> = {
  small: 24,
  default: 32,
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

  const resolvedSize = createMemo<number>(() => {
    const raw = props.size ?? groupCtx.size ?? "default";
    if (typeof raw === "number") return raw;
    if (typeof raw === "string") return PRESET_SIZES[raw] ?? PRESET_SIZES.default;
    const current = screens();
    for (const bp of RESPONSIVE_ARRAY) {
      if (current[bp] && raw[bp] !== undefined) return raw[bp] as number;
    }
    return PRESET_SIZES.default;
  });

  const shape = () => props.shape ?? groupCtx.shape ?? "circle";
  const showImage = () => Boolean(props.src && !imgError());
  const hasChildren = () =>
    props.children !== undefined && props.children !== null && props.children !== "";

  createEffect(
    () => ({ text: props.children, size: resolvedSize(), gap: props.gap ?? 4, img: showImage() }),
    ({ size, gap, img }) => {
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
    }
  );

  const sizeStyle = createMemo<JSX.CSSProperties>(() => {
    const px = resolvedSize();
    return {
      width: `${px}px`,
      height: `${px}px`,
      "font-size": `${Math.max(12, Math.round(px * 0.42))}px`,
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
                  <span class={semantic.cls("icon", `${prefix()}-icon`)} style={semantic.sty("icon")}>
                    <UserIcon size={Math.round(resolvedSize() * 0.56)} />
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
          draggable={props.draggable === undefined ? undefined : (String(props.draggable) as "true" | "false")}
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
  const semantic = resolveSemantic(() => undefined, () => props);
  const prefix = () => config().getPrefixCls("avatar-group", props.prefixCls);

  const [popoverOpen, setPopoverOpen] = createSignal(false);

  const resolved = children(() => props.children);
  const allItems = createMemo(() =>
    resolved.toArray().filter((c) => c !== null && c !== undefined && c !== false)
  );

  const maxCount = () => props.max?.count ?? props.maxCount;
  const trigger = () => props.max?.popover?.trigger ?? props.maxPopoverTrigger ?? "hover";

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
    <AvatarGroupContext value={{ size: props.size, shape: props.shape }}>
      <div
        class={semantic.cls("root", prefix(), config().direction === "rtl" && `${prefix()}-rtl`)}
        style={semantic.sty("root")}
      >
        <For each={visibleItems()}>{(node) => node}</For>
        <Show when={hiddenItems().length > 0}>
          <span
            class={`${prefix()}-excess-wrap`}
            onMouseEnter={() => {
              if (trigger() === "hover") setPopoverOpen(true);
            }}
            onMouseLeave={() => {
              if (trigger() === "hover") setPopoverOpen(false);
            }}
            onClick={() => {
              if (trigger() === "click") setPopoverOpen((v) => !v);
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
              <div
                class={`${prefix()}-popover ${props.max?.popover?.placement === "bottom" ? `${prefix()}-popover-bottom` : ""}`}
                role="tooltip"
              >
                <For each={hiddenItems()}>{(node) => node}</For>
              </div>
            </Show>
          </span>
        </Show>
      </div>
    </AvatarGroupContext>
  );
}

export const Avatar = Object.assign(AvatarBase, { Group: AvatarGroup });
export { AvatarGroup };
export default Avatar;
