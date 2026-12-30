import { createSignal } from "solid-js";
import { Button, Drawer, Flex, message, Modal, Space, Watermark } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const WATERMARK_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="32" viewBox="0 0 120 32"><rect x="2" y="6" width="20" height="20" rx="5" fill="#1677ff" fill-opacity="0.28"/><text x="12" y="21" font-family="sans-serif" font-size="13" font-weight="700" text-anchor="middle" fill="#1677ff" fill-opacity="0.45">s</text><text x="30" y="21" font-family="sans-serif" font-size="14" font-weight="600" fill="#888" fill-opacity="0.45">sui UI</text></svg>`
  );

export const watermarkDoc: ComponentDoc = {
  name: "Watermark",
  slug: "watermark",
  category: "feedback",
  title: { zh: "水印", en: "Watermark" },
  description: {
    zh: "基于 HiDPI Canvas 动态绘制水印，自适应明暗主题色、支持图片与失败回退，并内置 MutationObserver 防删防篡改保护。",
    en: "HiDPI canvas watermark with light/dark adaptation, image fallback, and MutationObserver tamper/deletion recovery.",
  },
  whenToUse: {
    zh: [
      "需要为页面或局部视图添加水印标识版权、归属或防止截图泄密时。",
      "适用于文档预览、财务报表、后台管理视图等敏感信息展示区域。",
      "需要自动适配明暗主题墨色，并在 DOM 被删改时自动恢复水印层。",
    ],
    en: [
      "When stamping copyright notices, ownership labels, or screenshot deterrence across a view.",
      "Ideal for document previews, financial reports, and internal admin dashboards.",
      "When automatic light/dark ink adaptation and DOM tamper recovery are desired.",
    ],
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基础与多行文本水印", en: "Basic & Multi-line" },
      description: {
        zh: "切换明暗主题时自动反色重绘。",
        en: "Automatically adapts ink color between light and dark themes.",
      },
      code: `import { Watermark } from "@s-design/sui";

export function WatermarkBasicDemo() {
return (
  <Watermark content={["sui Design", "Confidential"]}>
    <div
      style={{
        height: "160px",
        padding: "24px",
        border: "1px solid var(--s-color-border-secondary)",
        "border-radius": "var(--s-radius-lg)",
      }}
    >
      <h4 style={{ margin: "0 0 6px" }}>Protected Document</h4>
      <p style={{ margin: 0, color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
        Toggle dark mode to verify automatic ink adaptation.
      </p>
    </div>
  </Watermark>
);
}`,
      render: () => (
        <Watermark content={["sui Design", "Confidential"]}>
          <div
            style={{
              height: "160px",
              padding: "24px",
              border: "1px solid var(--s-color-border-secondary)",
              "border-radius": "var(--s-radius-lg)",
            }}
          >
            <h4 style={{ margin: "0 0 6px" }}>{t("受保护的文档视图", "Protected Document")}</h4>
            <p style={{ margin: 0, color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
              {t(
                "尝试切换右上角深色模式观察水印反色。",
                "Toggle dark mode to verify automatic ink adaptation."
              )}
            </p>
          </div>
        </Watermark>
      ),
    },
    {
      id: "image",
      title: { zh: "图片水印（内联 SVG）", en: "Image Watermark" },
      description: {
        zh: "传入 image 绘制品牌徽标，加载失败时自动回退到 content 文本。",
        en: "Draws logo images and automatically falls back to content text on load errors.",
      },
      code: `import { Watermark } from "@s-design/sui";

const WATERMARK_SVG =
"data:image/svg+xml;utf8," +
encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="32" viewBox="0 0 120 32">' +
    '<rect x="2" y="6" width="20" height="20" rx="5" fill="#1677ff" fill-opacity="0.28"/>' +
    '<text x="12" y="21" font-family="sans-serif" font-size="13" font-weight="700" text-anchor="middle" fill="#1677ff" fill-opacity="0.45">s</text>' +
    '<text x="30" y="21" font-family="sans-serif" font-size="14" font-weight="600" fill="#888" fill-opacity="0.45">sui UI</text>' +
    "</svg>"
);

export function WatermarkImageDemo() {
return (
  <Watermark width={120} height={32} image={WATERMARK_SVG} content="sui Fallback">
    <div
      style={{
        height: "150px",
        border: "1px solid var(--s-color-border-secondary)",
        "border-radius": "var(--s-radius-lg)",
        padding: "24px",
      }}
    >
      <span style={{ color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
        Crisp HiDPI watermark rendered from inline SVG data URI.
      </span>
    </div>
  </Watermark>
);
}`,
      render: () => (
        <Watermark width={120} height={32} image={WATERMARK_SVG} content="sui Fallback">
          <div
            style={{
              height: "150px",
              border: "1px solid var(--s-color-border-secondary)",
              "border-radius": "var(--s-radius-lg)",
              padding: "24px",
            }}
          >
            <span style={{ color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
              {t(
                "使用内联 SVG data URI 渲染高清晰度图片水印。",
                "Crisp HiDPI watermark rendered from inline SVG data URI."
              )}
            </span>
          </div>
        </Watermark>
      ),
    },
    {
      id: "offset-font",
      title: { zh: "偏移量与完整字体配置", en: "Offset & Font Options" },
      description: {
        zh: "结合 offset、gap、zIndex 与 font 精细控制水印排版和层级。",
        en: "Fine-tune placement, tiling density, stacking order, and typography with offset, gap, zIndex, and font.",
      },
      code: `import { Watermark } from "@s-design/sui";

export function WatermarkOffsetFontDemo() {
return (
  <Watermark
    content={["DRAFT COPY", "Do Not Distribute"]}
    offset={[24, 18]}
    gap={[72, 64]}
    rotate={-16}
    zIndex={10}
    font={{
      fontSize: 15,
      fontWeight: 600,
      fontStyle: "italic",
      fontFamily: "Georgia, serif",
      color: "rgba(22, 119, 255, 0.22)",
    }}
  >
    <div
      style={{
        height: "150px",
        padding: "24px",
        border: "1px solid var(--s-color-border-secondary)",
        "border-radius": "var(--s-radius-lg)",
      }}
    >
      <span style={{ color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
        Custom offset [24, 18], gap [72, 64], italic serif font, and zIndex 10.
      </span>
    </div>
  </Watermark>
);
}`,
      render: () => (
        <Watermark
          content={[t("内部草稿", "DRAFT COPY"), t("请勿外传", "Do Not Distribute")]}
          offset={[24, 18]}
          gap={[72, 64]}
          rotate={-16}
          zIndex={10}
          font={{
            fontSize: 15,
            fontWeight: 600,
            fontStyle: "italic",
            fontFamily: "Georgia, serif",
            color: "rgba(22, 119, 255, 0.22)",
          }}
        >
          <div
            style={{
              height: "150px",
              padding: "24px",
              border: "1px solid var(--s-color-border-secondary)",
              "border-radius": "var(--s-radius-lg)",
            }}
          >
            <span style={{ color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
              {t(
                "自定义偏移 [24, 18]、间距 [72, 64]、斜体衬线字体与 zIndex 10。",
                "Custom offset [24, 18], gap [72, 64], italic serif font, and zIndex 10."
              )}
            </span>
          </div>
        </Watermark>
      ),
    },
    {
      id: "custom",
      title: { zh: "交互式参数定制器", en: "Custom Config Playground" },
      description: {
        zh: "实时调整文字、旋转角度、字号、间距与颜色。",
        en: "Tune content, rotation, fontSize, gap, and color live.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Watermark } from "@s-design/sui";

export function WatermarkPlaygroundDemo() {
const [text, setText] = createSignal("sui Internal");
const [rotate, setRotate] = createSignal(-22);
const [fontSize, setFontSize] = createSignal(16);
const [gapX, setGapX] = createSignal(90);
const [accent, setAccent] = createSignal<string | undefined>(undefined);

return (
  <Flex vertical gap="middle">
    <Flex gap="middle" wrap align="center">
      <input
        type="text"
        value={text()}
        aria-label="Watermark text"
        onInput={(e) => setText(e.currentTarget.value)}
        style={{
          padding: "4px 10px",
          border: "1px solid var(--s-color-border)",
          "border-radius": "6px",
          background: "var(--s-color-bg-container)",
          color: "var(--s-color-text)",
          width: "140px",
        }}
      />
      <label style={{ "font-size": "12px", display: "inline-flex", "align-items": "center", gap: "6px" }}>
        rotate ({rotate()}°)
        <input
          type="range"
          min="-60"
          max="60"
          value={rotate()}
          onInput={(e) => setRotate(Number(e.currentTarget.value))}
        />
      </label>
      <label style={{ "font-size": "12px", display: "inline-flex", "align-items": "center", gap: "6px" }}>
        size ({fontSize()}px)
        <input
          type="range"
          min="12"
          max="28"
          value={fontSize()}
          onInput={(e) => setFontSize(Number(e.currentTarget.value))}
        />
      </label>
      <label style={{ "font-size": "12px", display: "inline-flex", "align-items": "center", gap: "6px" }}>
        gap ({gapX()}px)
        <input
          type="range"
          min="40"
          max="160"
          value={gapX()}
          onInput={(e) => setGapX(Number(e.currentTarget.value))}
        />
      </label>
      <Button
        size="small"
        onClick={() => setAccent((c) => (c ? undefined : "rgba(22, 119, 255, 0.25)"))}
      >
        {accent() ? "Default Ink" : "Blue Ink"}
      </Button>
    </Flex>
    <Watermark
      content={text()}
      rotate={rotate()}
      gap={[gapX(), 80]}
      font={{ fontSize: fontSize(), color: accent() }}
    >
      <div
        style={{
          height: "160px",
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "var(--s-radius-lg)",
          padding: "20px",
        }}
      >
        <span style={{ color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
          Live preview canvas
        </span>
      </div>
    </Watermark>
  </Flex>
);
}`,
      render: () => {
        const [text, setText] = createSignal("sui Internal");
        const [rotate, setRotate] = createSignal(-22);
        const [fontSize, setFontSize] = createSignal(16);
        const [gapX, setGapX] = createSignal(90);
        const [accent, setAccent] = createSignal<string | undefined>(undefined);
        return (
          <Flex vertical gap="middle">
            <Flex gap="middle" wrap align="center">
              <input
                type="text"
                value={text()}
                aria-label="Watermark text"
                onInput={(e) => setText(e.currentTarget.value)}
                style={{
                  padding: "4px 10px",
                  border: "1px solid var(--s-color-border)",
                  "border-radius": "6px",
                  background: "var(--s-color-bg-container)",
                  color: "var(--s-color-text)",
                  width: "140px",
                }}
              />
              <label
                style={{
                  "font-size": "12px",
                  display: "inline-flex",
                  "align-items": "center",
                  gap: "6px",
                }}
              >
                rotate ({rotate()}°)
                <input
                  type="range"
                  min="-60"
                  max="60"
                  value={rotate()}
                  onInput={(e) => setRotate(Number(e.currentTarget.value))}
                />
              </label>
              <label
                style={{
                  "font-size": "12px",
                  display: "inline-flex",
                  "align-items": "center",
                  gap: "6px",
                }}
              >
                size ({fontSize()}px)
                <input
                  type="range"
                  min="12"
                  max="28"
                  value={fontSize()}
                  onInput={(e) => setFontSize(Number(e.currentTarget.value))}
                />
              </label>
              <label
                style={{
                  "font-size": "12px",
                  display: "inline-flex",
                  "align-items": "center",
                  gap: "6px",
                }}
              >
                gap ({gapX()}px)
                <input
                  type="range"
                  min="40"
                  max="160"
                  value={gapX()}
                  onInput={(e) => setGapX(Number(e.currentTarget.value))}
                />
              </label>
              <Button
                size="small"
                onClick={() => setAccent((c) => (c ? undefined : "rgba(22, 119, 255, 0.25)"))}
              >
                {accent() ? t("恢复默认色", "Default Ink") : t("蓝色水印", "Blue Ink")}
              </Button>
            </Flex>
            <Watermark
              content={text()}
              rotate={rotate()}
              gap={[gapX(), 80]}
              font={{ fontSize: fontSize(), color: accent() }}
            >
              <div
                style={{
                  height: "160px",
                  border: "1px solid var(--s-color-border-secondary)",
                  "border-radius": "var(--s-radius-lg)",
                  padding: "20px",
                }}
              >
                <span style={{ color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
                  {t("实时预览区域", "Live preview canvas")}
                </span>
              </div>
            </Watermark>
          </Flex>
        );
      },
    },
    {
      id: "multi-line",
      title: { zh: "多行水印", en: "Multi-line Watermark" },
      description: {
        zh: "通过 content 设置字符串数组指定多行文字水印内容。",
        en: "Use content as a string array to specify multi-line text watermark content.",
      },
      code: `import { Watermark } from "@s-design/sui";

export function WatermarkMultiLineDemo() {
  return (
    <Watermark content={["sui Design", "Happy Working"]}>
      <div style={{ height: "240px" }} />
    </Watermark>
  );
}`,
      render: () => (
        <Watermark content={[t("sui Design", "sui Design"), t("愉快工作", "Happy Working")]}>
          <div style={{ height: "240px" }} />
        </Watermark>
      ),
    },
    {
      id: "portal",
      title: { zh: "弹窗与抽屉", en: "In Modal and Drawer" },
      description: {
        zh: "在 Modal 与 Drawer 中使用水印，并可通过 inherit 控制是否继承。",
        en: "Use Watermark with Modal and Drawer, controlling inheritance via inherit.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Drawer, Modal, Space, Watermark } from "@s-design/sui";

export function WatermarkPortalDemo() {
  const [showModal, setShowModal] = createSignal(false);
  const [showDrawer, setShowDrawer] = createSignal(false);
  const [showDrawer2, setShowDrawer2] = createSignal(false);

  return (
    <Space wrap>
      <Button type="primary" onClick={() => setShowModal(true)}>Show in Modal</Button>
      <Button type="primary" onClick={() => setShowDrawer(true)}>Show in Drawer</Button>
      <Button onClick={() => setShowDrawer2(true)}>Not Show in Drawer</Button>
      <Watermark content="sui Design">
        <Modal
          open={showModal()}
          title="Modal"
          destroyOnHidden
          onOk={() => setShowModal(false)}
          onCancel={() => setShowModal(false)}
        >
          <div style={{ height: "220px", display: "flex", "align-items": "center", "justify-content": "center" }}>
            A mock height
          </div>
        </Modal>
        <Drawer
          open={showDrawer()}
          title="Drawer"
          destroyOnHidden
          onClose={() => setShowDrawer(false)}
        >
          <div style={{ height: "220px", display: "flex", "align-items": "center", "justify-content": "center" }}>
            A mock height
          </div>
        </Drawer>
      </Watermark>
      <Watermark content="sui Design" inherit={false}>
        <Drawer
          open={showDrawer2()}
          title="Drawer (inherit=false)"
          destroyOnHidden
          onClose={() => setShowDrawer2(false)}
        >
          <div style={{ height: "220px", display: "flex", "align-items": "center", "justify-content": "center" }}>
            A mock height
          </div>
        </Drawer>
      </Watermark>
    </Space>
  );
}`,
      render: () => {
        const [showModal, setShowModal] = createSignal(false);
        const [showDrawer, setShowDrawer] = createSignal(false);
        const [showDrawer2, setShowDrawer2] = createSignal(false);
        const placeholderStyle = {
          height: "220px",
          display: "flex",
          "justify-content": "center",
          "align-items": "center",
          background: "rgba(150, 150, 150, 0.14)",
        };
        return (
          <Space wrap>
            <Button type="primary" onClick={() => setShowModal(true)}>
              {t("在 Modal 中展示", "Show in Modal")}
            </Button>
            <Button type="primary" onClick={() => setShowDrawer(true)}>
              {t("在 Drawer 中展示", "Show in Drawer")}
            </Button>
            <Button onClick={() => setShowDrawer2(true)}>
              {t("不在 Drawer 中展示", "Not Show in Drawer")}
            </Button>
            <Watermark content="sui Design">
              <Modal
                open={showModal()}
                title="Modal"
                destroyOnHidden
                onOk={() => {
                  setShowModal(false);
                }}
                onCancel={() => setShowModal(false)}
              >
                <div style={placeholderStyle}>{t("占位高度区域", "A mock height")}</div>
              </Modal>
              <Drawer
                open={showDrawer()}
                title="Drawer"
                destroyOnHidden
                onClose={() => setShowDrawer(false)}
              >
                <div style={placeholderStyle}>{t("占位高度区域", "A mock height")}</div>
              </Drawer>
            </Watermark>
            <Watermark content="sui Design" inherit={false}>
              <Drawer
                open={showDrawer2()}
                title="Drawer (inherit=false)"
                destroyOnHidden
                onClose={() => setShowDrawer2(false)}
              >
                <div style={placeholderStyle}>{t("占位高度区域", "A mock height")}</div>
              </Drawer>
            </Watermark>
          </Space>
        );
      },
    },
    {
      id: "anti-tamper",
      title: { zh: "防删防篡改自动恢复", en: "Anti-Tamper Recovery" },
      description: {
        zh: "点击测试按钮模拟删除水印 DOM 节点，观察 MutationObserver 立即重建水印层。",
        en: "Simulate deleting the watermark layer node and watch MutationObserver immediately restore it.",
      },
      code: `import { Button, Flex, message, Watermark } from "@s-design/sui";

export function WatermarkAntiTamperDemo() {
let boxEl: HTMLDivElement | undefined;

const simulateDelete = () => {
  const layer = boxEl?.querySelector(".s-watermark-layer");
  if (layer) {
    layer.remove();
    message.success("Removed layer node — auto-recovery triggered");
  }
};

return (
  <Flex vertical gap="small">
    <div ref={boxEl}>
      <Watermark content="PROTECTED">
        <div
          style={{
            height: "130px",
            padding: "20px",
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "var(--s-radius-lg)",
          }}
        >
          <span style={{ color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
            MutationObserver guard active.
          </span>
        </div>
      </Watermark>
    </div>
    <div>
      <Button size="small" danger onClick={simulateDelete}>
        Simulate Layer Deletion
      </Button>
    </div>
  </Flex>
);
}`,
      render: () => {
        let boxEl: HTMLDivElement | undefined;
        const simulateDelete = () => {
          const layer = boxEl?.querySelector(".s-watermark-layer");
          if (layer) {
            layer.remove();
            message.success(
              t("已模拟删除节点，水印层将自动恢复", "Removed layer node — auto-recovery triggered")
            );
          }
        };
        return (
          <Flex vertical gap="small">
            <div ref={boxEl}>
              <Watermark content="PROTECTED">
                <div
                  style={{
                    height: "130px",
                    padding: "20px",
                    border: "1px solid var(--s-color-border-secondary)",
                    "border-radius": "var(--s-radius-lg)",
                  }}
                >
                  <span style={{ color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
                    {t("防篡改监控运行中。", "MutationObserver guard active.")}
                  </span>
                </div>
              </Watermark>
            </div>
            <div>
              <Button size="small" danger onClick={simulateDelete}>
                {t("模拟删除水印节点测试恢复", "Simulate Layer Deletion")}
              </Button>
            </div>
          </Flex>
        );
      },
    },
  ],
  props: [
    {
      name: "content",
      description: { zh: "水印文字内容（支持多行数组）", en: "Watermark text or array of lines" },
      type: "string | string[]",
    },
    {
      name: "image",
      description: {
        zh: "图片源地址，建议导出 2x/3x 高清图",
        en: "Image URL; falls back to content on load error",
      },
      type: "string",
    },
    {
      name: "width",
      description: {
        zh: "水印的宽度（文本未指定时自动测量）",
        en: "Watermark width (auto-measured for text when omitted)",
      },
      type: "number",
      default: "120",
    },
    {
      name: "height",
      description: {
        zh: "水印的高度（文本未指定时按行数自动计算）",
        en: "Watermark height (auto-calculated for text when omitted)",
      },
      type: "number",
      default: "64",
    },
    {
      name: "rotate",
      description: { zh: "水印绘制时旋转的角度（deg）", en: "Rotation angle in degrees" },
      type: "number",
      default: "-22",
    },
    {
      name: "zIndex",
      description: { zh: "追加的水印元素的 z-index", en: "Overlay layer z-index" },
      type: "number",
      default: "9",
    },
    {
      name: "font",
      description: { zh: "文字样式配置对象", en: "Text font configuration object" },
      type: "WatermarkFont",
    },
    {
      name: "gap",
      description: { zh: "水印之间的间距 [x, y]", en: "Gap tuple [x, y] between watermarks" },
      type: "[number, number]",
      default: "[100, 100]",
    },
    {
      name: "offset",
      description: {
        zh: "水印距离容器左上角的偏移量 [x, y]",
        en: "Background position offset tuple [x, y]",
      },
      type: "[number, number]",
    },
    {
      name: "class",
      description: { zh: "外层容器自定义类名", en: "Additional class name for outer container" },
      type: "string",
    },
    {
      name: "style",
      description: { zh: "外层容器自定义内联样式", en: "Inline style for outer container" },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class names" },
      type: "Partial<Record<WatermarkSlots, string>>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline styles" },
      type: "Partial<Record<WatermarkSlots, JSX.CSSProperties>>",
    },
  ],
  extraTables: [
    {
      id: "watermark-font",
      title: { zh: "WatermarkFont", en: "WatermarkFont" },
      description: {
        zh: "font 属性支持的 Canvas 文本绘制配置：",
        en: "Canvas typography options accepted by the font prop:",
      },
      props: [
        {
          name: "color",
          description: {
            zh: "字体颜色（未传时自动适配浅色 rgba(0, 0, 0, 0.15) / 深色 rgba(255, 255, 255, 0.15)）",
            en: "Text color (defaults to theme-aware rgba(0,0,0,0.15) or rgba(255,255,255,0.15))",
          },
          type: "string",
        },
        {
          name: "fontSize",
          description: { zh: "字体大小（px）", en: "Font size in pixels" },
          type: "number",
          default: "16",
        },
        {
          name: "fontWeight",
          description: {
            zh: "字体粗细（直接写入 Canvas ctx.font，推荐 normal / 400 / 600 等标准值）",
            en: "Font weight passed to Canvas ctx.font (prefer normal, 400, 600, etc.)",
          },
          type: "'normal' | 'light' | 'weight' | number",
          default: "'normal'",
        },
        {
          name: "fontFamily",
          description: { zh: "字体族", en: "Font family" },
          type: "string",
          default: "'sans-serif'",
        },
        {
          name: "fontStyle",
          description: { zh: "字体样式", en: "Font style" },
          type: "'none' | 'normal' | 'italic' | 'oblique'",
          default: "'normal'",
        },
      ],
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "外层容器", en: "Outer container" } },
    { slot: "layer", description: { zh: "水印覆盖层", en: "Watermark overlay layer" } },
  ],
  faq: [
    {
      question: {
        zh: "Watermark 为什么没有列出 Design Token？",
        en: "Why does Watermark have no CSS Design Tokens?",
      },
      answer: {
        zh: "Watermark 的覆盖层样式仅负责绝对定位与平铺；水印颜色通过 HiDPI Canvas 与 useResolvedDarkFromTheme() 在浅深主题间自动切换，如需自定义颜色请传入 font.color。",
        en: "Watermark's stylesheet handles only positioning and repeat tiling. Ink color is drawn onto a HiDPI Canvas using useResolvedDarkFromTheme() and can be overridden via font.color.",
      },
    },
    {
      question: {
        zh: "图片水印加载失败后会发生什么？",
        en: "What happens if the image URL fails to load?",
      },
      answer: {
        zh: "Image.onerror 会自动回退调用文字绘制逻辑，若同时提供了 content，将显示对应的文字水印作为降级。",
        en: "Image.onerror automatically falls back to drawing the text lines provided by content.",
      },
    },
  ],
};
