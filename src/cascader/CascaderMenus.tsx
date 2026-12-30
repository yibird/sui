import { createEffect, createMemo, For, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cx, isArray } from "_utils/index";
import { ChevronLeft, ChevronRight, Loader } from "_icon";
import { useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { NoFormStyle } from "../form/context";
import { Checkbox } from "../checkbox";
import { Empty } from "../empty";
import {
  buildCascaderCheckStateMap,
  collapseByStrategy,
  collectLeafPaths,
  expandPathsToLeaves,
  findOptionsByPath,
  getField,
  pathKey,
} from "./helpers";
import type {
  CascaderCheckedStrategy,
  CascaderFieldNames,
  CascaderOption,
  CascaderValue,
} from "./types";

export interface CascaderPanelProps {
  prefixCls?: string;
  class?: string;
  style?: JSX.CSSProperties;
  options: CascaderOption[];
  fieldNames?: CascaderFieldNames;
  value?: CascaderValue | CascaderValue[];
  defaultValue?: CascaderValue | CascaderValue[];
  activePath?: CascaderValue;
  onActivePathChange?: (path: CascaderValue) => void;
  multiple?: boolean;
  showCheckedStrategy?: CascaderCheckedStrategy;
  expandTrigger?: "click" | "hover";
  changeOnSelect?: boolean;
  expandIcon?: JSX.Element;
  loadingIcon?: JSX.Element;
  notFoundContent?: JSX.Element;
  optionRender?: (option: CascaderOption) => JSX.Element;
  loadData?: (selectedOptions: CascaderOption[]) => void;
  onSelectPath?: (path: CascaderValue, opts: CascaderOption[], isLeaf: boolean) => void;
  onChange?: (value: unknown, selectedOptions?: CascaderOption[] | CascaderOption[][]) => void;
  columnCls?: string;
  columnSty?: JSX.CSSProperties;
  optionCls?: string;
  optionSty?: JSX.CSSProperties;
}

export function CascaderPanel(props: CascaderPanelProps) {
  const lk = () => props.fieldNames?.label ?? "label";
  const vk = () => props.fieldNames?.value ?? "value";
  const ck = () => props.fieldNames?.children ?? "children";
  const strategy = (): CascaderCheckedStrategy => props.showCheckedStrategy ?? "SHOW_PARENT";

  const [innerVal, setInnerVal] = useControlledState<CascaderValue | CascaderValue[]>({
    value: () => props.value,
    defaultValue: untrack(() => props.defaultValue ?? []),
  });

  const [activePath, setActivePath] = useControlledState<CascaderValue>({
    value: () => props.activePath,
    defaultValue: untrack(() => {
      const v = props.value ?? props.defaultValue;
      if (!props.multiple && isArray(v) && v.length > 0 && !isArray(v[0])) {
        return v as CascaderValue;
      }
      return [];
    }),
    onChange: (next) => props.onActivePathChange?.(next),
  });

  // Sync activePath when controlled value resets/clears (only when activePath is uncontrolled)
  createEffect(
    () => {
      if (props.multiple || props.activePath !== undefined) return null;
      const v = innerVal();
      if (!isArray(v) || v.length === 0) return { key: "", path: [] as CascaderValue };
      if (isArray(v[0])) return null;
      const path = v as CascaderValue;
      return { key: pathKey(path), path };
    },
    (entry) => {
      if (entry === null) return;
      setActivePath(entry.path);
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

  const exactSelectedKeysSet = createMemo(() => {
    const v = innerVal();
    if (!props.multiple || !props.changeOnSelect || !isArray(v)) return new Set<string>();
    return new Set((v as CascaderValue[]).map(pathKey));
  });

  const selectedKeysSet = createMemo(() => {
    const v = innerVal();
    if (!props.multiple || props.changeOnSelect || !isArray(v)) return new Set<string>();
    const leaves = expandPathsToLeaves(props.options, v as CascaderValue[], vk(), ck());
    return new Set(leaves.map(pathKey));
  });

  const checkStateMap = createMemo(() => {
    if (!props.multiple || props.changeOnSelect) return null;
    return buildCascaderCheckStateMap(props.options, selectedKeysSet(), vk(), ck());
  });

  const getCheckState = (
    _opt: CascaderOption,
    path: CascaderValue
  ): { checked: boolean; indeterminate: boolean } => {
    if (props.multiple && props.changeOnSelect) {
      return { checked: exactSelectedKeysSet().has(pathKey(path)), indeterminate: false };
    }
    const map = checkStateMap();
    if (!map) return { checked: false, indeterminate: false };
    return map.get(pathKey(path)) ?? { checked: false, indeterminate: false };
  };

  const emitPanelSelection = (path: CascaderValue, opts: CascaderOption[], isLeaf: boolean) => {
    if (props.onSelectPath) {
      props.onSelectPath(path, opts, isLeaf);
      return;
    }
    if (props.multiple) {
      const curRaw = (isArray(innerVal()) ? innerVal() : []) as CascaderValue[];
      const targetOpt = opts[opts.length - 1];
      if (targetOpt?.disableCheckbox) return;
      if (props.changeOnSelect) {
        const key = pathKey(path);
        const exists = curRaw.some((p) => pathKey(p) === key);
        const next = exists ? curRaw.filter((p) => pathKey(p) !== key) : [...curRaw, path];
        setInnerVal(next);
        props.onChange?.(
          next,
          next.map((p) => findOptionsByPath(props.options, p, vk(), ck()))
        );
        return;
      }
      const curLeaves = expandPathsToLeaves(props.options, curRaw, vk(), ck());
      const leafPaths = targetOpt ? collectLeafPaths(targetOpt, path, vk(), ck()) : [path];
      if (leafPaths.length === 0) return;
      const curMap = new Map(curLeaves.map((p) => [pathKey(p), p]));
      const allSelected = leafPaths.every((lp) => curMap.has(pathKey(lp)));
      if (allSelected) {
        for (const lp of leafPaths) curMap.delete(pathKey(lp));
      } else {
        for (const lp of leafPaths) curMap.set(pathKey(lp), lp);
      }
      const next = collapseByStrategy(
        props.options,
        Array.from(curMap.values()),
        vk(),
        ck(),
        strategy()
      );
      setInnerVal(next);
      props.onChange?.(
        next,
        next.map((p) => findOptionsByPath(props.options, p, vk(), ck()))
      );
    } else {
      setInnerVal(path);
      props.onChange?.(path, opts);
    }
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
    const hasKids = isArray(kids) && kids.length > 0;
    const isLeaf = opt.isLeaf !== undefined ? opt.isLeaf : !hasKids;

    setActivePath(nextPath);

    if (!hasKids && opt.isLeaf === false && props.loadData && !opt.loading) {
      props.loadData(opts);
    }

    if (fromHover) return;
    if (props.multiple) {
      if (!hasKids && opt.isLeaf === false && !props.changeOnSelect) {
        return;
      }
      if ((toggleSubtree || isLeaf) && !opt.disableCheckbox) {
        emitPanelSelection(nextPath, opts, isLeaf);
      }
      return;
    }
    if (isLeaf || props.changeOnSelect) {
      emitPanelSelection(nextPath, opts, isLeaf);
    }
  };

  const config = useConfig();
  const cascPrefix = () => config().getPrefixCls("cascader", props.prefixCls);
  const isRTL = () => config().direction === "rtl";

  return (
    <NoFormStyle override status>
      <Show
        when={props.options.length > 0}
        fallback={
          <div
            class={cx(`${cascPrefix()}-menus`, `${cascPrefix()}-menu-empty`, props.class)}
            style={props.style}
          >
            <div class={`${cascPrefix()}-menu`}>
              {props.notFoundContent ?? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />}
            </div>
          </div>
        }
      >
        <div
          class={cx(`${cascPrefix()}-menus`, isRTL() && `${cascPrefix()}-rtl`, props.class)}
          style={props.style}
        >
          <For each={columns()}>
            {(col, colIdx) => (
              <ul
                class={cx(`${cascPrefix()}-menu`, props.columnCls)}
                style={props.columnSty}
                role="menu"
              >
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
                      (isArray(kids()) && kids()!.length > 0) || opt().isLeaf === false;
                    const checkState = createMemo(() => getCheckState(opt(), path()));
                    const isSelected = () =>
                      props.multiple
                        ? checkState().checked
                        : !isArray(innerVal()?.[0]) &&
                          isArray(innerVal()) &&
                          (innerVal() as CascaderValue)[colIdx()] === val() &&
                          pathKey((innerVal() as CascaderValue).slice(0, colIdx() + 1)) ===
                            pathKey(path());

                    return (
                      <li
                        role="menuitem"
                        aria-disabled={opt().disabled ? "true" : undefined}
                        aria-selected={!props.multiple && isSelected() ? "true" : undefined}
                        aria-checked={
                          props.multiple
                            ? checkState().indeterminate
                              ? "mixed"
                              : checkState().checked
                                ? "true"
                                : "false"
                            : undefined
                        }
                        class={cx(
                          `${cascPrefix()}-menu-item`,
                          props.optionCls,
                          isActive() && `${cascPrefix()}-menu-item-active`,
                          isSelected() && `${cascPrefix()}-menu-item-selected`,
                          opt().disabled && `${cascPrefix()}-menu-item-disabled`
                        )}
                        style={props.optionSty}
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
                              checked={checkState().checked}
                              indeterminate={checkState().indeterminate}
                              disabled={Boolean(opt().disabled || opt().disableCheckbox)}
                              onChange={() => handleActivate(colIdx(), opt(), false, true)}
                            />
                          </span>
                        </Show>
                        <span class={`${cascPrefix()}-menu-item-content`}>
                          {props.optionRender
                            ? props.optionRender(opt())
                            : getField<JSX.Element>(opt(), lk())}
                        </span>
                        <Show when={showExpand()}>
                          <span class={`${cascPrefix()}-menu-item-expand-icon`}>
                            <Show
                              when={!opt().loading}
                              fallback={
                                props.loadingIcon ?? (
                                  <Loader size={12} class={`${cascPrefix()}-loading-icon`} />
                                )
                              }
                            >
                              {props.expandIcon ??
                                (isRTL() ? <ChevronLeft size={12} /> : <ChevronRight size={12} />)}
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
