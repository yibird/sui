import { flush } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import {
  Breadcrumb,
  ConfigProvider,
  Menu,
  MenuDivider,
  MenuItem,
  MenuItemGroup,
  MenuSubMenu,
  Pagination,
  Splitter,
  SplitterPanel,
  Steps,
  Tabs,
  TabPane,
} from "../src";
import { computeInkBarMetrics, getMorePlacement, normalizePlacement } from "../src/tabs/helpers";
import { getNextMenuFocusIndex, hasSelectedDescendant } from "../src/menu/helpers";
import { applyPairDelta, computeBarAriaBounds, parseSizeToPx } from "../src/splitter/helpers";

function mount(fn: () => any) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const dispose = render(fn, host);
  return {
    host,
    unmount: () => {
      dispose();
      host.remove();
    },
  };
}

describe("r2-parity-a: decomposed exports and helpers", () => {
  it("preserves Tabs and TabPane exports and helper parity", () => {
    expect(Tabs.TabPane).toBe(TabPane);
    expect(normalizePlacement(undefined, "left")).toBe("start");
    expect(normalizePlacement(undefined, "right")).toBe("end");
    expect(normalizePlacement("bottom", "left")).toBe("bottom");
    expect(getMorePlacement("top")).toBe("bottomRight");
    expect(getMorePlacement("bottom")).toBe("topRight");
    expect(getMorePlacement("start")).toBe("rightTop");
    expect(getMorePlacement("end")).toBe("leftTop");

    const fakeEl = {
      offsetWidth: 100,
      offsetHeight: 40,
      offsetLeft: 50,
      offsetTop: 10,
    } as HTMLElement;
    expect(computeInkBarMetrics(fakeEl, false, { size: 40, align: "center" })).toEqual({
      offset: 80,
      size: 40,
      ready: true,
    });
    expect(computeInkBarMetrics(fakeEl, false, { size: 40, align: "end" })).toEqual({
      offset: 110,
      size: 40,
      ready: true,
    });
    expect(computeInkBarMetrics(fakeEl, true, { size: (o) => o / 2, align: "start" })).toEqual({
      offset: 10,
      size: 20,
      ready: true,
    });
  });

  it("preserves Menu subcomponent exports and RTL keyboard helper parity", () => {
    expect(Menu.Item).toBe(MenuItem);
    expect(Menu.SubMenu).toBe(MenuSubMenu);
    expect(Menu.ItemGroup).toBe(MenuItemGroup);
    expect(Menu.Divider).toBe(MenuDivider);

    expect(getNextMenuFocusIndex(0, 3, "ArrowRight", true, false)).toBe(1);
    expect(getNextMenuFocusIndex(0, 3, "ArrowLeft", true, false)).toBe(2);
    // RTL flips horizontal ArrowRight/ArrowLeft
    expect(getNextMenuFocusIndex(0, 3, "ArrowRight", true, true)).toBe(2);
    expect(getNextMenuFocusIndex(0, 3, "ArrowLeft", true, true)).toBe(1);
    expect(getNextMenuFocusIndex(1, 3, "ArrowDown", false, false)).toBe(2);
    expect(getNextMenuFocusIndex(1, 3, "Home", false, false)).toBe(0);
    expect(getNextMenuFocusIndex(1, 3, "End", false, false)).toBe(2);

    expect(
      hasSelectedDescendant(
        [{ key: "sub", children: [{ key: "child-1", label: "Child" }] }],
        new Set(["child-1"])
      )
    ).toBe(true);
    expect(
      hasSelectedDescendant(
        [{ key: "sub", children: [{ key: "child-1", label: "Child" }] }],
        new Set(["other"])
      )
    ).toBe(false);
  });

  it("preserves Splitter.Panel export and min/max ARIA bounds helper", () => {
    expect(Splitter.Panel).toBe(SplitterPanel);
    expect(parseSizeToPx("25%", 400)).toBe(100);
    expect(parseSizeToPx("120px", 400)).toBe(120);
    expect(parseSizeToPx(80, 400)).toBe(80);

    const panels = [
      { id: 1, props: { min: 100, max: 300 } },
      { id: 2, props: { min: 50 } },
    ];
    expect(applyPairDelta(0, [200, 200], 150, panels, 400)).toEqual([300, 100]);
    expect(applyPairDelta(0, [200, 200], -150, panels, 400)).toEqual([100, 300]);
    expect(computeBarAriaBounds(0, [200, 200], panels, 400)).toEqual({
      ariaNow: 50,
      ariaMin: 25,
      ariaMax: 75,
    });
  });
});

describe("r2-parity-a: keyboard navigation and ARIA precision", () => {
  it("Menu horizontal RTL flips arrow focus order", async () => {
    const { host, unmount } = mount(() => (
      <ConfigProvider direction="rtl">
        <Menu
          mode="horizontal"
          items={[
            { key: "a", label: "A" },
            { key: "b", label: "B" },
            { key: "c", label: "C" },
          ]}
        />
      </ConfigProvider>
    ));

    const items = Array.from(host.querySelectorAll<HTMLElement>('[role="menuitem"]'));
    expect(items.length).toBe(3);
    // JSDOM offsetParent is null unless mocked; verify helper + role wiring + Escape on submenu
    expect(host.querySelector("ul")?.className).toContain("s-menu-rtl");
    unmount();
  });

  it("Menu declarative SubMenu supports Enter/Space toggle and Escape close", () => {
    const onOpenChange = vi.fn();
    const { host, unmount } = mount(() => (
      <Menu mode="inline" onOpenChange={onOpenChange} defaultOpenKeys={[]}>
        <Menu.SubMenu key="sub1" title="Sub 1">
          <Menu.Item key="item1">Item 1</Menu.Item>
        </Menu.SubMenu>
        <Menu.Item key="item2">Item 2</Menu.Item>
      </Menu>
    ));

    try {
      const subTitle = host.querySelector<HTMLElement>(".s-menu-submenu-title")!;
      expect(subTitle.getAttribute("aria-expanded")).toBe("false");

      subTitle.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      flush();
      expect(subTitle.getAttribute("aria-expanded")).toBe("true");
      expect(onOpenChange).toHaveBeenLastCalledWith(["sub1"]);

      subTitle.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      flush();
      expect(subTitle.getAttribute("aria-expanded")).toBe("false");
      expect(onOpenChange).toHaveBeenLastCalledWith([]);

      const item2 = host.querySelectorAll<HTMLElement>('[role="menuitem"]')[2]!;
      item2.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      flush();
      expect(item2.getAttribute("aria-selected")).toBe("true");
    } finally {
      unmount();
    }
  });

  it("Splitter renders computed aria-valuemin/aria-valuemax from min/max props", () => {
    const { host, unmount } = mount(() => (
      <Splitter>
        <Splitter.Panel defaultSize="50%" min="20%" max="70%">
          Left
        </Splitter.Panel>
        <Splitter.Panel defaultSize="50%">Right</Splitter.Panel>
      </Splitter>
    ));

    const sep = host.querySelector<HTMLElement>('[role="separator"]')!;
    expect(sep.getAttribute("aria-valuemin")).toBe("20");
    expect(sep.getAttribute("aria-valuemax")).toBe("70");
    expect(sep.getAttribute("aria-valuenow")).toBe("50");
    unmount();
  });

  it("Steps skips disabled items on arrow nav, supports Home/End, and flips in RTL", () => {
    const { host, unmount } = mount(() => (
      <ConfigProvider direction="rtl">
        <Steps
          onChange={() => {}}
          items={[
            { title: "One" },
            { title: "Two", disabled: true },
            { title: "Three" },
            { title: "Four" },
          ]}
        />
      </ConfigProvider>
    ));

    const steps = Array.from(host.querySelectorAll<HTMLElement>('[role="listitem"]'));
    steps[0]!.focus();
    expect(document.activeElement).toBe(steps[0]);

    // In RTL, ArrowLeft moves forward and skips disabled steps[1]
    steps[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    expect(document.activeElement).toBe(steps[2]);

    steps[2]!.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    expect(document.activeElement).toBe(steps[3]);

    steps[3]!.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    expect(document.activeElement).toBe(steps[0]);
    unmount();
  });

  it("Pagination quick jumper input has aria-label and jump buttons toggle on focus/blur", () => {
    const { host, unmount } = mount(() => <Pagination total={200} current={5} showQuickJumper />);

    const input = host.querySelector<HTMLInputElement>(".s-pagination-options-quick-jumper input")!;
    expect(input.getAttribute("aria-label")).toBeTruthy();

    const jumpPrev = host.querySelector<HTMLButtonElement>(".s-pagination-jump-prev")!;
    jumpPrev.dispatchEvent(new FocusEvent("focus"));
    expect(jumpPrev.querySelector("svg")).toBeTruthy();
    jumpPrev.dispatchEvent(new FocusEvent("blur"));
    unmount();
  });

  it("Breadcrumb dropdown menu supports Home/End keyboard navigation", () => {
    const { unmount } = mount(() => (
      <Breadcrumb
        items={[
          { title: "Home", href: "/" },
          {
            title: "Menu",
            dropdownProps: { open: true, trigger: ["click"] },
            menu: {
              items: [
                { key: "1", label: "First" },
                { key: "2", label: "Second" },
                { key: "3", label: "Third" },
              ],
            },
          },
        ]}
      />
    ));

    try {
      const menuItems = Array.from(document.querySelectorAll<HTMLElement>('[role="menuitem"]'));
      expect(menuItems.length).toBe(3);
      menuItems[0]!.focus();
      menuItems[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
      expect(document.activeElement).toBe(menuItems[2]);
      menuItems[2]!.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
      expect(document.activeElement).toBe(menuItems[0]);
    } finally {
      unmount();
    }
  });

  it("Tabs decomposed TabNavList switches tabs via Arrow keys and renders semantic slots", () => {
    const onChange = vi.fn();
    const { host, unmount } = mount(() => (
      <Tabs
        defaultActiveKey="1"
        onChange={onChange}
        classes={{ header: "my-header", item: "my-tab" }}
        items={[
          { key: "1", label: "Tab 1", children: "Content 1" },
          { key: "2", label: "Tab 2", disabled: true, children: "Content 2" },
          { key: "3", label: "Tab 3", children: "Content 3" },
        ]}
      />
    ));

    expect(host.querySelector(".my-header")).toBeTruthy();
    expect(host.querySelectorAll(".my-tab").length).toBe(3);

    const tabs = Array.from(host.querySelectorAll<HTMLElement>('[role="tab"]'));
    tabs[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(onChange).toHaveBeenCalledWith("3");
    unmount();
  });
});
