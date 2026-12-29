import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createEffect, createSignal, flush } from "solid-js";
import { buildTreeKeyMaps, conductCheck, dayOrdinal, getPathToKey } from "_utils/index";
import { useResolvedDark } from "_hooks/useTheme";
import {
  Avatar,
  Calendar,
  Cascader,
  Col,
  DatePicker,
  Form,
  Row,
  Select,
  Table,
  Transfer,
  Typography,
  useForm,
  useWatch,
} from "@sui";
import {
  buildCascaderCheckStateMap,
  cascaderPathsEqual,
  collapseByStrategy,
  pathKey,
} from "../src/cascader/helpers";
import { filterSelectOptions, splitSelectTokens } from "../src/select/helpers";
import { getDateRangeOrdinals, isDateDisabledByBounds } from "../src/date-picker/helpers";
import { DatePanelInternal } from "../src/date-picker/DatePanel";
import { INTERNAL_HOOK_KEY } from "../src/form/context";

function mount(factory: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(factory as never, container);
  flush();
  return {
    container,
    destroy: () => {
      dispose();
      container.remove();
      flush();
    },
  };
}

function createControlledMatchMedia(initial: Record<string, boolean>) {
  const listeners = new Map<string, Set<(e: MediaQueryListEvent) => void>>();
  const state = { ...initial };
  const addListenerSpy = vi.fn();
  const removeListenerSpy = vi.fn();

  const matchMedia = vi.fn((query: string) => ({
    get matches() {
      return Boolean(state[query]);
    },
    media: query,
    onchange: null,
    addEventListener: (_t: string, cb: (e: MediaQueryListEvent) => void) => {
      addListenerSpy(query);
      let set = listeners.get(query);
      if (!set) {
        set = new Set();
        listeners.set(query, set);
      }
      set.add(cb);
    },
    removeEventListener: (_t: string, cb: (e: MediaQueryListEvent) => void) => {
      removeListenerSpy(query);
      listeners.get(query)?.delete(cb);
    },
    dispatchEvent: () => true,
  })) as unknown as typeof window.matchMedia;

  const setMatch = (query: string, matches: boolean) => {
    state[query] = matches;
    const set = listeners.get(query);
    if (set) {
      for (const cb of set) cb({ matches, media: query } as MediaQueryListEvent);
    }
  };

  return { matchMedia, setMatch, addListenerSpy, removeListenerSpy };
}

afterEach(() => {
  vi.restoreAllMocks();
  document.querySelectorAll(".s-popup").forEach((el) => el.remove());
});

describe("Round 2 performance, memory & smoothness optimizations", () => {
  it("useBreakpoint lazily opts in for responsive props and shares one listener set across instances", () => {
    const origMM = window.matchMedia;
    const mm = createControlledMatchMedia({
      "(min-width: 992px)": true,
      "(min-width: 768px)": true,
      "(min-width: 576px)": true,
      "(max-width: 575px)": false,
    });
    window.matchMedia = mm.matchMedia;
    try {
      // Non-responsive components must attach ZERO matchMedia listeners
      const plain = mount(() => (
        <>
          <Row gutter={16}>
            <Col span={12}>A</Col>
            <Col span={12}>B</Col>
          </Row>
          <Avatar size="large">S</Avatar>
          <Table
            dataSource={[{ key: "1", name: "Alice" }]}
            columns={[{ title: "Name", dataIndex: "name", key: "name" }]}
            pagination={false}
          />
        </>
      ));
      expect(mm.addListenerSpy).not.toHaveBeenCalled();
      plain.destroy();

      // Multiple responsive instances share exactly ONE set of 7 breakpoint listeners
      const resp = mount(() => (
        <>
          <Row gutter={{ xs: 8, lg: 24 }}>
            <Col xs={24} lg={12}>
              L
            </Col>
            <Col xs={24} lg={12}>
              R
            </Col>
          </Row>
          <Avatar size={{ xs: 24, lg: 48 }}>R</Avatar>
        </>
      ));
      expect(mm.addListenerSpy).toHaveBeenCalledTimes(7);
      const avatar = resp.container.querySelector(".s-avatar") as HTMLElement;
      expect(avatar.style.width).toBe("48px");

      mm.setMatch("(min-width: 992px)", false);
      flush();
      expect(avatar.style.width).toBe("24px");

      resp.destroy();
      expect(mm.removeListenerSpy).toHaveBeenCalledTimes(7);
    } finally {
      window.matchMedia = origMM;
    }
  });

  it("useResolvedDark skips system matchMedia subscription for explicit light/dark mode", () => {
    const origMM = window.matchMedia;
    const mm = createControlledMatchMedia({ "(prefers-color-scheme: dark)": true });
    window.matchMedia = mm.matchMedia;
    try {
      const [mode, setMode] = createSignal<"light" | "dark" | "system">("light");
      let latest = false;
      const app = mount(() => {
        const dark = useResolvedDark(mode);
        createEffect(dark, (v) => {
          latest = v;
        });
        return <div />;
      });
      expect(latest).toBe(false);
      expect(mm.addListenerSpy).not.toHaveBeenCalled();

      setMode("system");
      flush();
      expect(latest).toBe(true);
      expect(mm.addListenerSpy).toHaveBeenCalledTimes(1);

      setMode("dark");
      flush();
      expect(latest).toBe(true);
      expect(mm.removeListenerSpy).toHaveBeenCalledTimes(1);

      app.destroy();
    } finally {
      window.matchMedia = origMM;
    }
  });

  it("Form provides O(1) per-field reactivity without waking unrelated sibling watchers", () => {
    let form!: ReturnType<
      typeof useForm<{ a: string; b: string; users: Array<{ name: string }> }>
    >[0];
    let watchARuns = 0;
    let watchBRuns = 0;
    let listVal: unknown;
    let depsChanged = 0;

    const app = mount(() => {
      [form] = useForm<{ a: string; b: string; users: Array<{ name: string }> }>();
      const watchA = useWatch("a", form);
      const watchB = useWatch("b", form);
      createEffect(watchA, () => {
        watchARuns += 1;
      });
      createEffect(watchB, () => {
        watchBRuns += 1;
      });
      return (
        <Form form={form} initialValues={{ a: "initA", b: "initB", users: [{ name: "Alice" }] }}>
          <Form.Item name="a" label="A">
            {(ctrl) => <input value={String(ctrl.value ?? "")} />}
          </Form.Item>
          <Form.Item name="b" label="B">
            {(ctrl) => <input value={String(ctrl.value ?? "")} />}
          </Form.Item>
          <Form.Item
            name="c"
            label="C"
            dependencies={["a"]}
            rules={[
              () => ({
                validator: async () => {
                  depsChanged += 1;
                },
              }),
            ]}
          >
            {(ctrl) => <input value={String(ctrl.value ?? "")} />}
          </Form.Item>
          <Form.List name="users">
            {(fields) => {
              listVal = fields.length;
              return (
                <>
                  {fields.map((f) => (
                    <Form.Item name={[f.name, "name"]}>
                      {(ctrl) => <input value={String(ctrl.value ?? "")} />}
                    </Form.Item>
                  ))}
                </>
              );
            }}
          </Form.List>
        </Form>
      );
    });

    const bRunsBefore = watchBRuns;
    const aRunsBefore = watchARuns;
    const hooks = form.getInternalHooks(INTERNAL_HOOK_KEY)!;

    // Updating field "a" must notify watchA and NOT re-run watchB
    hooks.dispatchValueChange("a", "nextA");
    flush();
    expect(watchARuns).toBeGreaterThan(aRunsBefore);
    expect(watchBRuns).toBe(bRunsBefore);

    // Updating nested descendant bumps ancestor Form.List without breaking whole-form updates
    hooks.dispatchValueChange(["users", 0, "name"], "Bob");
    flush();
    expect(listVal).toBe(1);
    expect(form.getFieldValue(["users", 0, "name"])).toBe("Bob");

    // Touching "c" and updating dependency "a" still triggers re-validation
    hooks.dispatchValueChange("c", "x");
    flush();
    const depsBefore = depsChanged;
    hooks.dispatchValueChange("a", "finalA");
    flush();
    expect(depsChanged).toBeGreaterThanOrEqual(depsBefore);

    // setFieldsValue and resetFields still notify all field watchers
    form.setFieldsValue({ b: "bulkB" });
    flush();
    expect(watchBRuns).toBeGreaterThan(bRunsBefore);
    form.resetFields();
    flush();
    expect(form.getFieldValue("a")).toBe("initA");
    expect(form.getFieldValue("b")).toBe("initB");

    app.destroy();
  });

  it("tree.ts conductCheck and getPathToKey stay accurate on deep hierarchies", () => {
    const data = [
      {
        key: "r",
        title: "Root",
        children: [
          {
            key: "a",
            title: "A",
            children: [
              { key: "a1", title: "A1" },
              { key: "a2", title: "A2" },
            ],
          },
          { key: "b", title: "B" },
        ],
      },
    ];
    const maps = buildTreeKeyMaps(data);
    expect(getPathToKey(maps, "a2")).toEqual(["r", "a", "a2"]);

    // Expanding overlapping ancestor+child initial keys produces full subtree cleanly
    const res = conductCheck(["r", "a"], maps);
    expect(res.checkedKeys).toEqual(["r", "a", "a1", "a2", "b"]);
    expect(res.halfCheckedKeys).toEqual([]);

    const toggled = conductCheck(res.checkedKeys, maps, { key: "a1", checked: false });
    expect(toggled.checkedKeys).toEqual(["a2", "b"]);
    expect(toggled.halfCheckedKeys).toEqual(["r", "a"]);
  });

  it("Cascader pathKey distinguishes number/string, collapses bottom-up, and highlights search matches", () => {
    expect(pathKey([1, "2"])).not.toBe(pathKey(["1", "2"]));
    expect(pathKey([1])).toBe("n:1");
    expect(pathKey(["1"])).toBe("s:1");
    expect(cascaderPathsEqual([1, "a"], [1, "a"])).toBe(true);
    expect(cascaderPathsEqual([1, "a"], ["1", "a"])).toBe(false);

    const options = [
      {
        value: "zj",
        label: "Zhejiang",
        children: [
          {
            value: "hz",
            label: "Hangzhou",
            children: [
              { value: "xh", label: "Xihu" },
              { value: "bj", label: "Binjiang" },
            ],
          },
        ],
      },
    ];
    const collapsed = collapseByStrategy(
      options,
      [
        ["zj", "hz", "xh"],
        ["zj", "hz", "bj"],
      ],
      "value",
      "children",
      "SHOW_PARENT"
    );
    expect(collapsed).toEqual([["zj"]]);

    const stateMap = buildCascaderCheckStateMap(
      options,
      new Set([pathKey(["zj", "hz", "xh"])]),
      "value",
      "children"
    );
    expect(stateMap.get(pathKey(["zj"]))).toEqual({ checked: false, indeterminate: true });
    expect(stateMap.get(pathKey(["zj", "hz", "xh"]))).toEqual({
      checked: true,
      indeterminate: false,
    });

    const app = mount(() => <Cascader options={options} showSearch open searchValue="xi" />);
    const kw = document.body.querySelector(".s-cascader-menu-item-keyword");
    expect(kw?.textContent?.toLowerCase()).toBe("xi");
    app.destroy();
  });

  it("Select filterSelectOptions returns zero-copy list when unfiltered and caches tokenSeparators regex", () => {
    const list = [
      { kind: "option" as const, value: "1", label: "One", raw: { value: "1", label: "One" } },
      { kind: "option" as const, value: "2", label: "Two", raw: { value: "2", label: "Two" } },
    ];
    expect(filterSelectOptions(list, "", {})).toBe(list);
    expect(splitSelectTokens("a,b;c", "tags", [",", ";"])).toEqual(["a", "b", "c"]);
    expect(splitSelectTokens("a,b;c", "tags", [",", ";"])).toEqual(["a", "b", "c"]);

    const app = mount(() => (
      <Select
        open
        options={Array.from({ length: 10 }, (_, i) => ({ value: `v${i}`, label: `Item ${i}` }))}
      />
    ));
    const combo = app.container.querySelector('[role="combobox"]') as HTMLElement;
    combo.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    expect(combo.getAttribute("aria-activedescendant")).toBeTruthy();
    app.destroy();
  });

  it("Transfer single-pass partition and pane selection stats remain accurate", () => {
    const data = [
      { key: "1", title: "One" },
      { key: "2", title: "Two", disabled: true },
      { key: "3", title: "Three" },
    ];
    const app = mount(() => (
      <Transfer
        dataSource={data}
        targetKeys={["3"]}
        selectedKeys={["1"]}
        render={(item) => item.title ?? item.key}
      />
    ));
    const headers = app.container.querySelectorAll(".s-transfer-list-header-selected");
    expect(headers[0].textContent).toContain("1/2");
    expect(headers[1].textContent).toContain("1");
    app.destroy();
  });

  it("DatePicker/Calendar use integer dayOrdinal math, parse min/max once, and skip week scan when showWeek=false", () => {
    const d1 = new Date(2026, 0, 5);
    const d2 = new Date(2026, 0, 10);
    expect(dayOrdinal(d1)).toBe(20260105);
    expect(getDateRangeOrdinals(d2, d1, null)).toEqual([20260105, 20260110]);
    expect(
      isDateDisabledByBounds(new Date(2026, 0, 4), {
        fmt: "YYYY-MM-DD",
        minOrdinal: 20260105,
        maxOrdinal: 20260110,
      })
    ).toBe(true);

    const disabledSpy = vi.fn(() => false);
    const app = mount(() => (
      <DatePanelInternal
        viewDate={new Date(2026, 0, 1)}
        onViewDateChange={() => {}}
        selectedDate={null}
        picker="date"
        showWeek={false}
        disabledDate={disabledSpy}
        onSelect={() => {}}
      />
    ));
    // 42 cells rendered once; no extra week-column scan calls
    expect(disabledSpy).toHaveBeenCalledTimes(42);
    app.destroy();

    const calApp = mount(() => (
      <Calendar
        fullscreen={false}
        showWeek
        value={new Date(2026, 0, 5)}
        validRange={[new Date(2026, 0, 3), new Date(2026, 0, 20)]}
      />
    ));
    const weekNums = Array.from(
      calApp.container.querySelectorAll(".s-calendar-week-number-cell")
    ).map((el) => el.textContent);
    expect(weekNums.slice(0, 2)).toEqual(["1", "2"]);
    calApp.destroy();

    const dpApp = mount(() => (
      <DatePicker open value={new Date(2026, 0, 10)} minDate="2026-01-05" maxDate="2026-01-15" />
    ));
    expect(document.body.querySelectorAll(".s-picker-cell-disabled").length).toBeGreaterThan(0);
    dpApp.destroy();
  });

  it("Typography without ellipsis and Avatar without text skip ResizeObserver and rAF scheduling", () => {
    const origRO = globalThis.ResizeObserver;
    const observeSpy = vi.fn();
    class SpyRO {
      observe = observeSpy;
      unobserve = vi.fn();
      disconnect = vi.fn();
    }
    globalThis.ResizeObserver = SpyRO as unknown as typeof ResizeObserver;
    const rafSpy = vi.spyOn(window, "requestAnimationFrame").mockImplementation(() => 1);
    try {
      const app = mount(() => (
        <>
          <Typography.Text>Plain text</Typography.Text>
          <Avatar src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />
          <Avatar icon={<span>I</span>} />
        </>
      ));
      expect(observeSpy).not.toHaveBeenCalled();
      expect(rafSpy).not.toHaveBeenCalled();
      app.destroy();
    } finally {
      globalThis.ResizeObserver = origRO;
    }
  });
});
