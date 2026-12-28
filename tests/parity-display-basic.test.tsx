import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Avatar,
  Badge,
  Card,
  Carousel,
  Collapse,
  ConfigProvider,
  Descriptions,
  Empty,
  Image,
  Listy,
  QRCode,
  Segmented,
  type CarouselRef,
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
  return { container, destroy };
}

afterEach(() => {
  while (cleanups.length) cleanups.pop()?.();
});

describe("Batch 5 Parity: Avatar", () => {
  it("supports onClick, custom element src, size classes, and custom prefixCls", () => {
    const onClick = vi.fn();
    const { container } = mount(() => (
      <Avatar
        prefixCls="my-av"
        size="large"
        shape="square"
        src={<span class="custom-img">IMG</span>}
        aria-label="User avatar"
        onClick={onClick}
      />
    ));
    const el = container.querySelector(".my-av") as HTMLSpanElement;
    expect(el).toBeTruthy();
    expect(el.classList.contains("my-av-lg")).toBe(true);
    expect(el.classList.contains("my-av-square")).toBe(true);
    expect(el.classList.contains("my-av-image")).toBe(true);
    expect(el.getAttribute("aria-label")).toBe("User avatar");
    expect(el.querySelector(".custom-img")).toBeTruthy();
    el.click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("supports ConfigProvider componentSize fallback and Avatar.Group RTL + prefixCls", () => {
    const { container } = mount(() => (
      <ConfigProvider direction="rtl" componentSize="small">
        <Avatar.Group prefixCls="grp-av" max={{ count: 1 }}>
          <Avatar>A</Avatar>
          <Avatar>B</Avatar>
        </Avatar.Group>
      </ConfigProvider>
    ));
    const group = container.querySelector(".grp-av-group");
    expect(group?.classList.contains("grp-av-group-rtl")).toBe(true);
    const av = container.querySelector(".grp-av");
    expect(av?.classList.contains("grp-av-sm")).toBe(true);
  });
});

describe("Batch 5 Parity: Badge & Ribbon", () => {
  it("supports scrollNumberPrefixCls, title=false, string offsets, preset color class, and RTL", () => {
    const { container } = mount(() => (
      <ConfigProvider direction="rtl">
        <Badge
          prefixCls="my-badge"
          scrollNumberPrefixCls="my-scroll"
          count={12}
          color="blue"
          size="small"
          offset={["10px", "2rem"]}
          title={false}
          classes={({ props }) => ({ indicator: props.dot ? "is-dot" : "is-count" })}
          styles={{ indicator: { opacity: 0.9 } }}
        >
          <button type="button">Inbox</button>
        </Badge>
      </ConfigProvider>
    ));
    const root = container.querySelector(".my-badge") as HTMLElement;
    expect(root.classList.contains("my-badge-rtl")).toBe(true);
    const sup = root.querySelector("sup") as HTMLElement;
    expect(sup.classList.contains("my-badge-count-sm")).toBe(true);
    expect(sup.classList.contains("my-badge-color-blue")).toBe(true);
    expect(sup.classList.contains("is-count")).toBe(true);
    expect(sup.hasAttribute("title")).toBe(false);
    expect(sup.querySelector(".my-scroll")).toBeTruthy();
    expect(sup.style.marginTop).toBe("2rem");
  });

  it("supports Ribbon indicator semantic slot, ConfigProvider ribbon config, and prefixCls", () => {
    const { container } = mount(() => (
      <ConfigProvider direction="rtl" ribbon={{ classes: { indicator: "cfg-rib" } }}>
        <Badge.Ribbon
          prefixCls="my-rib"
          text="HOT"
          color="red"
          classes={{ indicator: "prop-rib", content: "prop-content" }}
        >
          <div>Card</div>
        </Badge.Ribbon>
      </ConfigProvider>
    ));
    const rib = container.querySelector(".my-rib") as HTMLElement;
    expect(rib.classList.contains("cfg-rib")).toBe(true);
    expect(rib.classList.contains("prop-rib")).toBe(true);
    expect(rib.classList.contains("my-rib-rtl")).toBe(true);
    expect(rib.classList.contains("my-rib-color-red")).toBe(true);
    expect(container.querySelector(".prop-content")).toBeTruthy();
  });
});

describe("Batch 5 Parity: Card", () => {
  it("supports id, headStyle/bodyStyle, tab.tab alias, tabProps.onTabClick, and semantic function", () => {
    const onTabClick = vi.fn();
    const { container } = mount(() => (
      <ConfigProvider direction="rtl">
        <Card
          id="card-1"
          prefixCls="my-card"
          title="Hello"
          loading
          headStyle={{ color: "red" }}
          bodyStyle={{ padding: "8px" }}
          tabList={[
            { key: "a", tab: "Tab A" },
            { key: "b", label: "Tab B" },
          ]}
          tabProps={{ onTabClick }}
          classes={({ props }) => ({ root: props.loading ? "is-loading" : "idle" })}
        >
          Body
        </Card>
      </ConfigProvider>
    ));
    const root = container.querySelector("#card-1") as HTMLElement;
    expect(root.classList.contains("my-card")).toBe(true);
    expect(root.classList.contains("my-card-bordered")).toBe(true);
    expect(root.classList.contains("my-card-loading")).toBe(true);
    expect(root.classList.contains("my-card-contain-tabs")).toBe(true);
    expect(root.classList.contains("my-card-rtl")).toBe(true);
    expect(root.classList.contains("is-loading")).toBe(true);
    expect((root.querySelector(".my-card-head") as HTMLElement).style.color).toBe("red");
    expect((root.querySelector(".my-card-body") as HTMLElement).style.padding).toBe("8px");
    const tabs = root.querySelectorAll('[role="tab"]');
    expect(tabs[0].textContent).toBe("Tab A");
    (tabs[1] as HTMLButtonElement).click();
    flush();
    expect(onTabClick).toHaveBeenCalledWith("b");
  });
});

describe("Batch 5 Parity: Carousel", () => {
  it("supports id, vertical, dots.class, slickGoTo, and ref.nativeElement", () => {
    let api: CarouselRef | undefined;
    const [target, setTarget] = createSignal(0);
    const { container } = mount(() => (
      <Carousel
        id="hero-carousel"
        prefixCls="my-car"
        vertical
        dots={{ class: "custom-dots" }}
        slickGoTo={target()}
        ref={(r) => {
          api = r;
        }}
      >
        <div>Slide 1</div>
        <div>Slide 2</div>
        <div>Slide 3</div>
      </Carousel>
    ));
    const root = container.querySelector("#hero-carousel") as HTMLElement;
    expect(root.classList.contains("my-car-vertical")).toBe(true);
    expect(root.querySelector(".custom-dots")).toBeTruthy();
    expect(api?.nativeElement).toBe(root);
    setTarget(2);
    flush();
    const active = root.querySelector(".my-car-slide-active");
    expect(active?.textContent).toBe("Slide 3");
  });
});

describe("Batch 5 Parity: Collapse", () => {
  it("supports content, labelRender, contentRender, forceRender, and icon-placement class", () => {
    const { container } = mount(() => (
      <ConfigProvider direction="rtl">
        <Collapse
          prefixCls="my-col"
          expandIconPlacement="end"
          destroyOnHidden
          items={[
            { key: "1", label: "One", content: "Content 1", forceRender: true },
            { key: "2", label: "Two", content: "Content 2" },
          ]}
          labelRender={({ item, index }) => <span>{`${index}:${item.label}`}</span>}
          contentRender={({ item }) => <span class="rendered-body">{item.content}</span>}
        />
      </ConfigProvider>
    ));
    const root = container.querySelector(".my-col") as HTMLElement;
    expect(root.classList.contains("my-col-icon-placement-end")).toBe(true);
    expect(root.classList.contains("my-col-rtl")).toBe(true);
    expect(root.textContent).toContain("0:One");
    expect(root.querySelectorAll(".rendered-body").length).toBe(1);
    expect(root.querySelector(".rendered-body")?.textContent).toBe("Content 1");
  });
});

describe("Batch 5 Parity: Descriptions", () => {
  it("supports id, content alias, labelRender, contentRender, medium class, and RTL", () => {
    const { container } = mount(() => (
      <ConfigProvider direction="rtl">
        <Descriptions
          id="desc-box"
          prefixCls="my-desc"
          size="middle"
          bordered
          items={[
            { key: "1", label: "Env", content: "Prod" },
            { key: "2", label: "Ver", content: "6.0", span: "filled" },
          ]}
          labelRender={({ value }) => <strong class="lbl">{value}</strong>}
          contentRender={({ value, index }) => <em class="val">{`${index}=${value}`}</em>}
        />
      </ConfigProvider>
    ));
    const root = container.querySelector("#desc-box") as HTMLElement;
    expect(root.classList.contains("my-desc-medium")).toBe(true);
    expect(root.classList.contains("my-desc-rtl")).toBe(true);
    expect(root.querySelector(".lbl")?.textContent).toBe("Env");
    expect(root.querySelector(".val")?.textContent).toBe("0=Prod");
  });
});

describe("Batch 5 Parity: Empty", () => {
  it("supports normal alias class, RTL, draggable=false on img, and prefixCls", () => {
    const { container } = mount(() => (
      <ConfigProvider direction="rtl">
        <Empty
          prefixCls="my-empty"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          classes={({ props }) => ({ root: props.description ? "has-desc" : "no-desc" })}
          description="Nothing here"
        />
      </ConfigProvider>
    ));
    const root = container.querySelector(".my-empty") as HTMLElement;
    expect(root.classList.contains("my-empty-simple")).toBe(true);
    expect(root.classList.contains("my-empty-normal")).toBe(true);
    expect(root.classList.contains("my-empty-rtl")).toBe(true);
    expect(root.classList.contains("has-desc")).toBe(true);

    const imgWrap = mount(() => <Empty image="https://example.com/empty.png" />);
    const img = imgWrap.container.querySelector("img") as HTMLImageElement;
    expect(img.getAttribute("draggable")).toBe("false");
  });
});

describe("Batch 5 Parity: Image", () => {
  it("supports nested popup semantic slots, actionsRender, imageRender, cover, onTransform, wheel=false", () => {
    const onTransform = vi.fn();
    const { container } = mount(() => (
      <Image
        prefixCls="my-img"
        rootClassName="legacy-root"
        wrapperStyle={{ border: "1px solid red" }}
        src="https://example.com/a.png"
        classes={{
          root: "img-root",
          popup: {
            root: "p-root",
            mask: "p-mask",
            body: "p-body",
            footer: "p-footer",
            actions: "p-actions",
            close: "p-close",
          },
        }}
        styles={{
          popup: {
            actions: { opacity: 0.8 },
          },
        }}
        preview={{
          open: true,
          mask: { blur: true },
          cover: <span class="custom-cover">Zoom</span>,
          wheel: false,
          onTransform,
          imageRender: (node) => <div class="custom-img-wrap">{node}</div>,
          actionsRender: (orig, { actions }) => (
            <div class="custom-actions-wrap">
              {orig}
              <button type="button" class="rot-btn" onClick={() => actions.onRotateRight()}>
                Rot
              </button>
            </div>
          ),
        }}
      />
    ));
    const root = container.querySelector(".my-img") as HTMLElement;
    expect(root.classList.contains("legacy-root")).toBe(true);
    expect(root.classList.contains("img-root")).toBe(true);
    expect(root.style.border).toBe("1px solid red");
    expect(root.querySelector(".custom-cover")).toBeTruthy();

    const dialog = container.querySelector("dialog") as HTMLDialogElement;
    expect(dialog.classList.contains("p-root")).toBe(true);
    expect(dialog.classList.contains("p-mask")).toBe(true);
    expect(dialog.classList.contains("my-img-preview-mask-blur")).toBe(true);
    expect(dialog.querySelector(".p-body")).toBeTruthy();
    expect(dialog.querySelector(".p-footer")).toBeTruthy();
    expect(dialog.querySelector(".p-actions")).toBeTruthy();
    expect(dialog.querySelector(".p-close")).toBeTruthy();
    expect(dialog.querySelector(".custom-img-wrap")).toBeTruthy();
    expect((dialog.querySelector(".p-actions") as HTMLElement).style.opacity).toBe("0.8");

    (dialog.querySelector(".rot-btn") as HTMLButtonElement).click();
    expect(onTransform).toHaveBeenCalledWith(expect.objectContaining({ action: "rotateRight" }));
  });
});

describe("Batch 5 Parity: Listy", () => {
  it("consumes ConfigProvider listy config and supports custom prefixCls", () => {
    const { container } = mount(() => (
      <ConfigProvider listy={{ classes: { root: "cfg-listy", item: "cfg-item" } }}>
        <Listy
          prefixCls="my-listy"
          items={["Alpha", "Beta"]}
          itemRender={(item) => <span>{item}</span>}
        />
      </ConfigProvider>
    ));
    const root = container.querySelector(".my-listy") as HTMLElement;
    expect(root.classList.contains("cfg-listy")).toBe(true);
    expect(root.querySelectorAll(".cfg-item").length).toBe(2);
  });
});

describe("Batch 5 Parity: QRCode", () => {
  it("supports borderless class, cover alias class, icon crossorigin, and qrCode config alias", () => {
    const { container } = mount(() => (
      <ConfigProvider qrCode={{ classes: { root: "cfg-qr" } }}>
        <QRCode
          prefixCls="my-qr"
          value="https://example.com"
          bordered={false}
          status="expired"
          icon="https://example.com/logo.png"
        />
      </ConfigProvider>
    ));
    const root = container.querySelector(".my-qr") as HTMLElement;
    expect(root.classList.contains("cfg-qr")).toBe(true);
    expect(root.classList.contains("my-qr-borderless")).toBe(true);
    expect(root.querySelector(".my-qr-cover")).toBeTruthy();
    expect(root.querySelector(".my-qr-icon")?.getAttribute("crossorigin")).toBe("anonymous");
  });
});

describe("Batch 5 Parity: Segmented", () => {
  it("supports prefixCls, shape-round, sm/lg, rtl, iconRender, and labelRender", () => {
    const { container } = mount(() => (
      <ConfigProvider direction="rtl">
        <Segmented
          prefixCls="my-seg"
          size="small"
          shape="round"
          options={["Day", "Week"]}
          iconRender={(opt) => <i class="seg-ico">{String(opt.value)[0]}</i>}
          labelRender={(opt) => <span class="seg-lbl">{`[${opt.label}]`}</span>}
        />
      </ConfigProvider>
    ));
    const root = container.querySelector(".my-seg") as HTMLElement;
    expect(root.classList.contains("my-seg-sm")).toBe(true);
    expect(root.classList.contains("my-seg-shape-round")).toBe(true);
    expect(root.classList.contains("my-seg-rtl")).toBe(true);
    expect(root.querySelector(".seg-ico")?.textContent).toBe("D");
    expect(root.querySelector(".seg-lbl")?.textContent).toBe("[Day]");
  });
});
