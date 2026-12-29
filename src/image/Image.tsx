import {
  createContext,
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
import { cx, isBool, isObject, isString, mergeStyle, resolveSemantic, toPx } from "_utils/index";
import { Eye } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import { isMaskConfigObject, PreviewLightbox } from "./PreviewModal";
import type {
  ImagePreviewConfig,
  ImagePreviewGroupProps,
  ImageProps,
  PreviewGroupItem,
} from "./types";
import "./style/index.less";

interface PreviewGroupContextValue {
  register: (id: string, src: string, alt?: string) => () => void;
  update: (id: string, src: string, alt?: string) => void;
  openAt: (id: string) => void;
  fallback?: string;
  previewEnabled: boolean;
}

const PreviewGroupContext = createContext<PreviewGroupContextValue | null>(null);

function PreviewGroup(props: ImagePreviewGroupProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("image");
  const semantic = resolveSemantic(cfgPart, () => props);
  const imgPrefix = () => config().getPrefixCls("image", props.previewPrefixCls ?? props.prefixCls);
  const [registered, setRegistered] = createSignal<PreviewGroupItem[]>([]);
  const previewCfg = createMemo<
    Omit<ImagePreviewConfig, "onOpenChange"> & {
      current?: number;
      onChange?: (current: number, prev: number) => void;
      onOpenChange?: (open: boolean, info?: { current: number }) => void;
    }
  >(() => {
    const ctxP = isObject(cfgPart()?.preview) ? (cfgPart()?.preview as ImagePreviewConfig) : {};
    const selfP = isObject(props.preview) ? props.preview : {};
    return { ...ctxP, ...selfP };
  });
  const previewEnabled = () =>
    props.preview !== false && (props.preview !== undefined || cfgPart()?.preview !== false);

  const [open, setOpen] = useControlledState<boolean>({
    value: () => previewCfg().open ?? previewCfg().visible,
    defaultValue: false,
    onChange: (v) => {
      previewCfg().onOpenChange?.(v, { current: current() });
      previewCfg().onVisibleChange?.(v, !v);
    },
  });

  const allItems = createMemo<PreviewGroupItem[]>(() => {
    if (props.items && props.items.length > 0) {
      return props.items.map((it) => (isString(it) ? { src: it } : it));
    }
    return registered();
  });

  const [current, setCurrent] = useControlledState<number>({
    value: () => previewCfg().current,
    defaultValue: 0,
  });

  const changeCurrent = (next: number) => {
    const prev = current();
    setCurrent(next);
    previewCfg().onChange?.(next, prev);
  };

  const ctx: PreviewGroupContextValue = {
    register: (id, src, alt) => {
      const entry: PreviewGroupItem = { id, src, alt };
      setRegistered((prev) => [...prev, entry]);
      return () => {
        setRegistered((prev) => prev.filter((item) => item.id !== id));
      };
    },
    update: (id, src, alt) => {
      setRegistered((prev) => prev.map((item) => (item.id === id ? { ...item, src, alt } : item)));
    },
    openAt: (id) => {
      if (!previewEnabled()) return;
      const list = allItems();
      let idx = list.findIndex((it) => it.id === id || it.src === id);
      if (idx < 0) {
        const regList = registered();
        const regIdx = regList.findIndex((it) => it.id === id);
        if (regIdx >= 0) {
          const regItem = regList[regIdx];
          idx = list.findIndex((it) => it.src === regItem.src);
          if (idx < 0 && regIdx < list.length) {
            idx = regIdx;
          }
        }
      }
      changeCurrent(idx >= 0 ? idx : 0);
      setOpen(true);
    },
    get fallback() {
      return props.fallback ?? cfgPart()?.fallback;
    },
    get previewEnabled() {
      return previewEnabled();
    },
  };

  const activeItem = () => allItems()[current()] ?? allItems()[0];

  return (
    <PreviewGroupContext value={ctx}>
      {props.children}
      <Show when={previewEnabled() && activeItem()}>
        {(item) => (
          <PreviewLightbox
            open={open()}
            src={item().src}
            alt={item().alt}
            current={current()}
            total={allItems().length}
            minScale={previewCfg().minScale ?? 1}
            maxScale={previewCfg().maxScale ?? 50}
            scaleStep={previewCfg().scaleStep ?? 0.5}
            movable={previewCfg().movable !== false}
            wheel={previewCfg().wheel}
            mask={previewCfg().mask}
            closeIcon={previewCfg().closeIcon}
            actionsRender={previewCfg().actionsRender}
            toolbarRender={previewCfg().toolbarRender}
            imageRender={previewCfg().imageRender}
            countRender={previewCfg().countRender}
            onTransform={previewCfg().onTransform}
            onClose={() => setOpen(false)}
            onPrev={() => changeCurrent(Math.max(0, current() - 1))}
            onNext={() => changeCurrent(Math.min(allItems().length - 1, current() + 1))}
            prefixCls={props.previewPrefixCls ?? props.prefixCls}
            popupRootClass={cx(semantic.cls("popup.root"), previewCfg().rootClass)}
            popupRootStyle={semantic.sty("popup.root")}
            popupMaskClass={semantic.cls("popup.mask")}
            popupMaskStyle={semantic.sty("popup.mask")}
            popupBodyClass={semantic.cls("popup.body")}
            popupBodyStyle={semantic.sty("popup.body")}
            popupFooterClass={semantic.cls("popup.footer")}
            popupFooterStyle={semantic.sty("popup.footer")}
            popupActionsClass={cx(
              semantic.cls("toolbar", `${imgPrefix()}-preview-toolbar`),
              semantic.cls("popup.actions")
            )}
            popupActionsStyle={mergeStyle(semantic.sty("toolbar"), semantic.sty("popup.actions"))}
            popupCloseClass={semantic.cls("popup.close")}
            popupCloseStyle={semantic.sty("popup.close")}
          />
        )}
      </Show>
    </PreviewGroupContext>
  );
}

function ImageBase(props: ImageProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("image");
  const locale = useLocale("Image");
  const group = useContext(PreviewGroupContext);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("image", props.prefixCls);

  const [errored, setErrored] = createSignal(false);
  const [fallbackErrored, setFallbackErrored] = createSignal(false);
  const [loaded, setLoaded] = createSignal(false);
  const itemId = createUniqueId();
  let imgRef: HTMLImageElement | undefined;

  const previewCfg = createMemo<ImagePreviewConfig>(() => {
    const ctxP = isObject(cfgPart()?.preview) ? (cfgPart()?.preview as ImagePreviewConfig) : {};
    const selfP = isObject(props.preview) ? props.preview : {};
    return { ...ctxP, ...selfP };
  });
  const previewEnabled = () => props.preview !== false && (group ? group.previewEnabled : true);

  const [localOpen, setLocalOpen] = useControlledState<boolean>({
    value: () => previewCfg().open ?? previewCfg().visible,
    defaultValue: false,
    onChange: (v) => {
      previewCfg().onOpenChange?.(v);
      previewCfg().onVisibleChange?.(v, !v);
    },
  });

  const fallbackSrc = () => props.fallback ?? group?.fallback ?? cfgPart()?.fallback;
  const displaySrc = () => {
    if (errored() && fallbackSrc()) return fallbackSrc();
    return props.src;
  };
  const previewSrc = () => previewCfg().src ?? displaySrc() ?? "";
  const canPreview = () =>
    previewEnabled() &&
    Boolean(previewCfg().src ?? displaySrc()) &&
    !(errored() && !previewCfg().src && (!fallbackSrc() || fallbackErrored()));

  onSettled(() => {
    const unregister = group
      ? group.register(
          itemId,
          untrack(previewSrc),
          untrack(() => props.alt)
        )
      : undefined;
    return () => {
      imgRef = undefined;
      unregister?.();
    };
  });

  createEffect(
    () => displaySrc(),
    () => {
      if (imgRef && imgRef.complete && imgRef.naturalWidth > 0) {
        queueMicrotask(() => {
          if (imgRef && imgRef.complete && imgRef.naturalWidth > 0) {
            setLoaded(true);
          }
        });
      }
    }
  );

  createEffect(
    () => ({ src: previewSrc(), alt: props.alt }),
    ({ src, alt }) => {
      if (group) group.update(itemId, src, alt);
    },
    { defer: true }
  );

  createEffect(
    () => props.src,
    () => {
      setErrored(false);
      setFallbackErrored(false);
      setLoaded(false);
    },
    { defer: true }
  );

  const handleOpen = (e: MouseEvent) => {
    props.onClick?.(e);
    if (!canPreview()) return;
    if (group) {
      group.openAt(itemId);
    } else {
      setLocalOpen(true);
    }
  };

  const coverContent = () => {
    if (previewCfg().cover !== undefined) return previewCfg().cover;
    if (
      previewCfg().mask !== undefined &&
      !isBool(previewCfg().mask) &&
      !isMaskConfigObject(previewCfg().mask)
    ) {
      return previewCfg().mask as JSX.Element;
    }
    return (
      <>
        <Eye size={15} />
        <span>{locale().preview}</span>
      </>
    );
  };

  return (
    <>
      <div
        class={semantic.cls(
          "root",
          prefix(),
          errored() && !fallbackSrc() && `${prefix()}-error`,
          config().direction === "rtl" && `${prefix()}-rtl`,
          props.rootClassName
        )}
        style={semantic.sty("root", props.wrapperStyle, {
          width: toPx(props.width),
          height: toPx(props.height),
        })}
      >
        <Show when={props.placeholder && !loaded() && !errored()}>
          <Show
            when={props.placeholder !== true}
            fallback={
              <div
                class={`${prefix()}-placeholder ${prefix()}-placeholder-default`}
                aria-busy="true"
              />
            }
          >
            <div class={`${prefix()}-placeholder`}>{props.placeholder}</div>
          </Show>
        </Show>
        <Show when={Boolean(displaySrc())}>
          <img
            ref={(el) => {
              imgRef = el;
            }}
            src={displaySrc()}
            alt={props.alt ?? ""}
            loading={props.loading}
            crossorigin={props.crossorigin}
            class={semantic.cls("image", `${prefix()}-img`)}
            style={semantic.sty("image", {
              width: props.width !== undefined ? "100%" : undefined,
              height: props.height !== undefined ? "100%" : undefined,
              visibility: props.placeholder && !loaded() && !errored() ? "hidden" : undefined,
            })}
            onLoad={(e) => {
              queueMicrotask(() => setLoaded(true));
              props.onLoad?.(e);
            }}
            onError={(e) => {
              if (!errored()) {
                setErrored(true);
              } else {
                setFallbackErrored(true);
              }
              props.onError?.(e);
            }}
            onClick={handleOpen}
          />
        </Show>
        <Show when={canPreview()}>
          <div
            role="button"
            tabindex={0}
            aria-label={locale().preview}
            class={semantic.cls("cover", `${prefix()}-mask`, previewCfg().maskClassName)}
            style={semantic.sty("cover")}
            onClick={handleOpen}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleOpen(e as unknown as MouseEvent);
              }
            }}
          >
            {coverContent()}
          </div>
        </Show>
      </div>

      <Show when={!group && previewEnabled()}>
        <PreviewLightbox
          open={localOpen()}
          src={previewSrc()}
          alt={props.alt}
          width={props.width}
          height={props.height}
          current={0}
          total={1}
          minScale={previewCfg().minScale ?? 1}
          maxScale={previewCfg().maxScale ?? 50}
          scaleStep={previewCfg().scaleStep ?? 0.5}
          movable={previewCfg().movable !== false}
          wheel={previewCfg().wheel}
          mask={previewCfg().mask}
          closeIcon={previewCfg().closeIcon}
          actionsRender={previewCfg().actionsRender}
          toolbarRender={previewCfg().toolbarRender}
          imageRender={previewCfg().imageRender}
          countRender={previewCfg().countRender}
          onTransform={previewCfg().onTransform}
          onClose={() => setLocalOpen(false)}
          prefixCls={props.prefixCls}
          popupRootClass={cx(semantic.cls("popup.root"), previewCfg().rootClass)}
          popupRootStyle={semantic.sty("popup.root")}
          popupMaskClass={semantic.cls("popup.mask")}
          popupMaskStyle={semantic.sty("popup.mask")}
          popupBodyClass={semantic.cls("popup.body")}
          popupBodyStyle={semantic.sty("popup.body")}
          popupFooterClass={semantic.cls("popup.footer")}
          popupFooterStyle={semantic.sty("popup.footer")}
          popupActionsClass={cx(
            semantic.cls("toolbar", `${prefix()}-preview-toolbar`),
            semantic.cls("popup.actions")
          )}
          popupActionsStyle={mergeStyle(semantic.sty("toolbar"), semantic.sty("popup.actions"))}
          popupCloseClass={semantic.cls("popup.close")}
          popupCloseStyle={semantic.sty("popup.close")}
        />
      </Show>
    </>
  );
}

export const Image = Object.assign(ImageBase, { PreviewGroup });
export { PreviewGroup as ImagePreviewGroup };
export default Image;
