import { createEffect, createMemo, createSignal, For, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  CloseCircleFilled,
  cx,
  LoaderIcon,
  resolveSemantic,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { NoFormStyle } from "../form/context";
import { useFormItemControl, type InputStatus } from "../form/useFormItem";
import { useLocale } from "_hooks/useLocale";
import { normalizeSize, type SizeType, type VariantType } from "../config-provider/context";
import { Popup, type PopupPlacement } from "../_internal/Popup";
import { Checkbox } from "../checkbox";
import { Tag } from "../tag";
import { Empty } from "../empty";
import "../select/style/index.less";
import "./style/index.less";

export type CascaderSlots = "root" | "popup" | "column" | "option";
export type CascaderValue = Array<string | number>;

export interface CascaderOption {
  value?: string | number;
  label?: JSX.Element;
  disabled?: boolean;
  disableCheckbox?: boolean;
  isLeaf?: boolean;
  loading?: boolean;
  children?: CascaderOption[];
  [key: string]: unknown;
}

export interface CascaderFieldNames {
  label?: string;
  value?: string;
  children?: string;
}

export type CascaderCheckedStrategy = "SHOW_PARENT" | "SHOW_CHILD";

export interface CascaderProps extends SemanticProps<CascaderSlots> {
  id?: string;
  options?: CascaderOption[];
  fieldNames?: CascaderFieldNames;
  value?: CascaderValue | CascaderValue[];
  defaultValue?: CascaderValue | CascaderValue[];
  multiple?: boolean;
  showCheckedStrategy?: CascaderCheckedStrategy;
  expandTrigger?: "click" | "hover";
  changeOnSelect?: boolean;
  showSearch?: boolean;
  allowClear?: boolean;
  placeholder?: JSX.Element;
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  maxTagCount?: number;
  placement?: PopupPlacement;
  suffixIcon?: JSX.Element;
  popupRender?: (menus: JSX.Element) => JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  displayRender?: (labels: JSX.Element[], selectedOptions?: CascaderOption[]) => JSX.Element;
  loadData?: (selectedOptions: CascaderOption[]) => void;
  onChange?: (value: unknown, selectedOptions?: CascaderOption[] | CascaderOption[][]) => void;
  onOpenChange?: (open: boolean) => void;
}

function getField<T>(opt: CascaderOption, key: string): T {
  return opt[key] as T;
}

function findOptionsByPath(
  root: CascaderOption[],
  path: CascaderValue,
  vk: string,
  ck: string
): CascaderOption[] {
  const out: CascaderOption[] = [];
  let level = root;
  for (const val of path) {
    const match = level.find((o) => getField(o, vk) === val);
    if (!match) break;
    out.push(match);
    level = getField<CascaderOption[] | undefined>(match, ck) ?? [];
  }
  return out;
}

function collectLeafPaths(
  opt: CascaderOption,
  basePath: CascaderValue,
  vk: string,
  ck: string
): CascaderValue[] {
  if (opt.disabled || opt.disableCheckbox) return [];
  const kids = getField<CascaderOption[] | undefined>(opt, ck);
  if (!Array.isArray(kids) || kids.length === 0) {
    return [basePath];
  }
  const leaves: CascaderValue[] = [];
  for (const child of kids) {
    if (child.disabled || child.disableCheckbox) continue;
    const childPath = [...basePath, getField<string | number>(child, vk)];
    leaves.push(...collectLeafPaths(child, childPath, vk, ck));
  }
  return leaves;
}

function expandPathsToLeaves(
  root: CascaderOption[],
  paths: CascaderValue[],
  vk: string,
  ck: string
): CascaderValue[] {
  const out = new Map<string, CascaderValue>();
  for (const path of paths) {
    const opts = findOptionsByPath(root, path, vk, ck);
    const target = opts[opts.length - 1];
    if (target && opts.length === path.length) {
      const leaves = collectLeafPaths(target, path, vk, ck);
      if (leaves.length > 0) {
        for (const lp of leaves) out.set(JSON.stringify(lp), lp);
        continue;
      }
    }
    out.set(JSON.stringify(path), path);
  }
  return Array.from(out.values());
}

function collapseByStrategy(
  root: CascaderOption[],
  leafPaths: CascaderValue[],
  vk: string,
  ck: string,
  strategy: CascaderCheckedStrategy
): CascaderValue[] {
  if (strategy !== "SHOW_PARENT") return leafPaths;
  const leafSet = new Set(leafPaths.map((p) => JSON.stringify(p)));
  const visit = (nodes: CascaderOption[], prefixPath: CascaderValue): CascaderValue[] => {
    const out: CascaderValue[] = [];
    for (const node of nodes) {
      if (node.disabled || node.disableCheckbox) continue;
      const val = getField<string | number>(node, vk);
      const path = [...prefixPath, val];
      const kids = getField<CascaderOption[] | undefined>(node, ck);
      if (!Array.isArray(kids) || kids.length === 0) {
        if (leafSet.has(JSON.stringify(path))) out.push(path);
        continue;
      }
      const allLeaves = collectLeafPaths(node, path, vk, ck);
      if (allLeaves.length > 0 && allLeaves.every((lp) => leafSet.has(JSON.stringify(lp)))) {
        out.push(path);
      } else {
        out.push(...visit(kids, path));
      }
    }
    return out;
  };
  return visit(root, []);
}

function CascaderPanel(props: {
  options: CascaderOption[];
  fieldNames?: CascaderFieldNames;
  value?: CascaderValue | CascaderValue[];
  multiple?: boolean;
  expandTrigger?: "click" | "hover";
  changeOnSelect?: boolean;
  loadData?: (selectedOptions: CascaderOption[]) => void;
  onSelectPath: (path: CascaderValue, opts: CascaderOption[], isLeaf: boolean) => void;
  columnCls?: string;
  optionCls?: string;
}) {
  const lk = () => props.fieldNames?.label ?? "label";
  const vk = () => props.fieldNames?.value ?? "value";
  const ck = () => props.fieldNames?.children ?? "children";

  const pathKey = (p: CascaderValue) => JSON.stringify(p);

  const [activePath, setActivePath] = createSignal<CascaderValue>(
    untrack(() => {
      if (
        !props.multiple &&
        Array.isArray(props.value) &&
        props.value.length > 0 &&
        !Array.isArray(props.value[0])
      ) {
        return props.value as CascaderValue;
      }
      return [];
    })
  );

  // Sync activePath when controlled value resets/clears
  createEffect(
    () => (props.multiple ? null : JSON.stringify(props.value ?? [])),
    (sig) => {
      if (sig === null) return;
      const parsed = JSON.parse(sig) as CascaderValue;
      if (parsed.length === 0) setActivePath([]);
      else if (!Array.isArray(parsed[0])) setActivePath(parsed);
    }
  );

  const columns = createMemo<CascaderOption[][]>(() => {
    const cols: CascaderOption[][] = [props.options];
    let cur = props.options;
    for (const seg of activePath()) {
      const found = cur.find((o) => getField(o, vk()) === seg);
      const kids = found ? getField<CascaderOption[] | undefined>(found, ck()) : undefined;
      if (kids && kids.length > 0) {
        cols.push(kids);
        cur = kids;
      } else {
        break;
      }
    }
    return cols;
  });

  const selectedKeysSet = createMemo(() => {
    if (!props.multiple || !Array.isArray(props.value)) return new Set<string>();
    const leaves = expandPathsToLeaves(props.options, props.value as CascaderValue[], vk(), ck());
    return new Set(leaves.map(pathKey));
  });

  const getCheckState = (
    opt: CascaderOption,
    path: CascaderValue
  ): { checked: boolean; indeterminate: boolean } => {
    if (!props.multiple) return { checked: false, indeterminate: false };
    const leaves = collectLeafPaths(opt, path, vk(), ck());
    const sel = selectedKeysSet();
    if (leaves.length === 0) {
      return { checked: sel.has(pathKey(path)), indeterminate: false };
    }
    let count = 0;
    for (const lp of leaves) {
      if (sel.has(pathKey(lp))) count++;
    }
    return { checked: count === leaves.length, indeterminate: count > 0 && count < leaves.length };
  };

  const handleActivate = (
    colIdx: number,
    opt: CascaderOption,
    fromHover: boolean,
    toggleSubtree = false
  ) => {
    if (opt.disabled) return;
    if (toggleSubtree && opt.disableCheckbox) return;
    const val = getField<string | number>(opt, vk());
    const nextPath = [...activePath().slice(0, colIdx), val];
    const opts = findOptionsByPath(props.options, nextPath, vk(), ck());
    const kids = getField<CascaderOption[] | undefined>(opt, ck());
    const hasKids = Array.isArray(kids) && kids.length > 0;
    const isLeaf = opt.isLeaf !== undefined ? opt.isLeaf : !hasKids && !props.loadData;

    setActivePath(nextPath);

    if (!hasKids && opt.isLeaf === false && props.loadData && !opt.loading) {
      props.loadData(opts);
    }

    if (fromHover) return;
    if (props.multiple) {
      if ((toggleSubtree || isLeaf) && !opt.disableCheckbox) {
        props.onSelectPath(nextPath, opts, isLeaf);
      }
      return;
    }
    if (isLeaf || props.changeOnSelect) {
      props.onSelectPath(nextPath, opts, isLeaf);
    }
  };

  const config = useConfig();
  const cascPrefix = () => config().getPrefixCls("cascader");
  const treePrefix = () => config().getPrefixCls("tree");
  return (
    <NoFormStyle override status>
      <Show
        when={props.options.length > 0}
        fallback={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />}
      >
        <div class={`${cascPrefix()}-menus`}>
          <For each={columns()}>
            {(col, colIdx) => (
              <ul class={cx(`${cascPrefix()}-menu`, props.columnCls)} role="menu">
                <For
                  each={col}
                  keyed={(opt) => `${typeof getField(opt, vk())}:${String(getField(opt, vk()))}`}
                >
                  {(opt) => {
                    const val = () => getField<string | number>(opt(), vk());
                    const path = () => [...activePath().slice(0, colIdx()), val()];
                    const isActive = () => activePath()[colIdx()] === val();
                    const kids = () => getField<CascaderOption[] | undefined>(opt(), ck());
                    const showExpand = () =>
                      (Array.isArray(kids()) && kids()!.length > 0) || opt().isLeaf === false;

                    return (
                      <li
                        role="menuitem"
                        aria-disabled={opt().disabled ? "true" : undefined}
                        class={cx(
                          `${cascPrefix()}-menu-item`,
                          props.optionCls,
                          isActive() && `${cascPrefix()}-menu-item-active`,
                          opt().disabled && `${cascPrefix()}-menu-item-disabled`
                        )}
                        onMouseEnter={() => {
                          if (props.expandTrigger === "hover") {
                            if (showExpand()) {
                              handleActivate(colIdx(), opt(), true);
                            } else {
                              setActivePath(activePath().slice(0, colIdx()));
                            }
                          }
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleActivate(colIdx(), opt(), false);
                        }}
                      >
                        <Show when={props.multiple}>
                          <span onClick={(e) => e.stopPropagation()}>
                            <Checkbox
                              checked={getCheckState(opt(), path()).checked}
                              indeterminate={getCheckState(opt(), path()).indeterminate}
                              disabled={Boolean(opt().disabled || opt().disableCheckbox)}
                              onChange={() => handleActivate(colIdx(), opt(), false, true)}
                            />
                          </span>
                        </Show>
                        <span class={`${cascPrefix()}-menu-item-content`}>
                          {getField<JSX.Element>(opt(), lk())}
                        </span>
                        <Show when={showExpand()}>
                          <span class={`${cascPrefix()}-menu-item-expand-icon`}>
                            <Show
                              when={!opt().loading}
                              fallback={
                                <LoaderIcon size={12} class={`${treePrefix()}-loading-icon`} />
                              }
                            >
                              <ChevronRightIcon size={12} />
                            </Show>
                          </span>
                        </Show>
                      </li>
                    );
                  }}
                </For>
              </ul>
            )}
          </For>
        </div>
      </Show>
    </NoFormStyle>
  );
}

function CascaderBase(props: CascaderProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("cascader");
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
  const strategy = (): CascaderCheckedStrategy => props.showCheckedStrategy ?? "SHOW_CHILD";

  const lk = () => props.fieldNames?.label ?? "label";
  const vk = () => props.fieldNames?.value ?? "value";
  const ck = () => props.fieldNames?.children ?? "children";

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
    onChange: (next) => props.onOpenChange?.(next),
  });

  const [value, setValue] = useControlledState<CascaderValue | CascaderValue[]>({
    value: () => formItem.getValue<CascaderValue | CascaderValue[]>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => props.defaultValue ?? []),
  });

  const [search, setSearch] = createSignal("");

  const walkSearch = (
    list: CascaderOption[],
    path: CascaderValue,
    opts: CascaderOption[],
    results: Array<{ path: CascaderValue; opts: CascaderOption[]; text: string }>
  ) => {
    for (const o of list) {
      if (o.disabled) continue;
      const nextPath = [...path, getField<string | number>(o, vk())];
      const nextOpts = [...opts, o];
      const kids = getField<CascaderOption[] | undefined>(o, ck());
      if (kids && kids.length > 0 && !props.changeOnSelect) {
        walkSearch(kids, nextPath, nextOpts, results);
      } else {
        const text = nextOpts.map((x) => String(getField(x, lk()) ?? "")).join(" / ");
        const q = search().trim().toLowerCase();
        if (text.toLowerCase().includes(q)) {
          results.push({ path: nextPath, opts: nextOpts, text });
        }
        if (kids && kids.length > 0) walkSearch(kids, nextPath, nextOpts, results);
      }
    }
  };

  const searchPaths = createMemo(() => {
    const q = search().trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ path: CascaderValue; opts: CascaderOption[]; text: string }> = [];
    walkSearch(props.options ?? [], [], [], results);
    return results;
  });

  const displayText = (path: CascaderValue): JSX.Element => {
    const opts = findOptionsByPath(props.options ?? [], path, vk(), ck());
    const labels = opts.map((o) => getField<JSX.Element>(o, lk()));
    if (props.displayRender) return props.displayRender(labels, opts);
    return labels.map((l) => String(l ?? "")).join(" / ");
  };

  const handleSelectPath = (path: CascaderValue, opts: CascaderOption[], isLeaf: boolean) => {
    if (props.multiple) {
      const root = props.options ?? [];
      const curRaw = (Array.isArray(value()) ? value() : []) as CascaderValue[];
      const curLeaves = expandPathsToLeaves(root, curRaw, vk(), ck());
      const targetOpt = opts[opts.length - 1];
      if (targetOpt?.disableCheckbox) return;
      const leafPaths = targetOpt ? collectLeafPaths(targetOpt, path, vk(), ck()) : [path];
      if (leafPaths.length === 0) return;
      const curMap = new Map(curLeaves.map((p) => [JSON.stringify(p), p]));
      const allSelected = leafPaths.every((lp) => curMap.has(JSON.stringify(lp)));
      if (allSelected) {
        for (const lp of leafPaths) curMap.delete(JSON.stringify(lp));
      } else {
        for (const lp of leafPaths) curMap.set(JSON.stringify(lp), lp);
      }
      const next = collapseByStrategy(root, Array.from(curMap.values()), vk(), ck(), strategy());
      setValue(next);
      formItem.emitChange(next);
      props.onChange?.(
        next,
        next.map((p) => findOptionsByPath(root, p, vk(), ck()))
      );
    } else {
      setValue(path);
      formItem.emitChange(path);
      props.onChange?.(path, opts);
      if (isLeaf) {
        setSearch("");
        setOpen(false);
      }
    }
  };

  const hasValue = () => (Array.isArray(value()) ? value().length > 0 : false);
  const canClear = () => Boolean(props.allowClear && hasValue() && !formItem.disabled());
  const multiValues = () =>
    props.multiple && Array.isArray(value()) ? (value() as CascaderValue[]) : [];

  const renderOverlay = () => {
    const content = (
      <NoFormStyle override status>
        <Show
          when={!search().trim()}
          fallback={
            <div class={`${prefix()}-search-list`}>
              <Show
                when={searchPaths().length > 0}
                fallback={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />}
              >
                <For each={searchPaths()} keyed={(entry) => JSON.stringify(entry.path)}>
                  {(entry) => (
                    <div
                      class={`${prefix()}-menu-item`}
                      onClick={() => handleSelectPath(entry().path, entry().opts, true)}
                    >
                      {entry().text}
                    </div>
                  )}
                </For>
              </Show>
            </div>
          }
        >
          <CascaderPanel
            options={props.options ?? []}
            fieldNames={props.fieldNames}
            value={value()}
            multiple={props.multiple}
            expandTrigger={props.expandTrigger}
            changeOnSelect={props.changeOnSelect}
            loadData={props.loadData}
            onSelectPath={handleSelectPath}
            columnCls={semantic.cls("column")}
            optionCls={semantic.cls("option")}
          />
        </Show>
      </NoFormStyle>
    );
    return props.popupRender ? props.popupRender(content) : content;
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
          props.multiple && `${prefix()}-multiple`,
          canClear() && `${prefix()}-has-clear`,
          open() && `${prefix()}-open`,
          formItem.status() && `${prefix()}-status-${formItem.status()}`,
          formItem.disabled() && `${prefix()}-disabled`
        )}
        style={semantic.sty("root")}
      >
        <div class={`${prefix()}-selector`}>
          <Show when={props.multiple}>
            <For
              each={
                props.maxTagCount !== undefined
                  ? multiValues().slice(0, props.maxTagCount)
                  : multiValues()
              }
              keyed={(path) => JSON.stringify(path)}
            >
              {(path) => (
                <Tag
                  closable={!formItem.disabled()}
                  bordered={false}
                  onClose={(e) => {
                    e.preventDefault();
                    const root = props.options ?? [];
                    const curLeaves = expandPathsToLeaves(root, multiValues(), vk(), ck());
                    const targetLeaves = expandPathsToLeaves(root, [path()], vk(), ck());
                    const removeSet = new Set(targetLeaves.map((p) => JSON.stringify(p)));
                    const remaining = curLeaves.filter((p) => !removeSet.has(JSON.stringify(p)));
                    const next = collapseByStrategy(root, remaining, vk(), ck(), strategy());
                    setValue(next);
                    formItem.emitChange(next);
                    props.onChange?.(
                      next,
                      next.map((p) => findOptionsByPath(root, p, vk(), ck()))
                    );
                  }}
                >
                  {displayText(path())}
                </Tag>
              )}
            </For>
            <Show
              when={props.maxTagCount !== undefined && multiValues().length > props.maxTagCount}
            >
              <Tag bordered={false}>+ {multiValues().length - props.maxTagCount!} ...</Tag>
            </Show>
          </Show>

          <Show when={!props.multiple && hasValue() && !(props.showSearch && open())}>
            <span class={`${prefix()}-selection-item`}>
              {displayText(value() as CascaderValue)}
            </span>
          </Show>

          <Show when={props.showSearch}>
            <input
              id={formItem.id()}
              type="text"
              class={`${prefix()}-search-input`}
              value={search()}
              disabled={formItem.disabled()}
              placeholder={
                !hasValue()
                  ? typeof props.placeholder === "string"
                    ? props.placeholder
                    : locale().placeholder
                  : ""
              }
              onInput={(e) => {
                setSearch(e.currentTarget.value);
                if (!open()) setOpen(true);
              }}
              onClick={(e) => {
                if (open()) e.stopPropagation();
              }}
            />
          </Show>

          <Show when={!hasValue() && !props.showSearch}>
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
                  setValue([]);
                  formItem.emitChange([]);
                  props.onChange?.([], []);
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

export const Cascader = Object.assign(CascaderBase, {
  Panel: CascaderPanel,
  SHOW_PARENT: "SHOW_PARENT" as const,
  SHOW_CHILD: "SHOW_CHILD" as const,
});
export { CascaderPanel };
export default Cascader;
