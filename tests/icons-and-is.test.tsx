import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { render } from "@solidjs/web";
import * as Icons from "_icon";
import { CloseIcon } from "_icon/CloseIcon";
import { CheckCircleFilled } from "_icon/CheckCircleFilled";
import * as Utils from "_utils/index";
import {
  isArray,
  isBool,
  isDate,
  isElement,
  isEmpty,
  isEmptyObject,
  isError,
  isFiniteNumber,
  isFunc,
  isHTMLElement,
  isMap,
  isNode,
  isNull,
  isNullish,
  isNumber,
  isObject,
  isPlainObject,
  isPromise,
  isPromiseLike,
  isRegExp,
  isSet,
  isString,
  isUndefined,
  isValidDate,
} from "_utils/is";

const cleanups: Array<() => void> = [];

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  const cleanup = () => {
    dispose();
    container.remove();
  };
  cleanups.push(cleanup);
  return container;
}

afterEach(() => {
  while (cleanups.length > 0) cleanups.pop()?.();
});

describe("src/_icon single-file icon directory", () => {
  it("removes legacy src/_utils/icons.tsx and stores one icon per file in src/_icon/", () => {
    const root = path.resolve(import.meta.dirname, "..");
    expect(fs.existsSync(path.join(root, "src/_utils/icons.tsx"))).toBe(false);
    expect(fs.existsSync(path.join(root, "src/_icon/index.ts"))).toBe(true);
    expect(fs.existsSync(path.join(root, "src/_icon/types.ts"))).toBe(true);

    const iconEntries = Object.entries(Icons).filter(([, v]) => typeof v === "function");
    expect(iconEntries.length).toBe(67);
    for (const [name] of iconEntries) {
      expect(fs.existsSync(path.join(root, "src/_icon", `${name}.tsx`))).toBe(true);
    }
  });

  it("renders all 67 icons from _icon barrel and supports single-file imports", () => {
    const iconFns = Object.values(Icons).filter((v) => typeof v === "function");

    const container = mount(() => (
      <div>
        {iconFns.map((Comp) => (
          <Comp size={16} />
        ))}
        <CloseIcon size={14} class="single-close" />
        <CheckCircleFilled size={18} class="single-check" />
      </div>
    ));

    expect(container.querySelectorAll("svg").length).toBe(iconFns.length + 2);
    expect(container.querySelector("svg.single-close")).toBeTruthy();
    expect(container.querySelector("svg.single-check")).toBeTruthy();
  });
});

describe("src/_utils/is integration", () => {
  it("re-exports is.ts predicates from _utils/index", () => {
    expect(Utils.isString).toBe(isString);
    expect(Utils.isNumber).toBe(isNumber);
    expect(Utils.isFiniteNumber).toBe(isFiniteNumber);
    expect(Utils.isBool).toBe(isBool);
    expect(Utils.isNull).toBe(isNull);
    expect(Utils.isUndefined).toBe(isUndefined);
    expect(Utils.isNullish).toBe(isNullish);
    expect(Utils.isObject).toBe(isObject);
    expect(Utils.isPlainObject).toBe(isPlainObject);
    expect(Utils.isArray).toBe(isArray);
    expect(Utils.isFunc).toBe(isFunc);
    expect(Utils.isPromiseLike).toBe(isPromiseLike);
    expect(Utils.isValidDate).toBe(isValidDate);
    expect(Utils.isNode).toBe(isNode);
    expect(Utils.isElement).toBe(isElement);
    expect(Utils.isHTMLElement).toBe(isHTMLElement);
  });

  it("validates core type guards accurately", () => {
    expect(isNull(null)).toBe(true);
    expect(isNull(undefined)).toBe(false);
    expect(isUndefined(undefined)).toBe(true);
    expect(isNullish(null)).toBe(true);
    expect(isNullish(undefined)).toBe(true);
    expect(isNullish(0)).toBe(false);
    expect(isEmpty("")).toBe(true);
    expect(isEmpty([])).toBe(true);
    expect(isEmpty({})).toBe(true);
    expect(isEmpty(new Map())).toBe(true);
    expect(isEmpty(new Set())).toBe(true);
    expect(isEmpty({ a: 1 })).toBe(false);
    expect(isEmptyObject({})).toBe(true);
    expect(isEmptyObject({ a: 1 })).toBe(false);
    expect(isPlainObject({})).toBe(true);
    expect(isPlainObject(Object.create(null))).toBe(true);
    expect(isPlainObject([])).toBe(false);
    expect(isPlainObject(new Date())).toBe(false);
    expect(isString("x")).toBe(true);
    expect(isNumber(42)).toBe(true);
    expect(isFiniteNumber(Infinity)).toBe(false);
    expect(isFiniteNumber(42)).toBe(true);
    expect(isBool(false)).toBe(true);
    expect(isArray([1, 2])).toBe(true);
    expect(isFunc(() => {})).toBe(true);
    expect(isPromise(Promise.resolve())).toBe(true);
    expect(isPromiseLike({ then: () => {} })).toBe(true);
    expect(isDate(new Date())).toBe(true);
    expect(isValidDate(new Date("invalid"))).toBe(false);
    expect(isValidDate(new Date("2026-01-01"))).toBe(true);
    expect(isRegExp(/abc/)).toBe(true);
    expect(isError(new Error("boom"))).toBe(true);
    expect(isMap(new Map())).toBe(true);
    expect(isSet(new Set())).toBe(true);

    const div = document.createElement("div");
    expect(isNode(div)).toBe(true);
    expect(isElement(div)).toBe(true);
    expect(isHTMLElement(div)).toBe(true);
  });
});
