import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Affix,
  Anchor,
  Breadcrumb,
  ConfigProvider,
  Dropdown,
  Menu,
  Pagination,
  Steps,
  Tabs,
} from "@sui";
import type { MenuRef } from "../src/menu/types";
import type { TabsRef } from "../src/tabs/types";

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  flush();
  return {
    container,
    dispose: () => {
      dispose();
      container.remove();
    },
  };
}

describe("Batch 2: navigation parity", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = "";
  });

  describe("Affix", () => {
    it("supports ref.updatePosition and custom prefixCls / rootClass", () => {
      let api: { updatePosition: () => void } | undefined;
      const app = mount(() => (
        <Affix
          prefixCls="my-affix"
          rootClass="affix-root"
          ref={(r) => {
            api = r;
          }}
        >
          <span>Pinned</span>
        </Affix>
      ));
      expect(app.container.querySelector(".affix-root")).toBeTruthy();
      expect(typeof api?.updatePosition).toBe("function");
      expect(() => api?.updatePosition()).not.toThrow();
      app.dispose();
    });
  });

  describe("Anchor", () => {
    it("supports itemRender, item-level replace, semantic slots (object + fn), horizontal/rtl classes, and custom prefixCls", () => {
      const replaceSpy = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
      const onClick = vi.fn();
      const app = mount(() => (
        <ConfigProvider prefixCls="nx" direction="rtl">
          <Anchor
            direction="horizontal"
            affix={false}
            showInkInFixed
            itemRender={(item) => <em class="custom-anchor-title">{item.title}</em>}
            classes={({ props }) => ({
              root: props.direction === "horizontal" ? "anc-root-h" : "anc-root-v",
              item: "anc-item",
              itemTitle: "anc-item-title",
              indicator: "anc-ink",
            })}
            onClick={onClick}
            items={[
              { key: "1", href: "#sec-a", title: "Section A", replace: true },
              { key: "2", href: "#sec-b", title: "Section B" },
            ]}
          />
        </ConfigProvider>
      ));

      const wrapper = app.container.querySelector(".nx-anchor-wrapper")!;
      expect(wrapper.classList.contains("anc-root-h")).toBe(true);
      expect(wrapper.classList.contains("nx-anchor-wrapper-horizontal")).toBe(true);
      expect(wrapper.classList.contains("nx-anchor-wrapper-rtl")).toBe(true);
      expect(app.container.querySelector(".anc-item")).toBeTruthy();
      expect(app.container.querySelector(".anc-item-title")).toBeTruthy();
      expect(app.container.querySelector(".anc-ink")).toBeTruthy();
      expect(app.container.querySelector(".custom-anchor-title")?.textContent).toBe("Section A");

      const link = app.container.querySelector<HTMLAnchorElement>('a[href="#sec-a"]')!;
      link.click();
      flush();
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(replaceSpy).toHaveBeenCalledWith(null, "", "#sec-a");
      expect(app.container.querySelector(".nx-anchor-ink-visible")).toBeTruthy();
      app.dispose();
    });
  });

  describe("Breadcrumb", () => {
    it("supports onClickItem, params interpolation, dropdownProps, and custom prefixCls", () => {
      const onClickItem = vi.fn();
      const app = mount(() => (
        <ConfigProvider prefixCls="bc">
          <Breadcrumb
            params={{ id: "42" }}
            separator=">"
            onClickItem={onClickItem}
            classes={{ root: "bc-root", item: "bc-item", separator: "bc-sep" }}
            items={[
              { title: "Home", href: "#home" },
              {
                title: "Item :id",
                menu: { items: [{ key: "1", label: "Sub" }] },
                dropdownProps: { placement: "bottomRight", overlayClass: "bc-dd-custom" },
              },
              { type: "separator", separator: ":" },
              { title: "Detail" },
            ]}
          />
        </ConfigProvider>
      ));

      expect(app.container.querySelector(".bc-breadcrumb.bc-root")).toBeTruthy();
      expect(app.container.querySelector(".bc-item")).toBeTruthy();
      expect(app.container.querySelector(".bc-sep")).toBeTruthy();
      expect(app.container.textContent).toContain("Item 42");

      const homeLink = app.container.querySelector<HTMLAnchorElement>('a[href="#home"]')!;
      homeLink.click();
      flush();
      expect(onClickItem).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Home" }),
        expect.any(MouseEvent)
      );
      app.dispose();
    });
  });

  describe("Dropdown", () => {
    it("supports lowercase contextmenu trigger, onMenuClick, forceRender, and RTL class", () => {
      const onMenuClick = vi.fn();
      const app = mount(() => (
        <ConfigProvider direction="rtl">
          <Dropdown
            trigger={["contextmenu"]}
            forceRender
            onMenuClick={onMenuClick}
            menu={{ items: [{ key: "copy", label: "Copy" }] }}
          >
            <div class="ctx-target">Right click</div>
          </Dropdown>
        </ConfigProvider>
      ));

      const target = app.container.querySelector<HTMLElement>(".ctx-target")!;
      target.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
      flush();

      const popup = document.body.querySelector<HTMLElement>(".s-dropdown")!;
      expect(popup).toBeTruthy();
      expect(popup.classList.contains("s-dropdown-rtl")).toBe(true);

      const item = document.body.querySelector<HTMLElement>('[data-menu-key="copy"]')!;
      item.click();
      flush();
      expect(onMenuClick).toHaveBeenCalledWith(expect.objectContaining({ key: "copy" }));
      app.dispose();
    });
  });

  describe("Menu", () => {
    it("supports list/subMenu.* nested semantic slots, labelRender, extraRender, tooltip={false}, and MenuRef.focus()", () => {
      let menuRef: MenuRef | undefined;
      const app = mount(() => (
        <Menu
          mode="inline"
          inlineCollapsed={false}
          defaultOpenKeys={["sub1"]}
          tooltip={false}
          ref={(api) => {
            menuRef = api;
          }}
          labelRender={(item) => <span class="lbl-wrap">{"label" in item ? item.label : ""}</span>}
          extraRender={(item) => (item.key === "home" ? <span class="ext-tag">HOT</span> : null)}
          classes={{
            list: "m-list",
            subMenu: {
              list: "sub-list",
              item: "sub-item",
              itemTitle: "sub-item-title",
            },
          }}
          items={[
            { key: "home", label: "Home" },
            {
              key: "sub1",
              label: "Group",
              children: [{ key: "c1", label: "Child 1" }],
            },
          ]}
        />
      ));

      const root = app.container.querySelector<HTMLUListElement>(".s-menu")!;
      expect(root.classList.contains("m-list")).toBe(true);
      expect(app.container.querySelector(".lbl-wrap")?.textContent).toBe("Home");
      expect(app.container.querySelector(".ext-tag")?.textContent).toBe("HOT");
      expect(app.container.querySelector(".sub-list")).toBeTruthy();
      expect(app.container.querySelector(".sub-item")).toBeTruthy();
      expect(app.container.querySelector(".sub-item-title")).toBeTruthy();
      expect(typeof menuRef?.focus).toBe("function");
      expect(() => menuRef?.focus()).not.toThrow();
      app.dispose();
    });
  });

  describe("Pagination", () => {
    it("supports locale override, components.sizeChanger, showTitle, and recommendPage on size change", () => {
      const onChange = vi.fn();
      const onShowSizeChange = vi.fn();
      const app = mount(() => (
        <Pagination
          total={100}
          defaultCurrent={3}
          defaultPageSize={10}
          showSizeChanger
          showTitle={false}
          locale={{ prevPage: "Prev!" }}
          components={{
            sizeChanger: (p) => (
              <button type="button" class="custom-sc" onClick={() => p.onChange(20)}>
                {p.value}/page
              </button>
            ),
          }}
          onShowSizeChange={onShowSizeChange}
          onChange={onChange}
        />
      ));

      expect(app.container.querySelector(".s-pagination-prev")?.getAttribute("title")).toBeNull();
      expect(app.container.querySelector(".s-pagination-prev")?.getAttribute("aria-label")).toBe(
        "Prev!"
      );
      const customSc = app.container.querySelector<HTMLButtonElement>(".custom-sc")!;
      expect(customSc.textContent).toBe("10/page");
      customSc.click();
      flush();

      expect(onShowSizeChange).toHaveBeenCalledWith(3, 20);
      expect(onChange).toHaveBeenCalledWith(3, 20, { recommendPage: 2 });
      app.dispose();
    });
  });

  describe("Steps", () => {
    it("supports size='medium', maxCount collapsing, progressDot fn, iconRender, item.onClick, and itemWrapper/itemHeader slots", () => {
      const itemClick = vi.fn();
      const app = mount(() => (
        <Steps
          size="medium"
          current={0}
          maxCount={4}
          iconRender={(ori, info) => (
            <span class="icon-wrap" data-active={String(info.active)}>
              {ori}
            </span>
          )}
          classes={{
            itemWrapper: "stp-wrap",
            itemHeader: "stp-header",
          }}
          items={[
            { key: "1", title: "S1", onClick: itemClick },
            { key: "2", title: "S2" },
            { key: "3", title: "S3" },
            { key: "4", title: "S4" },
            { key: "5", title: "S5" },
            { key: "6", title: "S6" },
          ]}
        />
      ));

      const root = app.container.querySelector(".s-steps")!;
      expect(root.classList.contains("s-steps-max-count")).toBe(true);
      const items = app.container.querySelectorAll<HTMLElement>(".s-steps-item");
      expect(items.length).toBe(4);
      expect(app.container.querySelector(".s-steps-item-ellipsis")).toBeTruthy();
      expect(app.container.querySelector(".stp-wrap")).toBeTruthy();
      expect(app.container.querySelector(".stp-header")).toBeTruthy();
      expect(app.container.querySelector('.icon-wrap[data-active="true"]')).toBeTruthy();

      items[0]!.click();
      flush();
      expect(itemClick).toHaveBeenCalledTimes(1);
      app.dispose();

      const appDot = mount(() => (
        <Steps
          progressDot={(dot, info) => (
            <span class="custom-dot" data-status={info.status}>
              {dot}
            </span>
          )}
          items={[{ title: "A" }, { title: "B" }]}
        />
      ));
      expect(appDot.container.querySelector('.custom-dot[data-status="process"]')).toBeTruthy();
      appDot.dispose();
    });
  });

  describe("Tabs", () => {
    it("supports labelRender, contentRender, closeIcon={false}, ref.nativeElement, and keyboard navigation", () => {
      let tabsRef: TabsRef | undefined;
      const [active, setActive] = createSignal("1");
      const app = mount(() => (
        <Tabs
          type="editable-card"
          activeKey={active()}
          onChange={setActive}
          ref={(api) => {
            tabsRef = api;
          }}
          labelRender={({ item, index }) => (
            <span class="t-lbl">
              {index}:{item.label}
            </span>
          )}
          contentRender={({ item }) => <div class="t-body">R:{item.content}</div>}
          items={[
            { key: "1", label: "One", content: "C1", closeIcon: false },
            { key: "2", label: "Two", content: "C2" },
          ]}
        />
      ));

      expect(tabsRef?.nativeElement).toBe(app.container.querySelector(".s-tabs"));
      expect(app.container.querySelector(".t-lbl")?.textContent).toBe("0:One");
      expect(app.container.querySelector(".t-body")?.textContent).toBe("R:C1");
      // First tab hides remove button via closeIcon: false, second tab renders remove button
      expect(app.container.querySelectorAll(".s-tabs-tab-remove").length).toBe(1);

      const firstTab = app.container.querySelector<HTMLElement>('[role="tab"]')!;
      firstTab.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      flush();
      expect(active()).toBe("2");
      app.dispose();
    });
  });
});
