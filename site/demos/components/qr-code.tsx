import { createSignal } from "solid-js";
import {
  Button,
  Flex,
  Input,
  message,
  QRCode,
  Segmented,
  Slider,
  Space,
  Switch,
  Tag,
  Typography,
  type QRErrorLevel,
  type QRCodeStatus,
} from "@s-design/sui";
import { CheckCircleFilled, CloseCircleFilled, LoaderIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const renderQrStatus = (info: {
  status: "expired" | "loading" | "scanned";
  locale: { expired: string; refresh: string; scanned: string };
  onRefresh?: () => void;
}) => {
  if (info.status === "loading") {
    return (
      <Space direction="vertical" align="center" size={6}>
        <LoaderIcon style={{ "font-size": "20px", color: "var(--s-primary)" }} />
        <Tag color="processing">{t("生成中...", "Generating...")}</Tag>
      </Space>
    );
  }
  if (info.status === "expired") {
    return (
      <Space direction="vertical" align="center" size={6}>
        <CloseCircleFilled style={{ "font-size": "20px", color: "var(--s-error)" }} />
        <span>{info.locale.expired}</span>
        <Button size="small" type="primary" onClick={() => info.onRefresh?.()}>
          {info.locale.refresh}
        </Button>
      </Space>
    );
  }
  return (
    <Space direction="vertical" align="center" size={6}>
      <CheckCircleFilled style={{ "font-size": "22px", color: "var(--s-success)" }} />
      <Tag color="success">{info.locale.scanned}</Tag>
    </Space>
  );
};

const BRAND_ICON_URI =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#1677ff"/><path d="M20 42c0-7 6-10 12-10s12-3 12-10" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/><circle cx="20" cy="22" r="4" fill="#91caff"/><circle cx="44" cy="42" r="4" fill="#91caff"/></svg>'
  );

export const qrCodeDoc: ComponentDoc = {
  name: "QRCode",
  slug: "qr-code",
  category: "display",
  importName: "QRCode",
  title: { zh: "二维码", en: "QRCode" },
  description: {
    zh: "零外部依赖的 ISO/IEC 18004 二维码组件，支持 Canvas/SVG 双渲染、纠错等级、中心图标挖空与扫码状态遮罩。",
    en: "Zero-dependency ISO/IEC 18004 QR code component supporting Canvas and SVG rendering, error correction levels, center logo cutout, and status overlays.",
  },
  whenToUse: {
    zh: [
      "需要在页面中将 URL、文本或多行文本编码为可扫描二维码时。",
      "需要展示二维码过期刷新、加载中或已扫描等登录/支付状态时。",
      "需要在二维码中心嵌入品牌图标并自定义前景色、背景色或静区边距时。",
    ],
    en: [
      "When encoding URLs, tokens, or multi-line strings into scannable QR codes.",
      "When login or payment flows require expired, loading, or scanned overlays.",
      "When branding codes with a centered icon, custom foreground/background colors, or quiet-zone margins.",
    ],
  },
  howToUse: {
    description: {
      zh: "传入 value 字符串或字符串数组即可生成二维码，默认以 HiDPI Canvas 渲染。",
      en: "Pass a value string (or string array joined by newlines) to render a HiDPI canvas QR code by default.",
    },
    code: `import { QRCode } from "@s-design/sui";

export function App() {
  return <QRCode value="https://github.com/solidjs/solid" />;
}`,
  },
  demos: [
    {
      id: "base",
      title: { zh: "基本使用", en: "Basic Usage" },
      description: {
        zh: "输入任意文本实时生成二维码，也可传入字符串数组。",
        en: "Generate a QR code reactively from text input.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Input, QRCode } from "@s-design/sui";

export function BasicQRCodeDemo() {
  const [text, setText] = createSignal("https://www.solidjs.com");
  return (
    <Flex vertical gap="middle" align="start">
      <QRCode value={text() || "-"} />
      <Input value={text()} onInput={(e) => setText(e.currentTarget.value)} />
    </Flex>
  );
}`,
      render: () => {
        const [text, setText] = createSignal("https://www.solidjs.com");
        return (
          <Flex vertical gap="middle" align="start">
            <QRCode value={text() || "-"} />
            <Input
              value={text()}
              style={{ width: "260px" }}
              onInput={(e) => setText(e.currentTarget.value)}
            />
          </Flex>
        );
      },
    },
    {
      id: "download",
      title: { zh: "下载二维码", en: "Download QRCode" },
      description: {
        zh: "在 Canvas 模式下导出 PNG 文件下载。",
        en: "Export the canvas QR code as a downloadable PNG image.",
      },
      code: `import { Button, Flex, message, QRCode } from "@s-design/sui";

export function DownloadQRCodeDemo() {
  const handleDownload = () => {
    const canvas = document.querySelector<HTMLCanvasElement>(".s-qrcode-canvas");
    if (!canvas) return;
    message.success("QRCode ready for download");
  };
  return (
    <Flex vertical gap="small" align="start">
      <QRCode value="https://www.solidjs.com" />
      <Button type="primary" onClick={handleDownload}>Download</Button>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small" align="start">
          <QRCode value="https://www.solidjs.com" />
          <Button
            type="primary"
            onClick={() => message.success(t("二维码已准备就绪", "QRCode ready for download"))}
          >
            {t("下载", "Download")}
          </Button>
        </Flex>
      ),
    },
    {
      id: "customSize",
      title: { zh: "自定义尺寸", en: "Custom Size" },
      description: {
        zh: "通过 size 动态调整二维码宽高像素。",
        en: "Adjust QRCode dimensions with the size prop.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, QRCode, Slider } from "@s-design/sui";

export function CustomSizeQRCodeDemo() {
  const [size, setSize] = createSignal(160);
  return (
    <Flex vertical gap="small" align="start">
      <Slider min={80} max={240} value={size()} onChange={(v) => setSize(Number(v))} style={{ width: "200px" }} />
      <QRCode value="https://www.solidjs.com" size={size()} />
    </Flex>
  );
}`,
      render: () => {
        const [size, setSize] = createSignal(160);
        return (
          <Flex vertical gap="small" align="start">
            <div style={{ width: "200px" }}>
              <Slider min={80} max={240} value={size()} onChange={(v) => setSize(Number(v))} />
            </div>
            <QRCode value="https://www.solidjs.com" size={size()} />
          </Flex>
        );
      },
    },
    {
      id: "Popover",
      title: { zh: "高级用法", en: "With Popover" },
      description: {
        zh: "结合卡片或气泡容器展示二维码。",
        en: "Display a QRCode inside a compact card or popover container.",
      },
      code: `import { QRCode, Space, Typography } from "@s-design/sui";

export function QRCodePopoverDemo() {
  return (
    <Space align="center">
      <QRCode value="https://www.solidjs.com" size={120} bordered={false} />
      <Typography.Text>Scan to visit</Typography.Text>
    </Space>
  );
}`,
      render: () => (
        <Space align="center">
          <QRCode value="https://www.solidjs.com" size={120} bordered={false} />
          <Typography.Text>{t("扫码访问官网", "Scan to visit")}</Typography.Text>
        </Space>
      ),
    },
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic Usage" },
      description: {
        zh: "输入任意文本实时生成二维码，也可传入字符串数组（自动以换行符拼接）。",
        en: "Generate a QR code reactively from text input. Passing a string array joins entries with newlines.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Input, QRCode } from "@s-design/sui";

export function BasicQRCodeDemo() {
  const [text, setText] = createSignal("https://www.solidjs.com");

  return (
    <Flex vertical align="center" gap="middle">
      <QRCode value={text() || "-"} />
      <Input
        style={{ "max-width": "280px" }}
        maxLength={120}
        value={text()}
        onInput={(e) => setText(e.currentTarget.value)}
        placeholder="Enter URL or text"
      />
    </Flex>
  );
}`,
      render: () => {
        const [text, setText] = createSignal("https://www.solidjs.com");
        return (
          <Flex vertical align="center" gap="middle">
            <QRCode value={text() || "-"} />
            <Input
              style={{ "max-width": "280px" }}
              maxLength={120}
              value={text()}
              onInput={(e) => setText(e.currentTarget.value)}
              placeholder={t("输入网址或文本", "Enter URL or text")}
            />
          </Flex>
        );
      },
    },
    {
      id: "type",
      title: { zh: "自定义渲染类型（Canvas / SVG）", en: "Canvas & SVG Rendering" },
      description: {
        zh: '默认使用 HiDPI Canvas；切换 type="svg" 时输出单个矢量 <path>，适合无损缩放与打印。',
        en: 'Renders to a HiDPI canvas by default; type="svg" outputs a single crisp vector <path> for lossless scaling and print.',
      },
      code: `import { Flex, QRCode, Typography } from "@s-design/sui";

export function RenderTypeQRCodeDemo() {
  return (
    <Flex gap="large" wrap>
      <Flex vertical align="center" gap="small">
        <QRCode type="canvas" size={148} value="https://www.solidjs.com?mode=canvas" />
        <Typography.Text type="secondary">type="canvas"</Typography.Text>
      </Flex>
      <Flex vertical align="center" gap="small">
        <QRCode type="svg" size={148} value="https://www.solidjs.com?mode=svg" />
        <Typography.Text type="secondary">type="svg"</Typography.Text>
      </Flex>
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="large" wrap>
          <Flex vertical align="center" gap="small">
            <QRCode type="canvas" size={148} value="https://www.solidjs.com?mode=canvas" />
            <Typography.Text type="secondary">type="canvas"</Typography.Text>
          </Flex>
          <Flex vertical align="center" gap="small">
            <QRCode type="svg" size={148} value="https://www.solidjs.com?mode=svg" />
            <Typography.Text type="secondary">type="svg"</Typography.Text>
          </Flex>
        </Flex>
      ),
    },
    {
      id: "errorLevel",
      title: { zh: "纠错等级与 boostLevel", en: "Error Correction Level" },
      description: {
        zh: "通过 errorLevel 设置 L（7%）、M（15%）、Q（25%）、H（30%）纠错能力；boostLevel 默认开启，在容量允许时自动提升等级。",
        en: "Configure errorLevel between L (7%), M (15%), Q (25%), and H (30%). boostLevel defaults to true to upgrade correction capacity automatically when space allows.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, QRCode, Segmented, Switch, Typography, type QRErrorLevel } from "@s-design/sui";

export function ErrorLevelQRCodeDemo() {
  const [level, setLevel] = createSignal<QRErrorLevel>("M");
  const [boost, setBoost] = createSignal(true);

  return (
    <Flex vertical align="flex-start" gap="middle">
      <QRCode
        value="https://sui.example.dev/docs/qr-code?release=2.0"
        errorLevel={level()}
        boostLevel={boost()}
      />
      <Segmented
        value={level()}
        onChange={(v) => setLevel(v as QRErrorLevel)}
        options={[
          { label: "L", value: "L" },
          { label: "M", value: "M" },
          { label: "Q", value: "Q" },
          { label: "H", value: "H" },
        ]}
      />
      <Flex align="center" gap="small">
        <Switch checked={boost()} onChange={setBoost} />
        <Typography.Text>boostLevel</Typography.Text>
      </Flex>
    </Flex>
  );
}`,
      render: () => {
        const [level, setLevel] = createSignal<QRErrorLevel>("M");
        const [boost, setBoost] = createSignal(true);
        return (
          <Flex vertical align="flex-start" gap="middle">
            <QRCode
              value="https://sui.example.dev/docs/qr-code?release=2.0"
              errorLevel={level()}
              boostLevel={boost()}
            />
            <Segmented
              value={level()}
              onChange={(v) => setLevel(v as QRErrorLevel)}
              options={[
                { label: "L", value: "L" },
                { label: "M", value: "M" },
                { label: "Q", value: "Q" },
                { label: "H", value: "H" },
              ]}
            />
            <Flex align="center" gap="small">
              <Switch checked={boost()} onChange={setBoost} />
              <Typography.Text>boostLevel</Typography.Text>
            </Flex>
          </Flex>
        );
      },
    },
    {
      id: "icon",
      title: { zh: "带中心图标的二维码", en: "Custom Icon Cutout" },
      description: {
        zh: '设置 icon 后自动挖空中心模块以保证可识别性，推荐同时使用 errorLevel="H"。iconSize 支持数值或 { width, height } 对象。',
        en: 'Passing icon excavates the center modules automatically for scannability; pair with errorLevel="H". iconSize accepts a number or { width, height }.',
      },
      code: `import { createSignal } from "solid-js";
import { Flex, QRCode, Segmented, Typography } from "@s-design/sui";

const BRAND_ICON =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#1677ff"/><path d="M20 42c0-7 6-10 12-10s12-3 12-10" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/><circle cx="20" cy="22" r="4" fill="#91caff"/><circle cx="44" cy="42" r="4" fill="#91caff"/></svg>'
  );

export function IconQRCodeDemo() {
  const [sizeMode, setSizeMode] = createSignal("square");

  return (
    <Flex vertical align="flex-start" gap="middle">
      <Flex gap="large" wrap>
        <Flex vertical align="center" gap="small">
          <QRCode
            type="canvas"
            value="https://sui.example.dev/canvas"
            errorLevel="H"
            icon={BRAND_ICON}
            iconSize={sizeMode() === "rect" ? { width: 48, height: 32 } : 40}
          />
          <Typography.Text type="secondary">Canvas</Typography.Text>
        </Flex>
        <Flex vertical align="center" gap="small">
          <QRCode
            type="svg"
            value="https://sui.example.dev/svg"
            errorLevel="H"
            icon={BRAND_ICON}
            iconSize={sizeMode() === "rect" ? { width: 48, height: 32 } : 40}
          />
          <Typography.Text type="secondary">SVG</Typography.Text>
        </Flex>
      </Flex>
      <Segmented
        value={sizeMode()}
        onChange={(v) => setSizeMode(String(v))}
        options={[
          { label: "iconSize={40}", value: "square" },
          { label: "{ width: 48, height: 32 }", value: "rect" },
        ]}
      />
    </Flex>
  );
}`,
      render: () => {
        const [sizeMode, setSizeMode] = createSignal("square");
        return (
          <Flex vertical align="flex-start" gap="middle">
            <Flex gap="large" wrap>
              <Flex vertical align="center" gap="small">
                <QRCode
                  type="canvas"
                  value="https://sui.example.dev/canvas"
                  errorLevel="H"
                  icon={BRAND_ICON_URI}
                  iconSize={sizeMode() === "rect" ? { width: 48, height: 32 } : 40}
                />
                <Typography.Text type="secondary">Canvas</Typography.Text>
              </Flex>
              <Flex vertical align="center" gap="small">
                <QRCode
                  type="svg"
                  value="https://sui.example.dev/svg"
                  errorLevel="H"
                  icon={BRAND_ICON_URI}
                  iconSize={sizeMode() === "rect" ? { width: 48, height: 32 } : 40}
                />
                <Typography.Text type="secondary">SVG</Typography.Text>
              </Flex>
            </Flex>
            <Segmented
              value={sizeMode()}
              onChange={(v) => setSizeMode(String(v))}
              options={[
                { label: "iconSize={40}", value: "square" },
                { label: "{ width: 48, height: 32 }", value: "rect" },
              ]}
            />
          </Flex>
        );
      },
    },
    {
      id: "customColor",
      title: { zh: "自定义颜色、静区边距与边框", en: "Colors, Margin & Border" },
      description: {
        zh: "通过 color、bgColor 自定义前/背景色，使用 marginSize 调整四周模块级留白，bordered 控制外边框。",
        en: "Customize foreground and background colors with color and bgColor, adjust quiet-zone padding via marginSize, and toggle the outer frame with bordered.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, QRCode, Slider, Switch, Typography } from "@s-design/sui";

export function ColorsMarginQRCodeDemo() {
  const [margin, setMargin] = createSignal(2);
  const [bordered, setBordered] = createSignal(true);

  return (
    <Flex vertical gap="middle">
      <Flex gap="large" wrap>
        <QRCode
          value="https://sui.example.dev/brand"
          color="#1677ff"
          bgColor="#e6f4ff"
          marginSize={margin()}
          bordered={bordered()}
        />
        <QRCode
          type="svg"
          value="https://sui.example.dev/dark"
          color="#52c41a"
          bgColor="#141414"
          marginSize={margin()}
          bordered={bordered()}
        />
      </Flex>
      <Flex align="center" gap="middle" wrap>
        <div style={{ width: "180px" }}>
          <Typography.Text type="secondary">marginSize: {margin()}</Typography.Text>
          <Slider min={0} max={6} value={margin()} onChange={(v) => setMargin(Array.isArray(v) ? v[0] : v)} />
        </div>
        <Flex align="center" gap="small">
          <Switch checked={bordered()} onChange={setBordered} />
          <Typography.Text>bordered</Typography.Text>
        </Flex>
      </Flex>
    </Flex>
  );
}`,
      render: () => {
        const [margin, setMargin] = createSignal(2);
        const [bordered, setBordered] = createSignal(true);
        return (
          <Flex vertical gap="middle">
            <Flex gap="large" wrap>
              <QRCode
                value="https://sui.example.dev/brand"
                color="#1677ff"
                bgColor="#e6f4ff"
                marginSize={margin()}
                bordered={bordered()}
              />
              <QRCode
                type="svg"
                value="https://sui.example.dev/dark"
                color="#52c41a"
                bgColor="#141414"
                marginSize={margin()}
                bordered={bordered()}
              />
            </Flex>
            <Flex align="center" gap="middle" wrap>
              <div style={{ width: "180px" }}>
                <Typography.Text type="secondary">marginSize: {margin()}</Typography.Text>
                <Slider
                  min={0}
                  max={6}
                  value={margin()}
                  onChange={(v) => setMargin(Array.isArray(v) ? v[0] : v)}
                />
              </div>
              <Flex align="center" gap="small">
                <Switch checked={bordered()} onChange={setBordered} />
                <Typography.Text>bordered</Typography.Text>
              </Flex>
            </Flex>
          </Flex>
        );
      },
    },
    {
      id: "status",
      title: { zh: "状态遮罩（active / loading / expired / scanned）", en: "Status Overlays" },
      description: {
        zh: "通过 status 切换二维码遮罩状态；处于 expired 时内置刷新按钮并触发 onRefresh 回调。",
        en: "Switch overlay states with status. Expired mode renders a built-in refresh action invoking onRefresh.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, message, QRCode, Segmented, type QRCodeStatus } from "@s-design/sui";

export function StatusQRCodeDemo() {
  const [status, setStatus] = createSignal<QRCodeStatus>("expired");

  const handleRefresh = () => {
    setStatus("loading");
    window.setTimeout(() => {
      setStatus("active");
      message.success("QR code refreshed");
    }, 800);
  };

  return (
    <Flex vertical align="flex-start" gap="middle">
      <QRCode
        value="https://sui.example.dev/auth?ticket=demo"
        status={status()}
        onRefresh={handleRefresh}
      />
      <Segmented
        value={status()}
        onChange={(v) => setStatus(v as QRCodeStatus)}
        options={[
          { label: "active", value: "active" },
          { label: "loading", value: "loading" },
          { label: "expired", value: "expired" },
          { label: "scanned", value: "scanned" },
        ]}
      />
    </Flex>
  );
}`,
      render: () => {
        const [status, setStatus] = createSignal<QRCodeStatus>("expired");
        const handleRefresh = () => {
          setStatus("loading");
          window.setTimeout(() => {
            setStatus("active");
            message.success(t("二维码已刷新", "QR code refreshed"));
          }, 800);
        };
        return (
          <Flex vertical align="flex-start" gap="middle">
            <QRCode
              value="https://sui.example.dev/auth?ticket=demo"
              status={status()}
              onRefresh={handleRefresh}
            />
            <Segmented
              value={status()}
              onChange={(v) => setStatus(v as QRCodeStatus)}
              options={[
                { label: "active", value: "active" },
                { label: "loading", value: "loading" },
                { label: "expired", value: "expired" },
                { label: "scanned", value: "scanned" },
              ]}
            />
          </Flex>
        );
      },
    },
    {
      id: "customStatusRender",
      title: { zh: "自定义状态渲染 statusRender", en: "Custom statusRender" },
      description: {
        zh: "传入 statusRender 完全定制非 active 状态的遮罩内容，回调提供 status、locale 与 onRefresh。",
        en: "Override non-active overlay content using statusRender, which receives status, locale, and onRefresh.",
      },
      code: `import { Button, Flex, message, QRCode, Space, Tag } from "@s-design/sui";
import { CheckCircleFilled, CloseCircleFilled, LoaderIcon } from "@icons";

export function CustomStatusQRCodeDemo() {
  const renderStatus = (info: {
    status: "expired" | "loading" | "scanned";
    locale: { expired: string; refresh: string; scanned: string };
    onRefresh?: () => void;
  }) => {
    if (info.status === "loading") {
      return (
        <Space direction="vertical" align="center" size={6}>
          <LoaderIcon style={{ "font-size": "20px", color: "var(--s-primary)" }} />
          <Tag color="processing">Generating...</Tag>
        </Space>
      );
    }
    if (info.status === "expired") {
      return (
        <Space direction="vertical" align="center" size={6}>
          <CloseCircleFilled style={{ "font-size": "20px", color: "var(--s-error)" }} />
          <span>{info.locale.expired}</span>
          <Button size="small" type="primary" onClick={() => info.onRefresh?.()}>
            {info.locale.refresh}
          </Button>
        </Space>
      );
    }
    return (
      <Space direction="vertical" align="center" size={6}>
        <CheckCircleFilled style={{ "font-size": "22px", color: "var(--s-success)" }} />
        <Tag color="success">{info.locale.scanned}</Tag>
      </Space>
    );
  };

  return (
    <Flex gap="large" wrap>
      <QRCode
        value={["SUI-SESSION-01", "https://sui.example.dev/1"]}
        status="loading"
        statusRender={renderStatus}
      />
      <QRCode
        value="https://sui.example.dev/2"
        status="expired"
        onRefresh={() => message.info("Refresh requested")}
        statusRender={renderStatus}
      />
      <QRCode value="https://sui.example.dev/3" status="scanned" statusRender={renderStatus} />
    </Flex>
  );
}`,
      render: () => {
        const renderStatus = renderQrStatus;

        return (
          <Flex gap="large" wrap>
            <QRCode
              value={["SUI-SESSION-01", "https://sui.example.dev/1"]}
              status="loading"
              statusRender={renderStatus}
            />
            <QRCode
              value="https://sui.example.dev/2"
              status="expired"
              onRefresh={() => message.info(t("已触发刷新回调", "Refresh requested"))}
              statusRender={renderStatus}
            />
            <QRCode
              value="https://sui.example.dev/3"
              status="scanned"
              statusRender={renderStatus}
            />
          </Flex>
        );
      },
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom Semantic Styles & Classes" },
      description: {
        zh: "通过 classes 与 styles（支持对象或函数）定制二维码容器与遮罩层。",
        en: "Customize QRCode root and cover slots using object or function classes and styles.",
      },
      code: `import { Flex, QRCode } from "@s-design/sui";

export function QRCodeStyleClassDemo() {
  return (
    <Flex gap="large" wrap>
      <QRCode
        value="https://sui.example.dev"
        classes={{ root: "custom-qr-root" }}
        styles={{
          root: { border: "1px dashed #1677ff", padding: "16px", "border-radius": "12px" },
        }}
      />
      <QRCode
        value="https://sui.example.dev/expired"
        status="expired"
        styles={({ props }) => ({
          root: {
            border: props.status === "expired" ? "1px solid #ff4d4f" : "1px solid #d9d9d9",
          },
          cover: { background: "rgba(255, 255, 255, 0.92)" },
        })}
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="large" wrap>
          <QRCode
            value="https://sui.example.dev"
            classes={{ root: "custom-qr-root" }}
            styles={{
              root: { border: "1px dashed #1677ff", padding: "16px", "border-radius": "12px" },
            }}
          />
          <QRCode
            value="https://sui.example.dev/expired"
            status="expired"
            styles={({ props }) => ({
              root: {
                border: props.status === "expired" ? "1px solid #ff4d4f" : "1px solid #d9d9d9",
              },
              cover: { background: "rgba(255, 255, 255, 0.92)" },
            })}
          />
        </Flex>
      ),
    },
  ],
  props: [
    {
      name: "value",
      description: {
        zh: "扫描后的文本内容；传入数组时会以 \\n 拼接",
        en: "Encoded payload; arrays are joined with newlines (\\n)",
      },
      type: "string | string[]",
    },
    {
      name: "type",
      description: { zh: "渲染模式", en: "Rendering output type" },
      type: '"canvas" | "svg"',
      default: '"canvas"',
    },
    {
      name: "size",
      description: { zh: "二维码画布/SVG 边长（px）", en: "Rendered QR code size in pixels" },
      type: "number",
      default: "160",
    },
    {
      name: "icon",
      description: {
        zh: "二维码中心图标地址（自动挖空中心区域）",
        en: "URL or data URI of centered icon (modules beneath are cut out)",
      },
      type: "string",
    },
    {
      name: "iconSize",
      description: {
        zh: "中心图标尺寸（px），支持矩形宽高对象",
        en: "Center icon dimensions in pixels (square number or rectangle object)",
      },
      type: "number | { width: number; height: number }",
      default: "{ width: 40, height: 40 }",
    },
    {
      name: "color",
      description: { zh: "深色模块颜色", en: "Foreground module color" },
      type: "string",
      default: '"#000000"',
    },
    {
      name: "bgColor",
      description: { zh: "背景填充色", en: "Background fill color" },
      type: "string",
      default: '"transparent"',
    },
    {
      name: "marginSize",
      description: {
        zh: "四周静区留白（以模块为单位，最小为 0）",
        en: "Quiet-zone margin measured in modules (clamped >= 0)",
      },
      type: "number",
      default: "0",
    },
    {
      name: "bordered",
      description: { zh: "是否显示外边框", en: "Whether to render the outer border" },
      type: "boolean",
      default: "true",
    },
    {
      name: "errorLevel",
      description: { zh: "二维码纠错等级", en: "QR error correction level" },
      type: '"L" | "M" | "Q" | "H"',
      default: '"M"',
    },
    {
      name: "boostLevel",
      description: {
        zh: "容量允许时是否自动提升纠错等级",
        en: "Automatically boost error level when matrix capacity allows",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "status",
      description: { zh: "二维码状态（非 active 时显示遮罩层）", en: "Overlay state" },
      type: '"active" | "expired" | "loading" | "scanned"',
      default: '"active"',
    },
    {
      name: "statusRender",
      description: {
        zh: "自定义非 active 状态的遮罩内容",
        en: "Custom renderer for non-active status overlays",
      },
      type: "(info: QRCodeStatusRenderInfo) => JSX.Element",
    },
    {
      name: "onRefresh",
      description: {
        zh: "点击默认过期刷新按钮时的回调",
        en: "Callback invoked when clicking the default expired refresh button",
      },
      type: "() => void",
    },
    {
      name: "class",
      description: { zh: "根节点类名", en: "Root element class name" },
      type: "string",
    },
    {
      name: "style",
      description: { zh: "根节点行内样式", en: "Root element inline style" },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name map" },
      type: "SemanticClassNames<QRCodeSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style map" },
      type: "SemanticStyles<QRCodeSlots>",
    },
  ],
  extraTables: [
    {
      id: "qrcode-status-render-info",
      title: { zh: "QRCodeStatusRenderInfo", en: "QRCodeStatusRenderInfo" },
      description: {
        zh: "传给 statusRender 回调的参数对象。",
        en: "Argument object passed to the statusRender callback.",
      },
      props: [
        {
          name: "status",
          description: { zh: "当前非激活状态值", en: "Current non-active overlay status" },
          type: '"expired" | "loading" | "scanned"',
        },
        {
          name: "locale",
          description: {
            zh: "当前语言包中的 QRCode 文案对象",
            en: "Localized QRCode text strings",
          },
          type: 'Locale["QRCode"]',
        },
        {
          name: "onRefresh",
          description: {
            zh: "透传自组件的刷新回调",
            en: "Refresh callback forwarded from props",
          },
          type: "(() => void) | undefined",
        },
      ],
    },
    {
      id: "qrcode-locale",
      title: { zh: 'Locale["QRCode"]', en: 'Locale["QRCode"]' },
      description: {
        zh: "二维码内置默认遮罩使用的多语言文案键。",
        en: "Localization keys used by the default QRCode overlays.",
      },
      props: [
        {
          name: "expired",
          description: { zh: "过期提示文案", en: "Expired message label" },
          type: "string",
        },
        {
          name: "refresh",
          description: { zh: "刷新按钮文案", en: "Refresh button label" },
          type: "string",
        },
        {
          name: "scanned",
          description: { zh: "已扫描提示文案", en: "Scanned message label" },
          type: "string",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: {
        zh: "二维码外层容器元素（.s-qrcode）",
        en: "Outer QRCode wrapper (.s-qrcode)",
      },
    },
    {
      slot: "cover",
      description: {
        zh: "非 active 状态时渲染的毛玻璃遮罩层（.s-qrcode-mask）",
        en: "Blurred overlay mask rendered for non-active states (.s-qrcode-mask)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-color-bg-container",
      description: {
        zh: "容器与遮罩层底色基准",
        en: "Container and overlay base background color",
      },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-color-split",
      description: {
        zh: "外边框颜色（bordered 开启时）",
        en: "Outer border color when bordered is true",
      },
      type: "color",
      default: "rgba(5, 5, 5, 0.06)",
    },
    {
      name: "--s-radius-lg",
      description: { zh: "容器圆角", en: "Outer container border radius" },
      type: "size",
      default: "8px",
    },
    {
      name: "--s-radius-xs",
      description: {
        zh: "Canvas 模式中心图标圆角",
        en: "Center icon border radius in canvas mode",
      },
      type: "size",
      default: "2px",
    },
    {
      name: "--s-mask-blur",
      description: { zh: "状态遮罩背景模糊半径", en: "Backdrop blur radius on status cover" },
      type: "size",
      default: "4px",
    },
    {
      name: "--s-color-text",
      description: { zh: "遮罩文字颜色", en: "Overlay text color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.88)",
    },
    {
      name: "--s-success",
      description: { zh: "已扫描图标颜色", en: "Scanned checkmark icon color" },
      type: "color",
      default: "#52c41a",
    },
  ],
  faq: [
    {
      question: {
        zh: "内置编码器支持多大容量的文本？",
        en: "What is the maximum payload supported by the built-in encoder?",
      },
      answer: {
        zh: "内置零依赖 ISO/IEC 18004 编码器覆盖 Byte/UTF-8 模式的 Version 1–10。若文本超出对应纠错等级的最大容量，组件会安全捕获异常并渲染空白矩阵，建议缩短内容或降低 errorLevel。",
        en: "The zero-dependency ISO/IEC 18004 encoder covers UTF-8 Byte mode Versions 1–10. Overflowing payloads are caught safely and render an empty matrix—shorten the value or lower errorLevel.",
      },
    },
    {
      question: {
        zh: '带图标时为何推荐 errorLevel="H"？',
        en: 'Why is errorLevel="H" recommended when displaying an icon?',
      },
      answer: {
        zh: "组件会在中心挖空 iconSize 对应的模块区域；使用最高的 H 级（30% 纠错冗余）可以确保扫码器在图标遮挡下依然能快速纠错还原数据。",
        en: "Center modules beneath iconSize are excavated. Level H provides up to 30% error recovery so scanners decode reliably despite the missing center area.",
      },
    },
    {
      question: {
        zh: "Canvas 与 SVG 模式该如何选择？",
        en: "Should I pick canvas or svg mode?",
      },
      answer: {
        zh: "canvas 模式已按 devicePixelRatio 自动缩放，适合日常网页展示和右键保存图片；svg 模式输出单个矢量 <path>，适合高倍率放大、PDF 导出或打印。",
        en: "Canvas mode scales automatically for HiDPI displays and allows right-click image saving. SVG outputs a single vector path ideal for scaling, PDF export, or printing.",
      },
    },
  ],
};
