import { createMemo, createSignal, For, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  buildTreeKeyMaps,
  ChevronDownIcon,
  CloseCircleFilled,
  conductCheck,
  convertSimpleDataToTree,
  cx,
  filterCheckedKeysByStrategy,
  getTreeNodeTitle,
  resolveSemantic,
  type CheckedStrategy,
  type SemanticProps,
  type TreeFieldNames,
  type TreeKey,
  type TreeNodeBase,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl, type InputStatus } from "../form/useFormItem";
import { useLocale } from "_hooks/useLocale";
import { normalizeSize, type SizeType, type VariantType } from "../config-provider/context";
import { Popup, type PopupPlacement } from "../_internal/Popup";
import { Tree, type DataNode } from "../tree";
import { Tag } from "../tag";
import "../select/style/index.less";
import "./style/index.less";

export type TreeSelectSlots = "root" | "popup" | "item";

export interface TreeSelectProps extends SemanticProps<TreeSelectSlots> {
  id?: string;
  treeData?: DataNode[];
  treeDataSimpleMode?: boolean | { id?: string; pId?: string; rootPId?: TreeKey | null };
  fieldNames?: TreeFieldNames & { value?: string; label?: string };
  value?: TreeKey | TreeKey[];
  defaultValue?: TreeKey | TreeKey[];
  multiple?: boolean;
  treeCheckable?: boolean;
  treeCheckStrictly?: boolean;
  showCheckedStrategy?: CheckedStrategy;
  treeDefaultExpandAll?: boolean;
  treeDefaultExpandedKeys?: TreeKey[];
  treeExpandedKeys?: TreeKey[];
  treeLine?: boolean;
  treeIcon?: boolean;
  showSearch?: boolean;
  placeholder?: JSX.Element;
  allowClear?: boolean;
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  maxTagCount?: number;
  popupMatchSelectWidth?: boolean | number;
  placement?: PopupPlacement;
  suffixIcon?: JSX.Element;
  popupRender?: (menu: JSX.Element) => JSX.Element;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  open?: boolean;
  defaultOpen?: boolean;
  loadData?: (node: DataNode) => Promise<void>;
  onChange?: (value: TreeKey | TreeKey[] | undefined) => void;
  onSelect?: (value: TreeKey, node: DataNode) => void;
  onSearch?: (value: string) => void;
  onTreeExpand?: (expandedKeys: TreeKey[]) => void;
  onOpenChange?: (open: boolean) => void;
}

export function TreeSelect(props: TreeSelectProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("treeSelect");
  const locale = useLocale("Select");
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    variant: () => props.variant,
    status: () => props.status,
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("select");
  const size = () => normalizeSize(formItem.size());

  const isMulti = () => Boolean(props.multiple || props.treeCheckable);

  const resolvedFieldNames = createMemo<TreeFieldNames>(() => ({
    key: props.fieldNames?.value ?? props.fieldNames?.key ?? "value",
    title: props.fieldNames?.label ?? props.fieldNames?.title ?? "title",
    children: props.fieldNames?.children ?? "children",
  }));

  const normalizedData = createMemo<DataNode[]>(() => {
    const raw = props.treeData ?? [];
    if (props.treeDataSimpleMode) {
      const cfg = typeof props.treeDataSimpleMode === "object" ? props.treeDataSimpleMode : {};
      return convertSimpleDataToTree(
        raw as unknown as Array<{
          id?: TreeKey;
          pId?: TreeKey | null;
          value?: TreeKey;
          title?: unknown;
        }>,
        cfg
      ) as unknown as DataNode[];
    }
    return raw;
  });

  const maps = createMemo(() => buildTreeKeyMaps(normalizedData(), resolvedFieldNames()));

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
    onChange: (next) => props.onOpenChange?.(next),
  });

  const [value, setValue] = useControlledState<TreeKey | TreeKey[] | undefined>({
    value: () => formItem.getValue<TreeKey | TreeKey[]>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() =>
      props.defaultValue !== undefined ? props.defaultValue : isMulti() ? [] : undefined
    ),
    onChange: (next) => props.onChange?.(next),
  });

  const [search, setSearch] = createSignal("");
  const [innerExpanded, setInnerExpanded] = createSignal<TreeKey[]>(
    untrack(() => props.treeDefaultExpandedKeys ?? [])
  );

  const selectedList = createMemo<TreeKey[]>(() => {
    const v = value();
    if (v === undefined || v === null) return [];
    return Array.isArray(v) ? v : [v];
  });

  const getLabel = (key: TreeKey): JSX.Element => {
    const node = maps().nodeMap.get(key);
    if (!node) return String(key);
    return getTreeNodeTitle(node, resolvedFieldNames()) as JSX.Element;
  };

  const commitValue = (next: TreeKey | TreeKey[] | undefined) => {
    setValue(next);
    formItem.emitChange(next);
  };

  const filteredData = createMemo<DataNode[]>(() => {
    const q = search().trim().toLowerCase();
    if (!q) return normalizedData();
    const childKey = resolvedFieldNames().children ?? "children";
    const filter = (nodes: DataNode[]): DataNode[] => {
      const out: DataNode[] = [];
      for (const n of nodes) {
        const title = String(getTreeNodeTitle(n, resolvedFieldNames()) ?? "").toLowerCase();
        const rawKids = (n as Record<string, unknown>)[childKey];
        const kids = Array.isArray(rawKids) ? filter(rawKids as DataNode[]) : [];
        if (title.includes(q) || kids.length > 0) {
          out.push(kids.length > 0 ? { ...n, [childKey]: kids } : n);
        }
      }
      return out;
    };
    return filter(normalizedData());
  });

  const effectiveExpandedKeys = createMemo<TreeKey[] | undefined>(() => {
    if (props.treeExpandedKeys !== undefined) return props.treeExpandedKeys;
    if (search().trim()) {
      return buildTreeKeyMaps(filteredData(), resolvedFieldNames()).allKeys;
    }
    if (props.treeDefaultExpandAll) {
      return maps().allKeys;
    }
    return innerExpanded();
  });

  const visibleTags = createMemo(() => {
    const all = selectedList();
    if (props.maxTagCount !== undefined && all.length > props.maxTagCount) {
      return { shown: all.slice(0, props.maxTagCount), omitted: all.length - props.maxTagCount };
    }
    return { shown: all, omitted: 0 };
  });

  const canClear = () =>
    Boolean(props.allowClear && selectedList().length > 0 && !formItem.disabled());

  const renderOverlay = () => {
    const tree = (
      <Tree
        treeData={filteredData() as TreeNodeBase[]}
        fieldNames={resolvedFieldNames()}
        checkable={props.treeCheckable}
        checkStrictly={props.treeCheckStrictly}
        checkedKeys={props.treeCheckable ? selectedList() : undefined}
        selectedKeys={!props.treeCheckable ? selectedList() : []}
        multiple={props.multiple}
        expandedKeys={effectiveExpandedKeys()}
        defaultExpandedKeys={props.treeDefaultExpandedKeys}
        defaultExpandAll={props.treeDefaultExpandAll}
        showLine={props.treeLine}
        showIcon={props.treeIcon}
        blockNode
        classes={{ item: semantic.cls("item") }}
        styles={{ item: semantic.sty("item") }}
        loadData={props.loadData as ((n: TreeNodeBase) => Promise<void>) | undefined}
        onExpand={(keys) => {
          if (props.treeExpandedKeys === undefined) setInnerExpanded(keys);
          props.onTreeExpand?.(keys);
        }}
        onCheck={(checked, info) => {
          const rawKeys = Array.isArray(checked) ? checked : checked.checked;
          if (props.treeCheckStrictly) {
            commitValue(rawKeys);
            return;
          }
          // Conduct against FULL maps so checking while searching never wipes hidden checked nodes
          const nodeKey = (info?.node?.[resolvedFieldNames().key ?? "key"] ?? info?.node?.key) as
            | TreeKey
            | undefined;
          const fullResult =
            nodeKey !== undefined && search().trim()
              ? conductCheck(selectedList(), maps(), {
                  key: nodeKey,
                  checked: Boolean(info?.checked),
                }).checkedKeys
              : conductCheck(rawKeys, maps()).checkedKeys;
          const finalKeys = filterCheckedKeysByStrategy(
            fullResult,
            maps(),
            props.showCheckedStrategy ?? "SHOW_CHILD"
          );
          commitValue(finalKeys);
        }}
        onSelect={(keys, info) => {
          if (props.treeCheckable) return;
          const k = (info.node[resolvedFieldNames().key ?? "key"] ?? info.node.key) as TreeKey;
          props.onSelect?.(k, info.node as DataNode);
          if (isMulti()) {
            commitValue(keys);
          } else {
            commitValue(k);
            setOpen(false);
          }
        }}
      />
    );
    return props.popupRender ? props.popupRender(tree) : tree;
  };

  return (
    <Popup
      open={open() && !formItem.disabled()}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setSearch("");
      }}
      placement={props.placement ?? "bottomLeft"}
      trigger="click"
      toggleOnTriggerClick={false}
      motion="slide"
      matchTriggerWidth={props.popupMatchSelectWidth ?? true}
      getPopupContainer={props.getPopupContainer}
      block
      disabled={formItem.disabled()}
      overlayClass={semantic.cls("popup", `${prefix()}-dropdown`)}
      overlayStyle={semantic.sty("popup")}
      overlay={renderOverlay}
    >
      <div
        role="combobox"
        aria-expanded={open() ? "true" : "false"}
        aria-invalid={formItem.ariaInvalid()}
        tabindex={formItem.disabled() ? -1 : 0}
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${size()}`,
          `${prefix()}-variant-${formItem.variant()}`,
          isMulti() && `${prefix()}-multiple`,
          canClear() && `${prefix()}-has-clear`,
          open() && `${prefix()}-open`,
          formItem.status() && `${prefix()}-status-${formItem.status()}`,
          formItem.disabled() && `${prefix()}-disabled`
        )}
        style={semantic.sty("root")}
      >
        <div class={`${prefix()}-selector`}>
          <Show when={isMulti()}>
            <For each={visibleTags().shown} keyed={(k) => `${typeof k}:${String(k)}`}>
              {(k) => (
                <Tag
                  closable={!formItem.disabled()}
                  bordered={false}
                  onClose={(e) => {
                    e.preventDefault();
                    if (props.treeCheckable && !props.treeCheckStrictly) {
                      const nextFull = conductCheck(selectedList(), maps(), {
                        key: k(),
                        checked: false,
                      }).checkedKeys;
                      commitValue(
                        filterCheckedKeysByStrategy(
                          nextFull,
                          maps(),
                          props.showCheckedStrategy ?? "SHOW_CHILD"
                        )
                      );
                    } else {
                      commitValue(selectedList().filter((x) => x !== k()));
                    }
                  }}
                >
                  {getLabel(k())}
                </Tag>
              )}
            </For>
            <Show when={visibleTags().omitted > 0}>
              <Tag bordered={false}>+ {visibleTags().omitted} ...</Tag>
            </Show>
          </Show>

          <Show when={!isMulti() && selectedList().length > 0 && !(props.showSearch && open())}>
            <span class={`${prefix()}-selection-item`}>{getLabel(selectedList()[0])}</span>
          </Show>

          <Show when={props.showSearch}>
            <input
              id={formItem.id()}
              type="text"
              class={`${prefix()}-search-input`}
              value={search()}
              disabled={formItem.disabled()}
              placeholder={
                selectedList().length === 0
                  ? typeof props.placeholder === "string"
                    ? props.placeholder
                    : locale().placeholder
                  : ""
              }
              onInput={(e) => {
                setSearch(e.currentTarget.value);
                props.onSearch?.(e.currentTarget.value);
                if (!open()) setOpen(true);
              }}
              onClick={(e) => {
                if (open()) e.stopPropagation();
              }}
            />
          </Show>

          <Show when={selectedList().length === 0 && !props.showSearch}>
            <span class={`${prefix()}-selection-placeholder`}>
              {props.placeholder ?? locale().placeholder}
            </span>
          </Show>
        </div>

        <span class={`${prefix()}-suffix`}>
          <span class={`${prefix()}-suffix-icon`}>
            <span
              class={cx(
                `${prefix()}-arrow`,
                open() && !props.suffixIcon && `${prefix()}-arrow-open`
              )}
            >
              {props.suffixIcon ?? <ChevronDownIcon size={13} />}
            </span>
            <Show when={canClear()}>
              <button
                type="button"
                class={`${prefix()}-clear`}
                aria-label="Clear"
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  commitValue(isMulti() ? [] : undefined);
                  setSearch("");
                }}
              >
                <CloseCircleFilled size={13} />
              </button>
            </Show>
          </span>
        </span>
      </div>
    </Popup>
  );
}

export const TreeSelectExport = Object.assign(TreeSelect, {
  SHOW_ALL: "SHOW_ALL" as const,
  SHOW_PARENT: "SHOW_PARENT" as const,
  SHOW_CHILD: "SHOW_CHILD" as const,
});

export { TreeSelectExport as default };
