import { createEffect, createMemo, createSignal, createUniqueId, Show, untrack } from "solid-js";
import {
  cx,
  isArray,
  isBrowser,
  nextFrame,
  resolveSemantic,
  type ComponentStyleConfig,
} from "_utils/index";
import { Ellipsis } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { Popup } from "../_internal/Popup";
import type { PopupRef, PopupTrigger } from "../_internal/types";
import { Menu, MenuOverrideContext, type MenuOverrideContextValue } from "../menu";
import { Button } from "../button";
import { SpaceCompact } from "../space";
import type { DropdownButtonProps, DropdownProps, DropdownSlots, DropdownTrigger } from "./types";
import "./style/index.less";

function mapDropdownTrigger(t: DropdownTrigger): PopupTrigger {
  return t === "contextmenu" ? "contextMenu" : t;
}

function normalizeTrigger(
  trigger?: DropdownTrigger | DropdownTrigger[]
): PopupTrigger | PopupTrigger[] {
  if (!trigger) return "hover";
  return isArray(trigger) ? trigger.map(mapDropdownTrigger) : mapDropdownTrigger(trigger);
}

type InternalDropdownProps = DropdownProps & {
  /** Internal flag used by Dropdown.Button so ConfigProvider dropdown root class/style is not duplicated onto the popup. */
  omitCfgRoot?: boolean;
};

function DropdownBase(props: InternalDropdownProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("dropdown");
  const effectiveCfg = (): ComponentStyleConfig<DropdownSlots> | undefined => {
    const raw = cfgPart() as ComponentStyleConfig<DropdownSlots> | undefined;
    if (!props.omitCfgRoot || !raw) return raw;
    const rawClasses = raw.classes;
    const nextClasses: ComponentStyleConfig<DropdownSlots>["classes"] = !rawClasses
      ? undefined
      : typeof rawClasses === "function"
        ? (info) => ({ ...rawClasses(info), root: undefined })
        : { ...rawClasses, root: undefined };
    const rawStyles = raw.styles;
    const nextStyles: ComponentStyleConfig<DropdownSlots>["styles"] = !rawStyles
      ? undefined
      : typeof rawStyles === "function"
        ? (info) => ({ ...rawStyles(info), root: undefined })
        : { ...rawStyles, root: undefined };
    return {
      ...raw,
      class: undefined,
      style: undefined,
      classes: nextClasses,
      styles: nextStyles,
    };
  };
  const semantic = resolveSemantic<DropdownSlots>(effectiveCfg, () => props);
  const prefix = () => config().getPrefixCls("dropdown", props.prefixCls);
  const overlayId = createUniqueId();
  const [popupApi, setPopupApi] = createSignal<PopupRef | undefined>();

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
  });

  const focusMenuItem = (position: "first" | "last" = "first") => {
    if (!isBrowser) return undefined;
    return nextFrame(() => {
      const items = Array.from(
        document
          .getElementById(overlayId)
          ?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? []
      ).filter((item) => !item.closest("[inert], [hidden]"));
      const el = position === "last" ? items[items.length - 1] : items[0];
      el?.focus({ preventScroll: true });
    }, 2);
  };

  const handleOpenChange = (next: boolean, source: "trigger" | "menu") => {
    const wasFocusInOverlay =
      !next &&
      isBrowser &&
      Boolean(document.getElementById(overlayId)?.contains(document.activeElement));
    setOpen(next);
    props.onOpenChange?.(next, { source });
    if (wasFocusInOverlay && source === "trigger") {
      const triggerEl = popupApi()?.getTriggerElement();
      const focusTarget =
        triggerEl?.querySelector<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"]), input:not([disabled])'
        ) ?? triggerEl;
      focusTarget?.focus({ preventScroll: true });
    }
  };

  createEffect(
    () => open() && Boolean(props.autoFocus),
    (shouldFocus) => {
      if (!isBrowser || !shouldFocus) return;
      return focusMenuItem("first");
    }
  );

  createEffect(
    () => popupApi()?.getTriggerElement(),
    (triggerEl) => {
      if (!isBrowser || !triggerEl) return;
      let cancelFocus: (() => void) | undefined;
      const onKeyDown = (e: KeyboardEvent) => {
        if (props.disabled) return;
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          if (!untrack(open)) {
            handleOpenChange(true, "trigger");
          }
          cancelFocus?.();
          cancelFocus = focusMenuItem(e.key === "ArrowUp" ? "last" : "first");
        }
      };
      triggerEl.addEventListener("keydown", onKeyDown);
      return () => {
        cancelFocus?.();
        triggerEl.removeEventListener("keydown", onKeyDown);
      };
    }
  );

  // Reuse Menu component cleanly via MenuOverrideContext
  const menuOverride = createMemo<MenuOverrideContextValue>(() => ({
    prefixCls: `${prefix()}-menu`,
    mode: "vertical",
    selectable: props.menu?.selectable ?? false,
    onClick: (info) => {
      props.onMenuClick?.(info);
      if (!(props.menu?.selectable && props.menu?.multiple)) {
        handleOpenChange(false, "menu");
      }
    },
  }));

  const renderOverlay = () => {
    const mClasses =
      typeof props.menu?.classes === "function"
        ? props.menu.classes({ props: props.menu })
        : props.menu?.classes;
    const mStyles =
      typeof props.menu?.styles === "function"
        ? props.menu.styles({ props: props.menu })
        : props.menu?.styles;
    const menuNode = (
      <MenuOverrideContext value={menuOverride}>
        <Menu
          {...(props.menu ?? {})}
          classes={{
            ...mClasses,
            root: semantic.cls("menu", mClasses?.root),
            item: semantic.cls("item", mClasses?.item),
            itemTitle: semantic.cls("itemTitle", mClasses?.itemTitle),
            itemIcon: semantic.cls("itemIcon", mClasses?.itemIcon),
            itemContent: semantic.cls("itemContent", mClasses?.itemContent),
          }}
          styles={{
            ...mStyles,
            root: semantic.sty("menu", mStyles?.root),
            item: semantic.sty("item", mStyles?.item),
            itemTitle: semantic.sty("itemTitle", mStyles?.itemTitle),
            itemIcon: semantic.sty("itemIcon", mStyles?.itemIcon),
            itemContent: semantic.sty("itemContent", mStyles?.itemContent),
          }}
        />
      </MenuOverrideContext>
    );
    const customRender = props.popupRender ?? props.dropdownRender;
    return customRender ? customRender(menuNode) : menuNode;
  };

  return (
    <Popup
      ref={setPopupApi}
      open={open()}
      onOpenChange={(next) => handleOpenChange(next, "trigger")}
      motion="slide"
      placement={props.placement ?? "bottomLeft"}
      trigger={normalizeTrigger(props.trigger)}
      arrow={props.arrow}
      arrowClass={`${prefix()}-arrow`}
      arrowBg={
        props.menu?.theme === "dark" ? "var(--s-menu-dark-bg)" : "var(--s-color-bg-elevated)"
      }
      autoAdjustOverflow={props.autoAdjustOverflow}
      forceRender={props.forceRender}
      mouseEnterDelay={props.mouseEnterDelay ?? 0.15}
      mouseLeaveDelay={props.mouseLeaveDelay ?? 0.1}
      disabled={props.disabled}
      destroyOnHidden={
        props.forceRender ? false : (props.destroyOnHidden ?? props.destroyPopupOnHide ?? true)
      }
      zIndex={props.zIndex ?? 1050}
      getPopupContainer={props.getPopupContainer}
      overlayId={overlayId}
      wrapperClass={cx(
        `${prefix()}-trigger`,
        open() && `${prefix()}-open`,
        open() && props.openClassName
      )}
      overlayClass={semantic.cls(
        "root",
        prefix(),
        config().direction === "rtl" && `${prefix()}-rtl`,
        props.transitionName,
        props.overlayClassName
      )}
      overlayStyle={semantic.sty("root", props.overlayStyle)}
      overlay={renderOverlay}
    >
      {props.children}
    </Popup>
  );
}

function DropdownButton(props: DropdownButtonProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("dropdown");
  const semantic = resolveSemantic<DropdownSlots>(
    () => cfgPart() as ComponentStyleConfig<DropdownSlots> | undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("dropdown-button");
  const isZh = () => config().locale?.locale?.toLowerCase().startsWith("zh");

  const [btnOpen, setBtnOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
  });

  const forwardedClasses = createMemo(() => {
    const raw = typeof props.classes === "function" ? props.classes({ props }) : props.classes;
    if (!raw) return undefined;
    const { root: _root, ...rest } = raw;
    return rest;
  });
  const forwardedStyles = createMemo(() => {
    const raw = typeof props.styles === "function" ? props.styles({ props }) : props.styles;
    if (!raw) return undefined;
    const { root: _root, ...rest } = raw;
    return rest;
  });

  const leftBtn = (
    <Button
      type={props.type}
      danger={props.danger}
      size={props.size}
      disabled={props.disabled}
      loading={props.loading}
      href={props.href}
      target={props.target}
      htmlType={props.htmlType}
      onClick={props.onClick}
    >
      {props.children}
    </Button>
  );
  const rightBtn = (
    <DropdownBase
      omitCfgRoot
      menu={props.menu}
      popupRender={props.popupRender ?? props.dropdownRender}
      trigger={props.trigger ?? "click"}
      placement={props.placement ?? "bottomRight"}
      arrow={props.arrow}
      open={btnOpen()}
      onOpenChange={(next, info) => {
        setBtnOpen(next);
        props.onOpenChange?.(next, info);
      }}
      onMenuClick={props.onMenuClick}
      disabled={props.disabled}
      autoFocus={props.autoFocus}
      align={props.align}
      autoAdjustOverflow={props.autoAdjustOverflow}
      forceRender={props.forceRender}
      transitionName={props.transitionName}
      mouseEnterDelay={props.mouseEnterDelay}
      mouseLeaveDelay={props.mouseLeaveDelay}
      openClassName={props.openClassName}
      destroyOnHidden={props.destroyOnHidden ?? props.destroyPopupOnHide ?? true}
      zIndex={props.zIndex}
      getPopupContainer={props.getPopupContainer}
      overlayClassName={props.overlayClassName}
      overlayStyle={props.overlayStyle}
      classes={forwardedClasses()}
      styles={forwardedStyles()}
    >
      <Button
        type={props.type}
        danger={props.danger}
        size={props.size}
        disabled={props.disabled}
        icon={props.icon ?? <Ellipsis size={15} />}
        aria-haspopup="menu"
        aria-expanded={btnOpen() ? "true" : "false"}
        aria-label={isZh() ? "展开菜单" : "Open menu"}
      />
    </DropdownBase>
  );

  return (
    <SpaceCompact
      class={semantic.cls("root", prefix())}
      style={semantic.sty("root")}
      size={props.size}
    >
      <Show
        when={props.buttonsRender}
        fallback={
          <>
            {leftBtn}
            {rightBtn}
          </>
        }
      >
        {(renderFn) => {
          const [l, r] = renderFn()([leftBtn, rightBtn]);
          return (
            <>
              {l}
              {r}
            </>
          );
        }}
      </Show>
    </SpaceCompact>
  );
}

export const Dropdown = Object.assign(DropdownBase, { Button: DropdownButton });
export { DropdownButton };
export default Dropdown;
