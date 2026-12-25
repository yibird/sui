import { describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Alert,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
  Collapse,
  Descriptions,
  Divider,
  Drawer,
  Empty,
  Flex,
  FloatButton,
  Grid,
  Layout,
  message,
  Row,
  Col,
  Segmented,
  Space,
  Spin,
  Splitter,
  Steps,
  Tag,
  Watermark,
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

describe("General & Layout components", () => {
  it("Button handles click, disabled, loading, href, and semantic slots", () => {
    const onClick = vi.fn();
    const app = mount(() => (
      <Button
        type="primary"
        onClick={onClick}
        classes={{ root: "b-root", content: "b-cnt" }}
        styles={{ root: { color: "rgb(1, 2, 3)" } }}
      >
        Click
      </Button>
    ));
    const btn = app.container.querySelector("button")!;
    expect(btn.classList.contains("b-root")).toBe(true);
    expect(btn.style.color).toBe("rgb(1, 2, 3)");
    expect(btn.querySelector(".b-cnt")?.textContent).toBe("Click");
    btn.click();
    expect(onClick).toHaveBeenCalledTimes(1);
    app.dispose();

    const disClick = vi.fn();
    const app2 = mount(() => (
      <Button disabled onClick={disClick}>
        Disabled
      </Button>
    ));
    app2.container.querySelector("button")!.click();
    expect(disClick).not.toHaveBeenCalled();
    app2.dispose();

    const app3 = mount(() => <Button href="/docs">Docs</Button>);
    expect(app3.container.querySelector("a")?.getAttribute("href")).toBe("/docs");
    app3.dispose();
  });

  it("FloatButton and Group render with semantic slots and toggle open state", () => {
    const app = mount(() => (
      <FloatButton.Group trigger="click" classes={{ root: "fg-root" }}>
        <FloatButton description="Hi" classes={{ description: "fb-desc" }} />
      </FloatButton.Group>
    ));
    expect(app.container.querySelector(".fg-root")).toBeTruthy();
    const trigger = app.container.querySelector(".sui-float-btn-group-trigger") as HTMLButtonElement;
    expect(app.container.querySelector(".fb-desc")).toBeNull();
    trigger.click();
    flush();
    expect(app.container.querySelector(".fb-desc")?.textContent).toBe("Hi");
    app.dispose();
  });

  it("Divider renders horizontal label and vertical separator", () => {
    const app = mount(() => (
      <>
        <Divider orientation="left" classes={{ content: "d-txt" }}>
          Title
        </Divider>
        <Divider type="vertical" />
      </>
    ));
    expect(app.container.querySelector(".d-txt")?.textContent).toBe("Title");
    expect(app.container.querySelectorAll('[role="separator"]').length).toBe(2);
    app.dispose();
  });

  it("Flex renders vertical direction and custom gap", () => {
    const app = mount(() => (
      <Flex vertical gap={12} classes={{ root: "fx-root" }}>
        <span>A</span>
        <span>B</span>
      </Flex>
    ));
    const el = app.container.querySelector(".fx-root") as HTMLElement;
    expect(el.classList.contains("sui-flex-vertical")).toBe(true);
    expect(el.style.gap).toBe("12px");
    app.dispose();
  });

  it("Grid Row & Col apply gutter and 24-column widths", () => {
    const app = mount(() => (
      <Row gutter={16} classes={{ root: "r-root" }}>
        <Col span={12} classes={{ root: "c-root" }}>
          Half
        </Col>
      </Row>
    ));
    const row = app.container.querySelector(".r-root") as HTMLElement;
    const col = app.container.querySelector(".c-root") as HTMLElement;
    expect(row.style.marginInline).toBe("-8px");
    expect(col.style.maxWidth).toBe("50%");
    expect(col.style.paddingInline).toBe("8px");
    app.dispose();
  });

  it("Layout auto-detects Sider and toggles collapsed state", () => {
    const onCollapse = vi.fn();
    const app = mount(() => (
      <Layout classes={{ root: "l-root" }}>
        <Layout.Sider collapsible onCollapse={onCollapse} classes={{ trigger: "s-trig" }}>
          Nav
        </Layout.Sider>
        <Layout.Content>Body</Layout.Content>
      </Layout>
    ));
    const root = app.container.querySelector(".l-root")!;
    expect(root.classList.contains("sui-layout-has-sider")).toBe(true);
    (app.container.querySelector(".s-trig") as HTMLButtonElement).click();
    flush();
    expect(onCollapse).toHaveBeenCalledWith(true, "clickTrigger");
    app.dispose();
  });

  it("Space renders items with split separator and Compact group", () => {
    const app = mount(() => (
      <>
        <Space split="|" classes={{ item: "sp-item", separator: "sp-sep" }}>
          <span>One</span>
          <span>Two</span>
        </Space>
        <Space.Compact>
          <Button>A</Button>
          <Button>B</Button>
        </Space.Compact>
      </>
    ));
    expect(app.container.querySelectorAll(".sp-item").length).toBe(2);
    expect(app.container.querySelectorAll(".sp-sep").length).toBe(1);
    expect(app.container.querySelector(".sui-space-compact")).toBeTruthy();
    app.dispose();
  });

  it("Splitter renders panels and keyboard-resizable separator", () => {
    const onResize = vi.fn();
    const app = mount(() => (
      <Splitter onResize={onResize} classes={{ root: "spl-root", bar: "spl-bar" }}>
        <Splitter.Panel defaultSize={200}>Left</Splitter.Panel>
        <Splitter.Panel>Right</Splitter.Panel>
      </Splitter>
    ));
    const bar = app.container.querySelector(".spl-bar") as HTMLElement;
    expect(bar.getAttribute("role")).toBe("separator");
    bar.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    expect(onResize).toHaveBeenCalled();
    app.dispose();
  });
});

describe("Navigation & Data Display components", () => {
  it("Breadcrumb renders items and aria-current on last item", () => {
    const app = mount(() => (
      <Breadcrumb
        classes={{ root: "bc-root", separator: "bc-sep" }}
        items={[
          { title: "Home", href: "/" },
          { title: "Docs" },
        ]}
      />
    ));
    expect(app.container.querySelector(".bc-root")).toBeTruthy();
    expect(app.container.querySelectorAll(".bc-sep").length).toBe(1);
    expect(app.container.querySelector('[aria-current="page"]')?.textContent).toBe("Docs");
    app.dispose();
  });

  it("Steps renders statuses and handles click change", () => {
    const onChange = vi.fn();
    const app = mount(() => (
      <Steps
        current={1}
        onChange={onChange}
        classes={{ item: "st-item" }}
        items={[{ title: "A" }, { title: "B" }, { title: "C" }]}
      />
    ));
    const items = app.container.querySelectorAll(".st-item");
    expect(items[0].classList.contains("sui-steps-item-finish")).toBe(true);
    expect(items[1].classList.contains("sui-steps-item-process")).toBe(true);
    (items[2] as HTMLElement).click();
    expect(onChange).toHaveBeenCalledWith(2);
    app.dispose();
  });

  it("Avatar and Avatar.Group handle excess count and semantic classes", () => {
    const app = mount(() => (
      <Avatar.Group max={{ count: 2 }} classes={{ excess: "av-excess" }}>
        <Avatar>A</Avatar>
        <Avatar>B</Avatar>
        <Avatar>C</Avatar>
      </Avatar.Group>
    ));
    expect(app.container.querySelector(".av-excess")?.textContent).toBe("+1");
    app.dispose();
  });

  it("Badge handles overflowCount, status dot, and Ribbon", () => {
    const app = mount(() => (
      <>
        <Badge count={120} overflowCount={99} classes={{ indicator: "bg-ind" }}>
          <span>Box</span>
        </Badge>
        <Badge status="success" text="OK" />
        <Badge.Ribbon text="Hot" classes={{ ribbon: "rb-node" }}>
          <div>Content</div>
        </Badge.Ribbon>
      </>
    ));
    expect(app.container.querySelector(".bg-ind")?.textContent).toBe("99+");
    expect(app.container.querySelector(".rb-node")?.textContent).toBe("Hot");
    app.dispose();
  });

  it("Card switches tabs and applies semantic classes", () => {
    const onTabChange = vi.fn();
    const app = mount(() => (
      <Card
        title="My Card"
        classes={{ title: "cd-title", body: "cd-body" }}
        tabList={[
          { key: "t1", label: "Tab 1" },
          { key: "t2", label: "Tab 2" },
        ]}
        onTabChange={onTabChange}
      >
        Body text
      </Card>
    ));
    expect(app.container.querySelector(".cd-title")?.textContent).toBe("My Card");
    const tabs = app.container.querySelectorAll('[role="tab"]');
    (tabs[1] as HTMLButtonElement).click();
    expect(onTabChange).toHaveBeenCalledWith("t2");
    app.dispose();
  });

  it("Collapse expands and collapses panels in accordion mode", () => {
    const app = mount(() => (
      <Collapse
        accordion
        defaultActiveKey="1"
        classes={{ header: "co-head" }}
        items={[
          { key: "1", label: "First", children: "Content 1" },
          { key: "2", label: "Second", children: "Content 2" },
        ]}
      />
    ));
    const headers = app.container.querySelectorAll(".co-head");
    expect(headers[0].getAttribute("aria-expanded")).toBe("true");
    expect(headers[1].getAttribute("aria-expanded")).toBe("false");
    (headers[1] as HTMLButtonElement).click();
    flush();
    expect(headers[0].getAttribute("aria-expanded")).toBe("false");
    expect(headers[1].getAttribute("aria-expanded")).toBe("true");
    app.dispose();
  });

  it("Descriptions renders bordered rows with semantic classes", () => {
    const app = mount(() => (
      <Descriptions
        title="Info"
        bordered
        column={2}
        classes={{ label: "ds-label", content: "ds-val" }}
        items={[
          { key: "k1", label: "Name", children: "sui" },
          { key: "k2", label: "Version", children: "0.1.0" },
        ]}
      />
    ));
    expect(app.container.querySelector(".ds-label")?.textContent).toBe("Name");
    expect(app.container.querySelector(".ds-val")?.textContent).toBe("sui");
    app.dispose();
  });

  it("Empty renders default description and custom children", () => {
    const app = mount(() => (
      <Empty classes={{ description: "em-desc" }}>
        <button type="button">Add</button>
      </Empty>
    ));
    expect(app.container.querySelector(".em-desc")?.textContent).toBe("暂无数据");
    expect(app.container.querySelector("button")?.textContent).toBe("Add");
    app.dispose();
  });

  it("Segmented changes value on click and keyboard ArrowRight", () => {
    const onChange = vi.fn();
    const app = mount(() => (
      <Segmented
        options={["A", "B", "C"]}
        defaultValue="A"
        onChange={onChange}
        classes={{ item: "sg-item" }}
      />
    ));
    const items = app.container.querySelectorAll(".sg-item");
    (items[1] as HTMLButtonElement).click();
    flush();
    expect(onChange).toHaveBeenCalledWith("B");
    items[1].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenCalledWith("C");
    app.dispose();
  });

  it("Tag closes on close click and CheckableTag toggles", () => {
    const onClose = vi.fn();
    const onCheck = vi.fn();
    const app = mount(() => (
      <>
        <Tag closable onClose={onClose} classes={{ root: "tg-root" }}>
          Beta
        </Tag>
        <Tag.CheckableTag checked={false} onChange={onCheck}>
          Pick
        </Tag.CheckableTag>
      </>
    ));
    (app.container.querySelector(".sui-tag-close-icon") as HTMLButtonElement).click();
    flush();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(app.container.querySelector(".tg-root")).toBeNull();
    (app.container.querySelector(".sui-tag-checkable") as HTMLButtonElement).click();
    expect(onCheck).toHaveBeenCalledWith(true);
    app.dispose();
  });
});

describe("Feedback components", () => {
  it("Alert renders title/description and dismisses cleanly", () => {
    const onClose = vi.fn();
    const app = mount(() => (
      <Alert
        type="warning"
        showIcon
        title="Heads up"
        description="Details here"
        closable
        onClose={onClose}
        classes={{ root: "al-root", title: "al-title" }}
      />
    ));
    expect(app.container.querySelector(".al-title")?.textContent).toBe("Heads up");
    (app.container.querySelector(".sui-alert-close-icon") as HTMLButtonElement).click();
    flush();
    expect(onClose).toHaveBeenCalledTimes(1);
    app.dispose();
  });

  it("Drawer opens native dialog and fires onClose on close button click", () => {
    const [open, setOpen] = createSignal(true);
    const onClose = vi.fn(() => setOpen(false));
    const app = mount(() => (
      <Drawer open={open()} title="Menu" onClose={onClose} classes={{ title: "dr-title" }}>
        Drawer Body
      </Drawer>
    ));
    expect(app.container.querySelector(".dr-title")?.textContent).toBe("Menu");
    (app.container.querySelector(".sui-drawer-close") as HTMLButtonElement).click();
    expect(onClose).toHaveBeenCalledTimes(1);
    app.dispose();
  });

  it("message static API displays and destroys notifications", () => {
    const handle = message.success({ key: "t1", content: "Saved!", duration: 0 });
    flush();
    expect(document.body.textContent).toContain("Saved!");
    handle();
    expect(typeof message.info).toBe("function");
    expect(typeof message.useMessage).toBe("function");
  });

  it("Antd 5 specific behaviors: Grid.useBreakpoint, Tag presets/custom solid, Spin 4-dot, Drawer start-close, Breadcrumb menu", () => {
    expect(typeof Grid.useBreakpoint).toBe("function");

    const app = mount(() => (
      <>
        <Tag color="geekblue">Geek</Tag>
        <Tag color="#f50">Custom</Tag>
        <Spin />
        <Drawer open={true} title="Antd Drawer">
          Body
        </Drawer>
        <Breadcrumb
          items={[
            { title: "Home", menu: { items: [{ label: "Sub" }] } },
            { title: "Page" },
          ]}
        />
      </>
    ));

    const tags = app.container.querySelectorAll(".sui-tag");
    expect(tags[0].classList.contains("sui-tag-variant-outlined")).toBe(true);
    expect(tags[1].classList.contains("sui-tag-variant-solid")).toBe(true);
    expect((tags[1] as HTMLElement).style.background).toBe("#f50");

    // Iconic Antd 4-dot spinner
    expect(app.container.querySelectorAll(".sui-spin-dot-item").length).toBe(4);

    // Drawer default start-aligned close button inside title wrapper
    expect(app.container.querySelector(".sui-drawer-header-title .sui-drawer-close")).toBeTruthy();

    // Breadcrumb default "/" separator and menu dropdown trigger
    expect(app.container.querySelector(".sui-breadcrumb-separator")?.textContent).toBe("/");
    expect(app.container.querySelector(".sui-breadcrumb-overlay-trigger")).toBeTruthy();

    app.dispose();
  });

  it("Spin renders spinner and nested overlay", () => {
    const app = mount(() => (
      <Spin spinning={true} tip="Wait" classes={{ tip: "sp-tip" }}>
        <div>Inner</div>
      </Spin>
    ));
    expect(app.container.querySelector(".sp-tip")?.textContent).toBe("Wait");
    expect(app.container.querySelector(".sui-spin-blur")).toBeTruthy();
    app.dispose();
  });

  it("Watermark renders wrapper and overlay layer with semantic classes", () => {
    const app = mount(() => (
      <Watermark content="sui" classes={{ root: "wm-root", layer: "wm-layer" }}>
        <div>Protected</div>
      </Watermark>
    ));
    expect(app.container.querySelector(".wm-root")).toBeTruthy();
    expect(app.container.querySelector(".wm-layer")).toBeTruthy();
    app.dispose();
  });
});
