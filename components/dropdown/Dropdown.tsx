import {
  createEffect,
  createMemo,
  createUniqueId,
  Show,
  untrack,
  type ParentProps,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  EllipsisIcon,
  isBrowser,
  resolveSemantic,
  type ComponentStyleConfig,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { Popup, type PopupPlacement, type PopupTrigger } from "../_internal/Popup";
import { Menu, MenuOverrideContext, type MenuOverrideContextValue, type MenuProps } from "../menu";
import { Button, type ButtonType } from "../button";
import { SpaceCompact } from "../space";
import type { SizeType } from "../config-provider/context";
import "./style/index.less";

export type DropdownSlots = "root" | "menu" | "item" | "itemTitle" | "itemIcon" | "itemContent";

export interface DropdownProps extends ParentProps, SemanticProps<DropdownSlots> {
  menu?: MenuProps;
  popupRender?: (menuNode: JSX.Element) => JSX.Element;
  dropdownRender?: (menuNode: JSX.Element) => JSX.Element;
  trigger?: PopupTrigger | PopupTrigger[];
  placement?: PopupPlacement;
  arrow?: boolean | { pointAtCenter?: boolean };
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, info?: { source: "trigger" | "menu" }) => void;
  disabled?: boolean;
  autoFocus?: boolean;
  mouseEnterDelay?: number;
  mouseLeaveDelay?: number;
  openClassName?: string;
  destroyOnHidden?: boolean;
  destroyPopupOnHide?: boolean;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  overlayClassName?: string;
  overlayStyle?: JSX.CSSProperties;
}

export interface DropdownButtonProps extends Omit<DropdownProps, "children"> {
  type?: ButtonType;
  danger?: boolean;
  size?: SizeType;
  loading?: boolean;
  icon?: JSX.Element;
  htmlType?: "button" | "submit" | "reset";
  buttonsRender?: (buttons: [JSX.Element, JSX.Element]) => [JSX.Element, JSX.Element];
  onClick?: JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, MouseEvent>;
  children?: JSX.Element;
}

function DropdownBase(props: DropdownProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("dropdown");
  const semantic = resolveSemantic<DropdownSlots>(
    () => cfgPart() as ComponentStyleConfig<DropdownSlots> | undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("dropdown");
  const overlayId = createUniqueId();

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
  });

  const handleOpenChange = (next: boolean, source: "trigger" | "menu") => {
    setOpen(next);
    props.onOpenChange?.(next, { source });
  };

  createEffect(
    () => open() && Boolean(props.autoFocus),
    (shouldFocus) => {
      if (!isBrowser || !shouldFocus) return;
      let raf1 = 0;
      let raf2 = 0;
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          const el = document
            .getElementById(overlayId)
            ?.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])');
          el?.focus({ preventScroll: true });
        });
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    }
  );

  // Reuse Menu component cleanly via MenuOverrideContext
  const menuOverride = createMemo<MenuOverrideContextValue>(() => ({
    prefixCls: `${prefix()}-menu`,
    mode: "vertical",
    selectable: props.menu?.selectable ?? false,
    onClick: () => {
      handleOpenChange(false, "menu");
    },
  }));

  const renderOverlay = () => {
    const menuNode = (
      <MenuOverrideContext value={menuOverride}>
        <Menu
          {...(props.menu ?? {})}
          classes={{
            ...props.menu?.classes,
            root: semantic.cls("menu", props.menu?.classes?.root),
            item: semantic.cls("item", props.menu?.classes?.item),
            itemTitle: semantic.cls("itemTitle", props.menu?.classes?.itemTitle),
            itemIcon: semantic.cls("itemIcon", props.menu?.classes?.itemIcon),
            itemContent: semantic.cls("itemContent", props.menu?.classes?.itemContent),
          }}
          styles={{
            ...props.menu?.styles,
            root: semantic.sty("menu", props.menu?.styles?.root),
            item: semantic.sty("item", props.menu?.styles?.item),
            itemTitle: semantic.sty("itemTitle", props.menu?.styles?.itemTitle),
            itemIcon: semantic.sty("itemIcon", props.menu?.styles?.itemIcon),
            itemContent: semantic.sty("itemContent", props.menu?.styles?.itemContent),
          }}
        />
      </MenuOverrideContext>
    );
    const customRender = props.popupRender ?? props.dropdownRender;
    return customRender ? customRender(menuNode) : menuNode;
  };

  return (
    <Popup
      open={open()}
      onOpenChange={(next) => handleOpenChange(next, "trigger")}
      motion="slide"
      placement={props.placement ?? "bottomLeft"}
      trigger={props.trigger ?? "hover"}
      arrow={props.arrow}
      arrowClass={`${prefix()}-arrow`}
      arrowBg="var(--s-color-bg-elevated)"
      mouseEnterDelay={props.mouseEnterDelay ?? 0.15}
      mouseLeaveDelay={props.mouseLeaveDelay ?? 0.1}
      disabled={props.disabled}
      destroyOnHidden={props.destroyOnHidden ?? props.destroyPopupOnHide ?? true}
      getPopupContainer={props.getPopupContainer}
      overlayId={overlayId}
      wrapperClass={open() ? props.openClassName : undefined}
      overlayClass={semantic.cls("root", prefix(), props.overlayClassName)}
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

  const forwardedClasses = createMemo(() => {
    if (!props.classes) return undefined;
    const { root: _root, ...rest } = props.classes;
    return rest;
  });
  const forwardedStyles = createMemo(() => {
    if (!props.styles) return undefined;
    const { root: _root, ...rest } = props.styles;
    return rest;
  });

  const leftBtn = (
    <Button
      type={props.type}
      danger={props.danger}
      size={props.size}
      disabled={props.disabled}
      loading={props.loading}
      htmlType={props.htmlType}
      onClick={props.onClick}
    >
      {props.children}
    </Button>
  );
  const rightBtn = (
    <DropdownBase
      menu={props.menu}
      popupRender={props.popupRender ?? props.dropdownRender}
      trigger={props.trigger ?? "click"}
      placement={props.placement ?? "bottomRight"}
      arrow={props.arrow}
      open={props.open}
      defaultOpen={props.defaultOpen}
      onOpenChange={props.onOpenChange}
      disabled={props.disabled}
      autoFocus={props.autoFocus}
      mouseEnterDelay={props.mouseEnterDelay}
      mouseLeaveDelay={props.mouseLeaveDelay}
      openClassName={props.openClassName}
      destroyOnHidden={props.destroyOnHidden ?? props.destroyPopupOnHide ?? true}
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
        icon={props.icon ?? <EllipsisIcon size={15} />}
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
