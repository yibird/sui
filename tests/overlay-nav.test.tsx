import { describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Anchor,
  Dropdown,
  Image,
  Masonry,
  Menu,
  Pagination,
  Popover,
  Skeleton,
  Tooltip,
  Tour,
  Typography,
} from "@sui";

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

describe("Overlay, Display, Layout & Navigation components", () => {
  it("Tooltip displays role=tooltip content when controlled open", () => {
    const app = mount(() => (
      <Tooltip title="Helpful tip" open classes={{ body: "tt-body" }}>
        <button type="button">Hover me</button>
      </Tooltip>
    ));
    flush();
    const tip = document.body.querySelector('[role="tooltip"]') as HTMLElement;
    expect(tip).toBeTruthy();
    expect(tip.textContent).toContain("Helpful tip");
    expect(tip.querySelector(".tt-body")).toBeTruthy();
    app.dispose();
  });

  it("Popover toggles title and content on click", () => {
    const onOpenChange = vi.fn();
    const app = mount(() => (
      <Popover title="Pop Title" content="Pop Body" trigger="click" onOpenChange={onOpenChange}>
        <button type="button" class="pop-btn">
          Open
        </button>
      </Popover>
    ));
    (app.container.querySelector(".pop-btn") as HTMLButtonElement).click();
    flush();
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(document.body.textContent).toContain("Pop Title");
    expect(document.body.textContent).toContain("Pop Body");
    app.dispose();
  });

  it("Typography renders Text, Title, Paragraph, Link, expandable ellipsis, and edit mode", () => {
    const onChange = vi.fn();
    const app = mount(() => (
      <div>
        <Typography.Title level={2}>Heading</Typography.Title>
        <Typography.Text type="danger" strong>
          Alert
        </Typography.Text>
        <Typography.Link href="https://example.com">Link</Typography.Link>
        <Typography.Paragraph editable={{ onChange }}>Editable</Typography.Paragraph>
        <Typography.Paragraph ellipsis={{ rows: 1, expandable: "collapsible" }}>
          Long paragraph content
        </Typography.Paragraph>
      </div>
    ));
    expect(app.container.querySelector("h2")?.textContent).toContain("Heading");
    expect(app.container.querySelector("a")?.getAttribute("href")).toBe("https://example.com");
    const editBtn = app.container.querySelector(".s-typography-edit") as HTMLButtonElement;
    editBtn.click();
    flush();
    const ta = app.container.querySelector("textarea") as HTMLTextAreaElement;
    expect(ta).toBeTruthy();
    ta.value = "Updated";
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    ta.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenCalledWith("Updated");
    app.dispose();
  });

  it("Skeleton renders loading placeholder and switches to children when loading=false", () => {
    const [loading, setLoading] = createSignal(true);
    const app = mount(() => (
      <Skeleton active avatar loading={loading()} paragraph={{ rows: 4 }}>
        <p class="real-content">Loaded</p>
      </Skeleton>
    ));
    expect(app.container.querySelector(".s-skeleton")).toBeTruthy();
    expect(app.container.querySelectorAll(".s-skeleton-paragraph li").length).toBe(4);
    expect(app.container.querySelector(".real-content")).toBeNull();
    setLoading(false);
    flush();
    expect(app.container.querySelector(".real-content")?.textContent).toBe("Loaded");
    app.dispose();
  });

  it("Image handles fallback on error and opens PreviewGroup lightbox", () => {
    const app = mount(() => (
      <Image.PreviewGroup items={["https://a.test/1.png", "https://a.test/2.png"]}>
        <Image src="https://a.test/1.png" alt="First" fallback="https://a.test/fallback.png" />
      </Image.PreviewGroup>
    ));
    const img = app.container.querySelector("img")!;
    img.dispatchEvent(new Event("error"));
    flush();
    expect(img.getAttribute("src")).toBe("https://a.test/fallback.png");
    img.click();
    flush();
    expect(document.body.querySelector(".s-image-preview-dialog")).toBeTruthy();
    app.dispose();
  });

  it("Tour navigates steps and calls onFinish", () => {
    const onFinish = vi.fn();
    const onClose = vi.fn();
    const app = mount(() => (
      <Tour
        open
        steps={[
          { title: "Step 1", description: "Desc 1" },
          { title: "Step 2", description: "Desc 2" },
        ]}
        onFinish={onFinish}
        onClose={onClose}
      />
    ));
    expect(document.body.textContent).toContain("Step 1");
    const buttons = Array.from(
      document.body.querySelectorAll(".s-tour-buttons button")
    ) as HTMLButtonElement[];
    buttons[buttons.length - 1].click();
    flush();
    expect(document.body.textContent).toContain("Step 2");
    const buttons2 = Array.from(
      document.body.querySelectorAll(".s-tour-buttons button")
    ) as HTMLButtonElement[];
    buttons2[buttons2.length - 1].click();
    flush();
    expect(onFinish).toHaveBeenCalledTimes(1);
    app.dispose();
  });

  it("Masonry renders all items", () => {
    const app = mount(() => (
      <Masonry
        columns={3}
        gutter={16}
        items={[
          { key: 1, data: "A", height: 100, children: <span>Item A</span> },
          { key: 2, data: "B", height: 150, children: <span>Item B</span> },
          { key: 3, data: "C", height: 80, children: <span>Item C</span> },
        ]}
      />
    ));
    expect(app.container.querySelectorAll(".s-masonry-item").length).toBe(3);
    app.dispose();
  });

  it("Anchor renders vertical and horizontal links", () => {
    const app = mount(() => (
      <Anchor
        direction="horizontal"
        items={[
          { key: "1", href: "#sec-1", title: "Section 1" },
          { key: "2", href: "#sec-2", title: "Section 2" },
        ]}
      />
    ));
    expect(app.container.querySelector(".s-anchor-horizontal")).toBeTruthy();
    expect(app.container.querySelectorAll("a").length).toBe(2);
    app.dispose();
  });

  it("Menu handles inline expand, selection, dark theme, and collapsed mode", () => {
    const onSelect = vi.fn();
    const app = mount(() => (
      <Menu
        mode="inline"
        theme="dark"
        defaultOpenKeys={["sub1"]}
        onSelect={onSelect}
        items={[
          { key: "home", label: "Home" },
          {
            key: "sub1",
            label: "Group",
            children: [{ key: "child1", label: "Child 1" }],
          },
        ]}
      />
    ));
    const root = app.container.querySelector(".s-menu")!;
    expect(root.classList.contains("s-menu-dark")).toBe(true);
    const child = app.container.querySelector('[data-menu-key="child1"]') as HTMLElement;
    expect(child).toBeTruthy();
    child.click();
    flush();
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ key: "child1" }));
    expect(child.classList.contains("s-menu-item-selected")).toBe(true);
    app.dispose();
  });

  it("Dropdown reuses Menu component and closes on item click", () => {
    const onClick = vi.fn();
    const onOpenChange = vi.fn();
    const app = mount(() => (
      <Dropdown
        trigger="click"
        onOpenChange={onOpenChange}
        menu={{
          onClick,
          items: [
            { key: "edit", label: "Edit" },
            { key: "del", label: "Delete", danger: true },
          ],
        }}
      >
        <button type="button" class="dd-trigger">
          Actions
        </button>
      </Dropdown>
    ));
    (app.container.querySelector(".dd-trigger") as HTMLButtonElement).click();
    flush();
    const menuEl = document.body.querySelector(".s-dropdown-menu");
    expect(menuEl).toBeTruthy();
    const editItem = menuEl!.querySelector('[data-menu-key="edit"]') as HTMLElement;
    editItem.click();
    flush();
    expect(onClick).toHaveBeenCalledWith(expect.objectContaining({ key: "edit" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false, { source: "menu" });
    app.dispose();
  });

  it("Dropdown.Button renders compact split buttons", () => {
    const app = mount(() => (
      <Dropdown.Button menu={{ items: [{ key: "1", label: "One" }] }}>Submit</Dropdown.Button>
    ));
    expect(app.container.querySelectorAll("button").length).toBe(2);
    app.dispose();
  });

  it("Pagination navigates pages and supports quick jumper", () => {
    const onChange = vi.fn();
    const app = mount(() => (
      <Pagination total={120} defaultCurrent={1} showQuickJumper onChange={onChange} />
    ));
    const page2 = Array.from(app.container.querySelectorAll(".s-pagination-item")).find(
      (el) => el.textContent === "2"
    ) as HTMLButtonElement;
    page2.click();
    flush();
    expect(onChange).toHaveBeenCalledWith(2, 10);

    const jumper = app.container.querySelector(
      ".s-pagination-options-quick-jumper input"
    ) as HTMLInputElement;
    jumper.value = "5";
    jumper.dispatchEvent(new Event("input", { bubbles: true }));
    jumper.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenLastCalledWith(5, 10);
    app.dispose();
  });

  it("Typography ellipsis hides expand button when content does not overflow", () => {
    const app = mount(() => (
      <Typography.Paragraph ellipsis={{ rows: 1, expandable: "collapsible" }}>
        Short text
      </Typography.Paragraph>
    ));
    expect(app.container.querySelector(".s-typography-expand")).toBeNull();
    app.dispose();
  });

  it("Tour renders directional arrow when anchored to a target element", () => {
    const target = document.createElement("button");
    document.body.appendChild(target);
    const app = mount(() => (
      <Tour open steps={[{ title: "Anchored", description: "Has arrow", target: () => target }]} />
    ));
    flush();
    expect(document.body.querySelector(".s-tour-arrow")).toBeTruthy();
    app.dispose();
    target.remove();
  });
});
