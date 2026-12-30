import type { CascaderCheckedStrategy, CascaderOption, CascaderValue } from "./types";

export const pathKey = (p: CascaderValue): string => {
  const len = p.length;
  if (len === 0) return "";
  if (len === 1) {
    const v = p[0];
    return typeof v === "number" ? `n:${v}` : `s:${String(v)}`;
  }
  let out = "";
  for (let i = 0; i < len; i++) {
    const v = p[i];
    const seg = typeof v === "number" ? `n:${v}` : `s:${String(v)}`;
    out = i === 0 ? seg : `${out}\u0000${seg}`;
  }
  return out;
};

export function cascaderPathsEqual(a: CascaderValue, b: CascaderValue): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export function getField<T>(opt: CascaderOption, key: string): T {
  return opt[key] as T;
}

export function findOptionsByPath(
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

export function collectLeafPaths(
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

export function expandPathsToLeaves(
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
        for (const lp of leaves) out.set(pathKey(lp), lp);
        continue;
      }
    }
    out.set(pathKey(path), path);
  }
  return Array.from(out.values());
}

export function collapseByStrategy(
  root: CascaderOption[],
  leafPaths: CascaderValue[],
  vk: string,
  ck: string,
  strategy: CascaderCheckedStrategy
): CascaderValue[] {
  if (strategy !== "SHOW_PARENT") return leafPaths;
  const leafSet = new Set<string>();
  for (let i = 0; i < leafPaths.length; i++) {
    leafSet.add(pathKey(leafPaths[i]));
  }
  // Single bottom-up O(N) pass returning whether all enabled leaves in subtree are selected
  const visit = (
    nodes: CascaderOption[],
    prefixPath: CascaderValue,
    out: CascaderValue[]
  ): { hasEnabled: boolean; allSelected: boolean } => {
    let anyEnabled = false;
    let allSelected = true;
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      if (node.disabled || node.disableCheckbox) continue;
      const val = getField<string | number>(node, vk);
      const path = [...prefixPath, val];
      const kids = getField<CascaderOption[] | undefined>(node, ck);
      if (!Array.isArray(kids) || kids.length === 0) {
        anyEnabled = true;
        if (leafSet.has(pathKey(path))) {
          out.push(path);
        } else {
          allSelected = false;
        }
        continue;
      }
      const subOut: CascaderValue[] = [];
      const sub = visit(kids, path, subOut);
      if (sub.hasEnabled) {
        anyEnabled = true;
        if (sub.allSelected) {
          out.push(path);
        } else {
          allSelected = false;
          for (let j = 0; j < subOut.length; j++) out.push(subOut[j]);
        }
      }
    }
    return { hasEnabled: anyEnabled, allSelected: anyEnabled && allSelected };
  };
  const result: CascaderValue[] = [];
  visit(root, [], result);
  return result;
}

export interface CascaderCheckState {
  checked: boolean;
  indeterminate: boolean;
}

/**
 * Single O(N) bottom-up pass computing checked/indeterminate state for every option path.
 */
export function buildCascaderCheckStateMap(
  root: CascaderOption[],
  selectedLeafSet: ReadonlySet<string>,
  vk: string,
  ck: string
): Map<string, CascaderCheckState> {
  const map = new Map<string, CascaderCheckState>();
  const visit = (
    node: CascaderOption,
    path: CascaderValue
  ): { total: number; selected: number } => {
    const key = pathKey(path);
    const kids = getField<CascaderOption[] | undefined>(node, ck);
    if (!Array.isArray(kids) || kids.length === 0) {
      const checked = selectedLeafSet.has(key);
      map.set(key, { checked, indeterminate: false });
      return node.disabled || node.disableCheckbox
        ? { total: 0, selected: 0 }
        : { total: 1, selected: checked ? 1 : 0 };
    }
    let total = 0;
    let selected = 0;
    for (let i = 0; i < kids.length; i++) {
      const child = kids[i];
      if (child.disabled || child.disableCheckbox) continue;
      const childPath = [...path, getField<string | number>(child, vk)];
      const res = visit(child, childPath);
      total += res.total;
      selected += res.selected;
    }
    if (total === 0) {
      const checked = selectedLeafSet.has(key);
      map.set(key, { checked, indeterminate: false });
    } else {
      map.set(key, {
        checked: selected === total,
        indeterminate: selected > 0 && selected < total,
      });
    }
    return { total, selected };
  };
  for (let i = 0; i < root.length; i++) {
    const opt = root[i];
    visit(opt, [getField<string | number>(opt, vk)]);
  }
  return map;
}

export interface CascaderSearchEntry {
  path: CascaderValue;
  opts: CascaderOption[];
  text: string;
  disabled?: boolean;
}

export function walkCascaderSearch(
  list: CascaderOption[],
  path: CascaderValue,
  opts: CascaderOption[],
  results: CascaderSearchEntry[],
  ctx: {
    query: string;
    lk: string;
    vk: string;
    ck: string;
    changeOnSelect?: boolean;
    filter?: (inputValue: string, path: CascaderOption[]) => boolean;
  },
  parentDisabled = false
) {
  const ql = ctx.query.toLowerCase();
  for (const o of list) {
    const isDisabled = parentDisabled || Boolean(o.disabled);
    const nextPath = [...path, getField<string | number>(o, ctx.vk)];
    const nextOpts = [...opts, o];
    const kids = getField<CascaderOption[] | undefined>(o, ctx.ck);
    if (kids && kids.length > 0 && !ctx.changeOnSelect) {
      walkCascaderSearch(kids, nextPath, nextOpts, results, ctx, isDisabled);
    } else {
      const text = nextOpts.map((x) => String(getField(x, ctx.lk) ?? "")).join(" / ");
      const match = ctx.filter ? ctx.filter(ctx.query, nextOpts) : text.toLowerCase().includes(ql);
      if (match) {
        results.push({ path: nextPath, opts: nextOpts, text, disabled: isDisabled });
      }
      if (kids && kids.length > 0) {
        walkCascaderSearch(kids, nextPath, nextOpts, results, ctx, isDisabled);
      }
    }
  }
}
