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
  collectLeafPaths,
  expandPathsToLeaves,
  findOptionsByPath,
  getField,
  pathKey,
} from "./helpers";
import type { CascaderFieldNames, CascaderOption, CascaderValue } from "./types";

export interface CascaderPanelProps {
  options: CascaderOption[];
  fieldNames?: CascaderFieldNames;
  value?: CascaderValue | CascaderValue[];
  activePath?: CascaderValue;
  onActivePathChange?: (path: CascaderValue) => void;
  multiple?: boolean;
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

  const [innerVal, setInnerVal] = useControlledState<CascaderValue | CascaderValue[]>({
    value: () => props.value,
    defaultValue: untrack(() => []),
  });

  const [activePath, setActivePath] = useControlledState<CascaderValue>({
    value: () => props.activePath,
    defaultValue: untrack(() => {
      const v = props.value;
      if (!props.multiple && isArray(v) && v.length > 0 && !isArray(v[0])) {
        return v as CascaderValue;
      }
      return [];
    }),
    onChange: (next) => props.onActivePathChange?.(next),
  });

  // Sync activePath when controlled value resets/clears (only when activePath is uncontrolled)
  createEffect(
    () =>
      props.multiple || props.activePath !== undefined ? null : JSON.stringify(innerVal() ?? []),
    (sig) => {
      if (sig === null) return;
      const parsed = JSON.parse(sig) as CascaderValue;
      if (parsed.length === 0) setActivePath([]);
      else if (!isArray(parsed[0])) setActivePath(parsed);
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
    const v = innerVal();
    if (!props.multiple || !isArray(v)) return new Set<string>();
    const leaves = expandPathsToLeaves(props.options, v as CascaderValue[], vk(), ck());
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

  const emitPanelSelection = (path: CascaderValue, opts: CascaderOption[], isLeaf: boolean) => {
    if (props.onSelectPath) {
      props.onSelectPath(path, opts, isLeaf);
      return;
    }
    if (props.multiple) {
      const curRaw = (isArray(innerVal()) ? innerVal() : []) as CascaderValue[];
      const curLeaves = expandPathsToLeaves(props.options, curRaw, vk(), ck());
      const targetOpt = opts[opts.length - 1];
      const leafPaths = targetOpt ? collectLeafPaths(targetOpt, path, vk(), ck()) : [path];
      const curMap = new Map(curLeaves.map((p) => [pathKey(p), p]));
      const allSelected = leafPaths.every((lp) => curMap.has(pathKey(lp)));
      if (allSelected) {
        for (const lp of leafPaths) curMap.delete(pathKey(lp));
      } else {
        for (const lp of leafPaths) curMap.set(pathKey(lp), lp);
      }
      const next = Array.from(curMap.values());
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
    const isLeaf = opt.isLeaf !== undefined ? opt.isLeaf : !hasKids && !props.loadData;

    setActivePath(nextPath);

    if (!hasKids && opt.isLeaf === false && props.loadData && !opt.loading) {
      props.loadData(opts);
    }

    if (fromHover) return;
    if (props.multiple) {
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
  const cascPrefix = () => config().getPrefixCls("cascader");
  const treePrefix = () => config().getPrefixCls("tree");
  const isRTL = () => config().direction === "rtl";

  return (
    <NoFormStyle override status>
      <Show
        when={props.options.length > 0}
        fallback={
          <div class={cx(`${cascPrefix()}-menus`, `${cascPrefix()}-menu-empty`)}>
            <div class={`${cascPrefix()}-menu`}>
              {props.notFoundContent ?? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />}
            </div>
          </div>
        }
      >
        <div class={cx(`${cascPrefix()}-menus`, isRTL() && `${cascPrefix()}-rtl`)}>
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
                                  <Loader size={12} class={`${treePrefix()}-loading-icon`} />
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
