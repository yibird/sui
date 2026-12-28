import type { CascaderCheckedStrategy, CascaderOption, CascaderValue } from "./types";

export const pathKey = (p: CascaderValue) => JSON.stringify(p);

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
  const leafSet = new Set(leafPaths.map(pathKey));
  const visit = (nodes: CascaderOption[], prefixPath: CascaderValue): CascaderValue[] => {
    const out: CascaderValue[] = [];
    for (const node of nodes) {
      if (node.disabled || node.disableCheckbox) continue;
      const val = getField<string | number>(node, vk);
      const path = [...prefixPath, val];
      const kids = getField<CascaderOption[] | undefined>(node, ck);
      if (!Array.isArray(kids) || kids.length === 0) {
        if (leafSet.has(pathKey(path))) out.push(path);
        continue;
      }
      const allLeaves = collectLeafPaths(node, path, vk, ck);
      if (allLeaves.length > 0 && allLeaves.every((lp) => leafSet.has(pathKey(lp)))) {
        out.push(path);
      } else {
        out.push(...visit(kids, path));
      }
    }
    return out;
  };
  return visit(root, []);
}

export interface CascaderSearchEntry {
  path: CascaderValue;
  opts: CascaderOption[];
  text: string;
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
  }
) {
  const ql = ctx.query.toLowerCase();
  for (const o of list) {
    if (o.disabled) continue;
    const nextPath = [...path, getField<string | number>(o, ctx.vk)];
    const nextOpts = [...opts, o];
    const kids = getField<CascaderOption[] | undefined>(o, ctx.ck);
    if (kids && kids.length > 0 && !ctx.changeOnSelect) {
      walkCascaderSearch(kids, nextPath, nextOpts, results, ctx);
    } else {
      const text = nextOpts.map((x) => String(getField(x, ctx.lk) ?? "")).join(" / ");
      const match = ctx.filter ? ctx.filter(ctx.query, nextOpts) : text.toLowerCase().includes(ql);
      if (match) {
        results.push({ path: nextPath, opts: nextOpts, text });
      }
      if (kids && kids.length > 0) {
        walkCascaderSearch(kids, nextPath, nextOpts, results, ctx);
      }
    }
  }
}
