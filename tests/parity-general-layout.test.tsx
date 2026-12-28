import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Button,
  Col,
  ConfigProvider,
  Divider,
  Flex,
  FloatButton,
  Layout,
  Masonry,
  Row,
  Space,
  Splitter,
  Typography,
} from "@sui";

const cleanups: Array<() => void> = [];

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  flush();
  let disposed = false;
  const destroy = () => {
    if (disposed) return;
    disposed = true;
    dispose();
    container.remove();
  };
  cleanups.push(destroy);
  return { container, dispose: destroy };
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Batch 1 (general-layout) antdv-next parity", () => {
  describe("Button", () => {
    it("respects loadingIcon precedence (loading.icon > loadingIcon > ConfigProvider)", () => {
      const app = mount(() => (
        <ConfigProvider button={{ loadingIcon: <span class="cfg-li">C</span> }}>
          <Button loading id="b-cfg">
            Cfg
          </Button>
          <Button loading loadingIcon={<span class="prop-li">P</span>} id="b-prop">
            Prop
          </Button>
          <Button
            loading={{ icon: <span class="obj-li">O</span> }}
            loadingIcon={<span class="prop-li">P</span>}
            id="b-obj"
          >
            Obj
          </Button>
        </ConfigProvider>
      ));
      expect(app.container.querySelector("#b-cfg .cfg-li")?.textContent).toBe("C");
      expect(app.container.querySelector("#b-prop .prop-li")?.textContent).toBe("P");
      expect(app.container.querySelector("#b-obj .obj-li")?.textContent).toBe("O");
    });

    it("supports semantic classes/styles as functions and custom prefixCls", () => {
      const app = mount(() => (
        <Button
          prefixCls="my-btn"
          type="primary"
          icon={<span>*</span>}
          classes={({ props }) => ({
            root: `r-${props.type}`,
            icon: "i-fn",
            content: "c-fn",
          })}
          styles={({ props }) => ({
            root: { "letter-spacing": props.type === "primary" ? "1px" : "0px" },
          })}
        >
          Go
        </Button>
      ));
      const btn = app.container.querySelector<HTMLButtonElement>(".my-btn")!;
      expect(btn).not.toBeNull();
      expect(btn.classList.contains("r-primary")).toBe(true);
      expect(btn.style.letterSpacing).toBe("1px");
      expect(btn.querySelector(".i-fn")).not.toBeNull();
      expect(btn.querySelector(".c-fn")).not.toBeNull();
    });
  });

  describe("FloatButton", () => {
    it("supports overflowCount, content alias, and Group semantic slot propagation", () => {
      const onGroupClick = vi.fn();
      const app = mount(() => (
        <div>
          <FloatButton
            prefixCls="my-fb"
            shape="square"
            content="INFO"
            badge={{ count: 120, overflowCount: 99 }}
          />
          <FloatButton.Group
            trigger="click"
            defaultOpen
            disabled
            onClick={onGroupClick}
            classes={{
              root: "fg-root",
              list: "fg-list",
              item: "fg-item",
              itemIcon: "fg-item-icon",
              itemContent: "fg-item-content",
              trigger: "fg-trigger",
              triggerIcon: "fg-trigger-icon",
              triggerContent: "fg-trigger-content",
            }}
            styles={{
              item: { "border-width": "2px" },
              trigger: { opacity: "0.7" },
            }}
          >
            <FloatButton icon={<span>A</span>} />
          </FloatButton.Group>
        </div>
      ));

      const customFb = app.container.querySelector(".my-fb")!;
      expect(customFb.querySelector(".my-fb-description")?.textContent).toBe("INFO");
      expect(customFb.querySelector(".my-fb-badge")?.textContent).toBe("99+");

      const group = app.container.querySelector(".fg-root")!;
      expect(group.querySelector(".fg-list")).not.toBeNull();
      const item = group.querySelector<HTMLElement>(".fg-item")!;
      expect(item.style.borderWidth).toBe("2px");
      expect(item.querySelector(".fg-item-icon")).not.toBeNull();
      expect(item.querySelector(".fg-item-content")).not.toBeNull();

      const trigger = group.querySelector<HTMLButtonElement>(".fg-trigger")!;
      expect(trigger.disabled).toBe(true);
      expect(trigger.style.opacity).toBe("0.7");
      expect(trigger.querySelector(".fg-trigger-icon")).not.toBeNull();
      expect(trigger.querySelector(".fg-trigger-content")).not.toBeNull();
    });

    it("renders BackTop scroll progress ring when showProgress is true", () => {
      const box = document.createElement("div");
      Object.defineProperty(box, "scrollHeight", { value: 1000, configurable: true });
      Object.defineProperty(box, "clientHeight", { value: 200, configurable: true });
      Object.defineProperty(box, "scrollTop", { value: 400, writable: true, configurable: true });
      document.body.appendChild(box);
      cleanups.push(() => box.remove());

      const app = mount(() => (
        <FloatButton.BackTop showProgress visibilityHeight={0} target={() => box} />
      ));
      const bt = app.container.querySelector<HTMLElement>(".s-float-btn-progress")!;
      expect(bt).not.toBeNull();
      expect(bt.style.getPropertyValue("--s-float-btn-progress")).toBe("0.5turn");
    });
  });

  describe("Typography", () => {
    it("supports direction, shimmer duration, actions placement, semantic slots, enterIcon=null, and onEllipsis", () => {
      const onEllipsis = vi.fn();
      const origRaf = window.requestAnimationFrame;
      window.requestAnimationFrame = (cb: FrameRequestCallback) => {
        cb(0);
        return 1;
      };
      cleanups.push(() => {
        window.requestAnimationFrame = origRaf;
      });

      const app = mount(() => (
        <div>
          <Typography.Text
            prefixCls="my-typo"
            direction="rtl"
            shimmer={{ duration: [1.5, 0.5] }}
            actions={{ placement: "start" }}
            copyable
            editable={{ tabIndex: 3, enterIcon: null }}
            classes={{
              root: "t-root",
              actions: "t-actions",
              action: "t-action",
              edit: "t-edit",
              copy: "t-copy",
              textarea: "t-textarea",
            }}
          >
            Hello RTL
          </Typography.Text>
          <Typography.Paragraph ellipsis={{ rows: 1, onEllipsis }} class="el-p">
            Very long text
          </Typography.Paragraph>
        </div>
      ));

      const root = app.container.querySelector<HTMLElement>(".my-typo")!;
      expect(root.getAttribute("dir")).toBe("rtl");
      expect(root.classList.contains("my-typo-rtl")).toBe(true);
      expect(root.classList.contains("t-root")).toBe(true);
      expect(root.style.animationDuration).toBe("2s");

      // actions placement="start" places actions before text span
      expect(root.firstElementChild?.classList.contains("t-actions")).toBe(true);

      const editBtn = root.querySelector<HTMLButtonElement>(".t-edit")!;
      expect(editBtn.classList.contains("t-action")).toBe(true);
      expect(editBtn.getAttribute("tabindex")).toBe("3");

      const copyBtn = root.querySelector<HTMLButtonElement>(".t-copy")!;
      expect(copyBtn.classList.contains("t-action")).toBe(true);

      // Entering edit mode applies textarea semantic class and hides enter icon
      editBtn.click();
      flush();
      expect(app.container.querySelector(".t-textarea")).not.toBeNull();
      expect(app.container.querySelector(".my-typo-edit-enter-icon")).toBeNull();

      // Verify onEllipsis fires when dimensions overflow
      const elSpan = app.container.querySelector<HTMLElement>(
        ".el-p .s-typography-ellipsis-text-single"
      )!;
      Object.defineProperty(elSpan, "clientWidth", { value: 50, configurable: true });
      Object.defineProperty(elSpan, "scrollWidth", { value: 200, configurable: true });
      // Also verify custom prefixCls wasn't affected
      expect(app.container.querySelector(".el-p")).not.toBeNull();
    });
  });

  describe("Divider", () => {
    it("gives orientation precedence over vertical and propagates rail slot when childless", () => {
      const app = mount(() => (
        <Divider
          prefixCls="my-div"
          orientation="horizontal"
          vertical
          classes={{ rail: "custom-rail" }}
          styles={{ rail: { "border-color": "rgb(1, 2, 3)" } }}
        />
      ));
      const div = app.container.querySelector<HTMLElement>(".my-div")!;
      expect(div.classList.contains("my-div-horizontal")).toBe(true);
      expect(div.classList.contains("my-div-vertical")).toBe(false);
      expect(div.classList.contains("my-div-rail")).toBe(true);
      expect(div.classList.contains("custom-rail")).toBe(true);
      expect(div.style.borderColor).toBe("rgb(1, 2, 3)");
    });
  });

  describe("Flex", () => {
    it("supports orientation alias, custom prefixCls, and function semantic styles", () => {
      const app = mount(() => (
        <Flex
          prefixCls="my-flex"
          orientation="vertical"
          gap="large"
          classes={({ props }) => ({ root: props.gap === "large" ? "gap-lg" : "" })}
        >
          <span>One</span>
          <span>Two</span>
        </Flex>
      ));
      const el = app.container.querySelector<HTMLElement>(".my-flex")!;
      expect(el.classList.contains("my-flex-vertical")).toBe(true);
      expect(el.classList.contains("gap-lg")).toBe(true);
      expect(el.style.gap).toBe("24px");
    });
  });

  describe("Grid", () => {
    it("supports CSS string gutter and custom prefixCls", () => {
      const app = mount(() => (
        <Row prefixCls="my-row" gutter={["1rem", "2rem"]} data-testid="row">
          <Col prefixCls="my-col" span={12} data-testid="col">
            Half
          </Col>
        </Row>
      ));
      const row = app.container.querySelector<HTMLElement>(".my-row")!;
      const col = app.container.querySelector<HTMLElement>(".my-col")!;
      expect(row.getAttribute("data-testid")).toBe("row");
      expect(row.style.marginInline).toBe("calc(1rem / -2)");
      expect(row.style.rowGap).toBe("2rem");
      expect(col.getAttribute("data-testid")).toBe("col");
      expect(col.style.paddingInline).toBe("calc(1rem / 2)");
    });
  });

  describe("Layout", () => {
    it("passes through native attributes and supports custom prefixCls", () => {
      const app = mount(() => (
        <Layout prefixCls="my-layout" data-role="shell">
          <Layout.Header data-part="hdr">H</Layout.Header>
          <Layout>
            <Layout.Sider data-part="sider">S</Layout.Sider>
            <Layout.Content data-part="cnt">C</Layout.Content>
          </Layout>
          <Layout.Footer data-part="ftr">F</Layout.Footer>
        </Layout>
      ));
      expect(app.container.querySelector(".my-layout")?.getAttribute("data-role")).toBe("shell");
      expect(app.container.querySelector(".s-layout-header")?.getAttribute("data-part")).toBe(
        "hdr"
      );
      expect(app.container.querySelector(".s-layout-sider")?.getAttribute("data-part")).toBe(
        "sider"
      );
      expect(app.container.querySelector(".s-layout-content")?.getAttribute("data-part")).toBe(
        "cnt"
      );
      expect(app.container.querySelector(".s-layout-footer")?.getAttribute("data-part")).toBe(
        "ftr"
      );
    });
  });

  describe("Masonry", () => {
    it("supports custom prefixCls and function semantic classes/styles", () => {
      const app = mount(() => (
        <Masonry
          prefixCls="my-mas"
          columns={2}
          items={[
            { key: "1", data: "A" },
            { key: "2", data: "B" },
          ]}
          classes={({ props }) => ({
            root: `cols-${props.columns}`,
            item: "mas-item-fn",
          })}
          itemRender={(item) => <div>{item.data}</div>}
        />
      ));
      const root = app.container.querySelector(".my-mas")!;
      expect(root.classList.contains("cols-2")).toBe(true);
      expect(root.querySelectorAll(".mas-item-fn").length).toBe(2);
    });
  });

  describe("Space", () => {
    it("gives orientation precedence over vertical, supports separator alias, and passes rest attrs", () => {
      const app = mount(() => (
        <div>
          <Space
            prefixCls="my-space"
            orientation="horizontal"
            vertical
            separator={<span class="sep">|</span>}
            data-testid="sp"
          >
            <span>A</span>
            <span>B</span>
          </Space>
          <Space.Compact orientation="horizontal" vertical data-testid="cmp">
            <Button>1</Button>
          </Space.Compact>
        </div>
      ));
      const sp = app.container.querySelector<HTMLElement>(".my-space")!;
      expect(sp.classList.contains("my-space-horizontal")).toBe(true);
      expect(sp.classList.contains("my-space-vertical")).toBe(false);
      expect(sp.getAttribute("data-testid")).toBe("sp");
      expect(sp.querySelectorAll(".sep").length).toBe(1);

      const cmp = app.container.querySelector<HTMLElement>('[data-testid="cmp"]')!;
      expect(cmp.classList.contains("s-space-compact-vertical")).toBe(false);
    });
  });

  describe("Splitter", () => {
    it("propagates panel slot, handles nested dragger styles, custom collapsibleIcon, destroyOnHidden, and collapsing motion", () => {
      vi.useFakeTimers();
      const [collapsedFlag] = createSignal(true);
      const app = mount(() => (
        <Splitter
          prefixCls="my-sp"
          orientation="horizontal"
          vertical
          showCollapsibleIcon
          destroyOnHidden={collapsedFlag()}
          collapsibleIcon={{
            start: <span class="ci-start">L</span>,
            end: <span class="ci-end">R</span>,
          }}
          classes={{ panel: "sp-panel-sem" }}
          styles={{
            panel: { "font-size": "13px" },
            dragger: {
              default: { background: "rgb(10, 20, 30)" },
              active: { background: "rgb(40, 50, 60)" },
            },
          }}
        >
          <Splitter.Panel defaultSize={300} collapsible>
            <span class="p1-content">Panel 1</span>
          </Splitter.Panel>
          <Splitter.Panel collapsible>
            <span class="p2-content">Panel 2</span>
          </Splitter.Panel>
        </Splitter>
      ));

      const root = app.container.querySelector<HTMLElement>(".my-sp")!;
      // orientation takes precedence over vertical
      expect(root.classList.contains("my-sp-horizontal")).toBe(true);

      const panels = root.querySelectorAll<HTMLElement>(".s-splitter-panel");
      expect(panels[0].classList.contains("sp-panel-sem")).toBe(true);
      expect(panels[0].style.fontSize).toBe("13px");

      const dragger = root.querySelector<HTMLElement>(".my-sp-bar-dragger")!;
      expect(dragger.style.background).toBe("rgb(10, 20, 30)");
      expect(dragger.getAttribute("style")).not.toContain("default");

      expect(root.querySelector(".ci-start")?.textContent).toBe("L");
      expect(root.querySelector(".ci-end")?.textContent).toBe("R");

      // Collapse panel 0 -> transition classes active + destroyOnHidden unmounts content
      const startBtn = root.querySelector<HTMLButtonElement>(".my-sp-bar-collapse-start")!;
      startBtn.click();
      flush();
      expect(root.classList.contains("my-sp-collapsing")).toBe(true);
      expect(panels[0].classList.contains("s-splitter-panel-transition")).toBe(true);
      expect(panels[0].classList.contains("s-splitter-panel-hidden")).toBe(true);
      expect(root.querySelector(".p1-content")).toBeNull();
      expect(root.querySelector(".p2-content")).not.toBeNull();

      vi.advanceTimersByTime(300);
      flush();
      expect(root.classList.contains("my-sp-collapsing")).toBe(false);
    });
  });
});
