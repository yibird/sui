import {
  children,
  createContext,
  createEffect,
  createMemo,
  createSignal,
  For,
  onSettled,
  Show,
  untrack,
  useContext,
  type Accessor,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import { isBrowser, isNullish, isNumber, isObject, isString, resolveSemantic } from "_utils/index";
import { User } from "_icon";
import { RESPONSIVE_ARRAY, useBreakpoint } from "_hooks/useBreakpoint";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import { Popup } from "../_internal/Popup";
import type { AvatarGroupProps, AvatarProps, AvatarShape, AvatarSize } from "./types";
import "./style/index.less";

interface AvatarGroupContextValue {
  size?: AvatarSize;
  shape?: AvatarShape;
}

const AvatarGroupContext = createContext<Accessor<AvatarGroupContextValue>>(() => ({}));

// Authentic Ant Design 6.x exact Avatar sizes: 24 / 32 / 40
const PRESET_SIZES: Record<"small" | "default" | "middle" | "medium" | "large", number> = {
  small: 24,
  default: 32,
  middle: 32,
  medium: 32,
  large: 40,
};

function AvatarBase(props: AvatarProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("avatar");
  const groupCtx = useContext(AvatarGroupContext);
  const rawSize = () => props.size ?? groupCtx().size ?? config().componentSize ?? "medium";
  const screens = useBreakpoint(() => isObject(rawSize()));
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("avatar", props.prefixCls);

  const [imgError, setImgError] = createSignal(false);
  const [scale, setScale] = createSignal(1);
  let avatarRef: HTMLSpanElement | undefined;
  let textRef: HTMLSpanElement | undefined;

  createEffect(
    () => [props.src, props.srcSet] as const,
    () => {
      setImgError(false);
      setScale(1);
    }
  );

  const resolvedSize = createMemo<number>(() => {
    const raw = rawSize();
    if (isNumber(raw)) return raw;
    if (isString(raw)) return PRESET_SIZES[raw] ?? PRESET_SIZES.default;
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
    if (isString(raw)) {
      if (raw === "small") return 14;
      if (raw === "large") return 24;
      return 18;
    }
    return resolvedSize() / 2;
  });

  const shape = () => props.shape ?? groupCtx().shape ?? "circle";
  const isSrcString = () => isString(props.src);
  const isSrcElement = () => !isNullish(props.src) && !isString(props.src);
  const showImage = () => isSrcElement() || Boolean(props.src && isSrcString() && !imgError());
  const hasChildren = () => !isNullish(props.children) && props.children !== "";
  const hasIcon = () => !showImage() && !hasChildren();

  const measureScale = (size: number, gap: number, img: boolean) => {
    if (img || !textRef || !avatarRef) {
      setScale(1);
      return;
    }
    const textWidth = textRef.offsetWidth;
    const boxWidth = avatarRef.offsetWidth || size;
    if (textWidth > 0 && boxWidth > 0 && gap * 2 < boxWidth) {
      const available = boxWidth - gap * 2;
      setScale(available < textWidth ? available / textWidth : 1);
    } else if (textWidth > 0 && boxWidth > 0) {
      const available = Math.max(1, boxWidth - gap * 2);
      setScale(available < textWidth ? available / textWidth : 1);
    }
  };

  createEffect(
    () => ({
      text: props.children,
      size: resolvedSize(),
      gap: props.gap ?? 4,
      skip: showImage() || !hasChildren(),
    }),
    ({ size, gap, skip }) => {
      if (skip) {
        if (untrack(scale) !== 1) setScale(1);
        return;
      }
      measureScale(size, gap, false);
      if (isBrowser) {
        const raf = requestAnimationFrame(() => measureScale(size, gap, false));
        return () => cancelAnimationFrame(raf);
      }
    }
  );

  onSettled(() => {
    if (!untrack(showImage) && untrack(hasChildren)) {
      measureScale(resolvedSize(), props.gap ?? 4, false);
    }
    return () => {
      avatarRef = undefined;
      textRef = undefined;
    };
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
        rawSize() === "large" && `${prefix()}-lg`,
        rawSize() === "small" && `${prefix()}-sm`,
        showImage() && `${prefix()}-image`,
        hasIcon() && `${prefix()}-icon`
      )}
      style={semantic.sty("root", sizeStyle())}
      aria-label={props["aria-label"]}
      onClick={(e) => props.onClick?.(e)}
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
                    <User size={iconFontSize()} />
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
        <Show when={isSrcString()} fallback={props.src as JSX.Element}>
          <img
            src={props.src as string}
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
  const avatarPrefix = () => config().getPrefixCls("avatar", props.prefixCls);
  const prefix = () => `${avatarPrefix()}-group`;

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
      resolved.toArray().filter((c) => !isNullish(c) && c !== false)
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

    const placement = () => props.max?.popover?.placement ?? "top";

    return (
      <div
        class={semantic.cls("root", prefix(), config().direction === "rtl" && `${prefix()}-rtl`)}
        style={semantic.sty("root")}
      >
        <For each={visibleItems()}>{(node) => node}</For>
        <Show when={hiddenItems().length > 0}>
          <Popup
            trigger={trigger()}
            placement={placement()}
            motion="zoom"
            arrow
            arrowClass={`${prefix()}-popover-arrow`}
            arrowBg="var(--s-color-bg-elevated)"
            mouseEnterDelay={0.1}
            mouseLeaveDelay={0.12}
            role={trigger() === "click" ? "dialog" : "tooltip"}
            wrapperClass={`${prefix()}-excess-wrap`}
            overlay={() => (
              <div
                class={`${prefix()}-popover ${props.max?.popover?.rootClass ?? ""}`.trim()}
                aria-label={locale().more}
              >
                <Show when={props.max?.popover?.title}>
                  <div class={`${prefix()}-popover-title`}>{props.max?.popover?.title}</div>
                </Show>
                <div class={`${prefix()}-popover-content`}>
                  <AvatarGroupContext value={groupCtxValue}>
                    <Show
                      when={props.max?.popover?.content !== undefined}
                      fallback={<For each={hiddenItems()}>{(node) => node}</For>}
                    >
                      {props.max?.popover?.content}
                    </Show>
                  </AvatarGroupContext>
                </div>
              </div>
            )}
          >
            <AvatarBase
              size={props.size}
              shape={props.shape}
              prefixCls={props.prefixCls}
              class={semantic.cls("excess", `${prefix()}-excess`, props.max?.class)}
              style={semantic.sty("excess", props.max?.style ?? props.maxStyle)}
              aria-label={locale().more}
            >
              {`+${hiddenItems().length}`}
            </AvatarBase>
          </Popup>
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
