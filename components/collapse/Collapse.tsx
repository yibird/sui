import { createMemo, For, Show, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import { ChevronRightIcon, resolveSemantic, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import "./style/index.less";

export type CollapseSlots = "root" | "item" | "header" | "title" | "icon" | "extra" | "body";
export type CollapseCollapsibleType = "header" | "icon" | "disabled";

export interface CollapseItemType {
  key: string | number;
  label: JSX.Element;
  children?: JSX.Element;
  extra?: JSX.Element;
  showArrow?: boolean;
  collapsible?: CollapseCollapsibleType;
  class?: string;
  style?: JSX.CSSProperties;
}

export interface CollapseProps extends ParentProps, SemanticProps<CollapseSlots> {
  prefixCls?: string;
  items?: CollapseItemType[];
  activeKey?: string | number | Array<string | number>;
  defaultActiveKey?: string | number | Array<string | number>;
  accordion?: boolean;
  bordered?: boolean;
  ghost?: boolean;
  size?: "small" | "middle" | "large";
  expandIcon?: (panelProps: { isActive: boolean; collapsible?: CollapseCollapsibleType }) => JSX.Element;
  expandIconPosition?: "start" | "end";
  collapsible?: CollapseCollapsibleType;
  destroyOnHidden?: boolean;
  /** Alias for destroyOnHidden (Antd v4/v5) */
  destroyInactivePanel?: boolean;
  onChange?: (keys: string | string[]) => void;
}

function normalizeKeys(val: string | number | Array<string | number> | undefined): string[] {
  if (val === undefined) return [];
  if (Array.isArray(val)) return val.map(String);
  return [String(val)];
}

export interface CollapsePanelProps extends ParentProps, SemanticProps<"root"> {
  key: string | number;
  header: JSX.Element;
  extra?: JSX.Element;
  showArrow?: boolean;
  collapsible?: CollapseCollapsibleType;
}

function CollapsePanel(_props: CollapsePanelProps) {
  return null;
}

function CollapseBase(props: CollapseProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("collapse");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("collapse", props.prefixCls);

  const [activeKeys, setActiveKeys] = useControlledState<string[]>({
    value: () =>
      props.activeKey !== undefined ? normalizeKeys(props.activeKey) : undefined,
    defaultValue: normalizeKeys(props.defaultActiveKey),
    onChange: (next) => {
      if (props.accordion) {
        props.onChange?.(next[0] ?? "");
      } else {
        props.onChange?.(next);
      }
    },
  });

  const bordered = () => props.bordered !== false && !props.ghost;
  const size = () => props.size ?? config().componentSize ?? "middle";
  const iconPosition = () => props.expandIconPosition ?? "start";

  const toggleKey = (rawKey: string | number) => {
    const key = String(rawKey);
    const current = activeKeys();
    const exists = current.includes(key);
    let next: string[];
    if (props.accordion) {
      next = exists ? [] : [key];
    } else {
      next = exists ? current.filter((k) => k !== key) : [...current, key];
    }
    setActiveKeys(next);
  };

  const resolvedItems = createMemo(() => props.items ?? []);

  return (
    <div
      class={semantic.cls(
        "root",
        prefix(),
        `${prefix()}-${size()}`,
        !bordered() && `${prefix()}-borderless`,
        props.ghost && `${prefix()}-ghost`,
        `${prefix()}-icon-position-${iconPosition()}`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root")}
    >
      <For each={resolvedItems()}>
        {(item) => {
          const isActive = () => activeKeys().includes(String(item.key));
          const collapsible = () => item.collapsible ?? props.collapsible;
          const isDisabled = () => collapsible() === "disabled";
          const showArrow = () => item.showArrow !== false;
          const panelId = () => `${prefix()}-content-${String(item.key)}`;

          const onHeaderClick = () => {
            if (isDisabled() || collapsible() === "icon") return;
            toggleKey(item.key);
          };

          const onIconClick = (e: MouseEvent) => {
            if (isDisabled()) return;
            if (collapsible() === "icon") {
              e.stopPropagation();
              toggleKey(item.key);
            }
          };

          const renderIcon = () => (
            <Show when={showArrow()}>
              <span
                class={semantic.cls(
                  "icon",
                  `${prefix()}-expand-icon`,
                  isActive() && `${prefix()}-expand-icon-open`
                )}
                style={semantic.sty("icon")}
                aria-hidden="true"
                onClick={onIconClick}
              >
                <Show
                  when={props.expandIcon}
                  fallback={<ChevronRightIcon size={15} />}
                >
                  {props.expandIcon!({ isActive: isActive(), collapsible: collapsible() })}
                </Show>
              </span>
            </Show>
          );

          return (
            <div
              class={semantic.cls(
                "item",
                `${prefix()}-item`,
                isActive() && `${prefix()}-item-active`,
                isDisabled() && `${prefix()}-item-disabled`,
                item.class
              )}
              style={semantic.sty("item", item.style)}
            >
              <button
                type="button"
                class={semantic.cls("header", `${prefix()}-header`)}
                style={semantic.sty("header")}
                disabled={isDisabled()}
                aria-expanded={isActive() ? "true" : "false"}
                aria-controls={panelId()}
                onClick={onHeaderClick}
              >
                <Show when={iconPosition() === "start"}>{renderIcon()}</Show>
                <span
                  class={semantic.cls("title", `${prefix()}-header-text`)}
                  style={semantic.sty("title")}
                >
                  {item.label}
                </span>
                <Show when={item.extra !== undefined}>
                  <span
                    class={semantic.cls("extra", `${prefix()}-extra`)}
                    style={semantic.sty("extra")}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {item.extra}
                  </span>
                </Show>
                <Show when={iconPosition() === "end"}>{renderIcon()}</Show>
              </button>

              <div
                id={panelId()}
                role="region"
                class={`${prefix()}-content-wrapper ${isActive() ? `${prefix()}-content-wrapper-open` : ""}`}
                hidden={!isActive() && (props.destroyOnHidden || props.destroyInactivePanel) ? true : undefined}
              >
                <div class={`${prefix()}-content-inner`}>
                  <Show when={!(props.destroyOnHidden || props.destroyInactivePanel) || isActive()}>
                    <div
                      class={semantic.cls("body", `${prefix()}-content-box`)}
                      style={semantic.sty("body")}
                    >
                      {item.children}
                    </div>
                  </Show>
                </div>
              </div>
            </div>
          );
        }}
      </For>
    </div>
  );
}

export const Collapse = Object.assign(CollapseBase, { Panel: CollapsePanel });
export { CollapsePanel };
export default Collapse;
