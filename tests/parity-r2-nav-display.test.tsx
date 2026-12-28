import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { Anchor, Badge, Button, ConfigProvider, Dropdown, Menu, Steps } from "@sui";

const activeCleanups: Array<() => void> = [];

function mount(factory: (container: HTMLDivElement) => any) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(() => <ConfigProvider>{factory(container)}</ConfigProvider>, container);
  flush();
  const cleanup = () => {
    dispose();
    container.remove();
  };
  activeCleanups.push(cleanup);
  return { container, cleanup };
}

afterEach(() => {
  vi.useRealTimers();
  while (activeCleanups.length > 0) {
    activeCleanups.pop()?.();
  }
});

describe("Round 2 Parity — runtime semantic slots", () => {
  it("Anchor wires item and itemTitle slots on DOM", () => {
    const { container } = mount(() => (
      <Anchor
        items={[
          { key: "a", href: "#sec-a", title: "Section A" },
          { key: "b", href: "#sec-b", title: "Section B" },
        ]}
        classes={{ item: "anc-item", itemTitle: "anc-item-title" }}
        styles={{ item: { padding: "4px" }, itemTitle: { color: "rgb(1, 2, 3)" } }}
      />
    ));
    const item = container.querySelector(".anc-item") as HTMLElement | null;
    const title = container.querySelector(".anc-item-title") as HTMLElement | null;
    expect(item).toBeTruthy();
    expect(title).toBeTruthy();
    expect(item?.style.padding).toBe("4px");
    expect(title?.style.color).toBe("rgb(1, 2, 3)");
  });

  it("Badge.Ribbon wires content slot on DOM", () => {
    const { container } = mount(() => (
      <Badge.Ribbon
        text="NEW"
        classes={{ content: "badge-ribbon-content" }}
        styles={{ content: { padding: "6px" } }}
      >
        <div>Card Body</div>
      </Badge.Ribbon>
    ));
    const content = container.querySelector(".badge-ribbon-content") as HTMLElement | null;
    expect(content).toBeTruthy();
    expect(content?.style.padding).toBe("6px");
  });

  it("Dropdown forwards itemContent and itemTitle semantic slots into popup menu", () => {
    const { container } = mount((root) => (
      <Dropdown
        open
        getPopupContainer={() => root}
        menu={{ items: [{ key: "1", label: "First Action" }] }}
        classes={{ itemContent: "dd-item-content", itemTitle: "dd-item-title" }}
        styles={{ itemContent: { "letter-spacing": "1px" }, itemTitle: { "font-weight": "600" } }}
      >
        <Button>Menu</Button>
      </Dropdown>
    ));
    const content = container.querySelector(".dd-item-content") as HTMLElement | null;
    const title = container.querySelector(".dd-item-title") as HTMLElement | null;
    expect(content).toBeTruthy();
    expect(title).toBeTruthy();
    expect(content?.style.letterSpacing).toBe("1px");
    expect(title?.style.fontWeight).toBe("600");
  });

  it("Menu wires root, list, itemContent, itemTitle, and nested subMenu.* slots (items mode)", () => {
    const { container } = mount(() => (
      <Menu
        mode="inline"
        defaultOpenKeys={["sub1"]}
        items={[
          { key: "home", label: "Home" },
          {
            key: "sub1",
            label: "Group",
            icon: <span>G</span>,
            children: [
              { key: "child1", label: "Child 1", icon: <span>C</span> },
              {
                key: "sub2",
                label: "Nested",
                icon: <span>N</span>,
                children: [{ key: "leaf", label: "Leaf", icon: <span>L</span> }],
              },
            ],
          },
        ]}
        classes={{
          root: "m-root",
          list: "m-list",
          itemContent: "m-item-content",
          itemTitle: "m-item-title",
          subMenu: {
            list: "m-sub-list",
            item: "m-sub-item",
            itemIcon: "m-sub-item-icon",
            itemContent: "m-sub-item-content",
            itemTitle: "m-sub-item-title",
          },
        }}
      />
    ));
    for (const cls of [
      ".m-root",
      ".m-list",
      ".m-item-content",
      ".m-item-title",
      ".m-sub-list",
      ".m-sub-item",
      ".m-sub-item-icon",
      ".m-sub-item-content",
      ".m-sub-item-title",
    ]) {
      expect(container.querySelector(cls), `missing ${cls} in items mode`).toBeTruthy();
    }
  });

  it("Menu wires subMenu.* slots in declarative JSX mode", () => {
    const { container } = mount(() => (
      <Menu
        mode="inline"
        defaultOpenKeys={["sub1", "sub2"]}
        classes={{
          subMenu: {
            list: "d-sub-list",
            item: "d-sub-item",
            itemIcon: "d-sub-item-icon",
            itemContent: "d-sub-item-content",
            itemTitle: "d-sub-item-title",
          },
        }}
      >
        <Menu.SubMenu key="sub1" title="Group" icon={<span>G</span>}>
          <Menu.Item key="child1" icon={<span>C</span>}>
            Child 1
          </Menu.Item>
          <Menu.SubMenu key="sub2" title="Nested" icon={<span>N</span>}>
            <Menu.Item key="leaf" icon={<span>L</span>}>
              Leaf
            </Menu.Item>
          </Menu.SubMenu>
        </Menu.SubMenu>
      </Menu>
    ));
    for (const cls of [
      ".d-sub-list",
      ".d-sub-item",
      ".d-sub-item-icon",
      ".d-sub-item-content",
      ".d-sub-item-title",
    ]) {
      expect(container.querySelector(cls), `missing ${cls} in JSX mode`).toBeTruthy();
    }
  });

  it("Steps wires all item* semantic slots on DOM", () => {
    const { container } = mount(() => (
      <Steps
        current={1}
        items={[
          { key: "1", title: "Step 1", subTitle: "Sub 1", content: "Content 1" },
          { key: "2", title: "Step 2", subTitle: "Sub 2", content: "Content 2" },
        ]}
        classes={{
          itemContent: "st-item-content",
          itemHeader: "st-item-header",
          itemIcon: "st-item-icon",
          itemRail: "st-item-rail",
          itemSection: "st-item-section",
          itemSubtitle: "st-item-subtitle",
          itemTitle: "st-item-title",
        }}
      />
    ));
    for (const cls of [
      ".st-item-content",
      ".st-item-header",
      ".st-item-icon",
      ".st-item-rail",
      ".st-item-section",
      ".st-item-subtitle",
      ".st-item-title",
    ]) {
      expect(container.querySelector(cls), `missing ${cls}`).toBeTruthy();
    }
  });
});

describe("Round 2 Parity — Dropdown hover trigger", () => {
  it("opens on mouseenter after default mouseEnterDelay (0.15s) and closes on mouseleave", () => {
    vi.useFakeTimers();
    const onOpenChange = vi.fn();
    const { container } = mount((root) => (
      <Dropdown
        trigger="hover"
        getPopupContainer={() => root}
        onOpenChange={onOpenChange}
        menu={{ items: [{ key: "1", label: "Hover Item" }] }}
      >
        <Button>Hover Me</Button>
      </Dropdown>
    ));

    const triggerWrap = container.querySelector(".s-popup-trigger-wrap") as HTMLElement;
    expect(triggerWrap).toBeTruthy();
    expect(container.querySelector(".s-dropdown")).toBeNull();

    // Enter trigger — should respect 150ms default delay
    triggerWrap.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
    vi.advanceTimersByTime(100);
    flush();
    expect(container.querySelector(".s-dropdown")).toBeNull();

    vi.advanceTimersByTime(60);
    flush();
    expect(container.querySelector(".s-dropdown")).toBeTruthy();
    expect(onOpenChange).toHaveBeenCalledWith(true, { source: "trigger" });

    // Leave trigger — should close after default 100ms leave delay
    triggerWrap.dispatchEvent(new MouseEvent("mouseleave", { bubbles: true }));
    vi.advanceTimersByTime(120);
    flush();
    expect(onOpenChange).toHaveBeenCalledWith(false, { source: "trigger" });
  });
});
