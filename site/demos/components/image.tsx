import { createSignal } from "solid-js";
import { Button, Flex, Image, Skeleton, Space, message } from "@s-design/sui";
import { EyeIcon, UndoIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const makeLandscapeSvg = (
  skyTop: string,
  skyBottom: string,
  sunColor: string,
  farMountain: string,
  nearMountain: string,
  label: string
) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${skyTop}"/>
          <stop offset="100%" stop-color="${skyBottom}"/>
        </linearGradient>
      </defs>
      <rect width="640" height="400" fill="url(#sky)"/>
      <circle cx="490" cy="108" r="46" fill="${sunColor}" opacity="0.92"/>
      <path d="M0 300 L150 165 L295 275 L435 140 L640 285 L640 400 L0 400 Z" fill="${farMountain}"/>
      <path d="M0 335 L190 215 L360 320 L515 205 L640 310 L640 400 L0 400 Z" fill="${nearMountain}"/>
      <text x="32" y="366" fill="rgba(255,255,255,0.9)" font-family="sans-serif" font-size="22" font-weight="600">${label}</text>
    </svg>`
  );

const IMG_ALPINE = makeLandscapeSvg(
  "#1d4ed8",
  "#93c5fd",
  "#fef08a",
  "#3b82f6",
  "#1e3a8a",
  "Alpine Morning"
);

const IMG_SUNSET = makeLandscapeSvg(
  "#7c2d12",
  "#fdba74",
  "#fef9c3",
  "#c2410c",
  "#431407",
  "Desert Sunset"
);

const IMG_FOREST = makeLandscapeSvg(
  "#065f46",
  "#6ee7b7",
  "#ecfccb",
  "#047857",
  "#064e3b",
  "Misty Pines"
);

const IMG_FALLBACK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" width="240" height="160">
      <rect width="240" height="160" fill="#f5f5f5"/>
      <rect x="20" y="20" width="200" height="120" rx="8" fill="#e5e7eb"/>
      <path d="M52 118 L96 72 L134 108 L158 84 L188 118 Z" fill="#9ca3af"/>
      <circle cx="88" cy="56" r="10" fill="#9ca3af"/>
      <text x="120" y="135" text-anchor="middle" fill="#6b7280" font-family="sans-serif" font-size="12">Fallback Image</text>
    </svg>`
  );

export const imageDoc: ComponentDoc = {
  name: "Image",
  slug: "image",
  category: "display",
  subComponents: ["Image.PreviewGroup"],
  title: { zh: "图片", en: "Image" },
  description: {
    zh: "可预览的图片组件，基于原生顶层 dialog 打造毛玻璃灯箱，支持缩放、旋转、翻转、拖拽及多图分组预览。",
    en: "Previewable image powered by a native top-layer dialog lightbox with zoom, rotate, flip, pan, and multi-image preview groups.",
  },
  whenToUse: {
    zh: [
      "需要展示图片并支持点击放大、旋转、翻转、滚轮缩放与键盘导航时。",
      "需要加载失败容错图（fallback）或渐进式加载占位（placeholder）时。",
      "多张图片需要组成画廊进行上一张/下一张切换浏览时使用 Image.PreviewGroup。",
    ],
    en: [
      "When images need interactive lightbox preview with zoom, rotate, flip, pan, and keyboard shortcuts.",
      "When you want built-in error fallback sources or progressive loading placeholders.",
      "Wrap multiple images with Image.PreviewGroup to browse a gallery sequentially.",
    ],
  },
  howToUse: {
    description: {
      zh: "传入 src、width 等属性即可默认开启点击放大预览；传入 preview={false} 可禁用。",
      en: "Pass src and dimensions to enable click-to-preview automatically, or set preview={false} to disable it.",
    },
    code: `import { Image } from "@s-design/sui";

export function App() {
  return (
    <Image
      width={200}
      src="data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'200'%20height%3D'120'%3E%3Crect%20width%3D'200'%20height%3D'120'%20fill%3D'%231677ff'%2F%3E%3C%2Fsvg%3E"
      alt="Sample preview"
    />
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic Preview" },
      description: {
        zh: "单击图片打开全屏毛玻璃预览灯箱，支持滚轮缩放、拖动平移及快捷键（+ / - / 0 / Esc）。",
        en: "Click the image to open the frosted-glass lightbox supporting wheel zoom, dragging, and keyboard shortcuts (+ / - / 0 / Esc).",
      },
      code: `import { Image } from "@s-design/sui";

const SAMPLE_SRC =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400"><rect width="640" height="400" fill="#1d4ed8"/><circle cx="490" cy="108" r="46" fill="#fef08a"/><path d="M0 300 L150 165 L295 275 L435 140 L640 285 L640 400 L0 400 Z" fill="#3b82f6"/></svg>'
  );

export function BasicImageDemo() {
  return <Image width={240} src={SAMPLE_SRC} alt="Alpine Morning" />;
}`,
      render: () => <Image width={240} src={IMG_ALPINE} alt="Alpine Morning" />,
    },
    {
      id: "fallback",
      title: { zh: "容错处理", en: "Fault Tolerant" },
      description: {
        zh: "加载失败时自动切换到 fallback 指定的备用图片地址，且避免进入损坏预览。",
        en: "Automatically displays the fallback image source when the primary image fails to load.",
      },
      code: `import { Image } from "@s-design/sui";

const FALLBACK_SRC =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160"><rect width="240" height="160" fill="#f5f5f5"/><rect x="20" y="20" width="200" height="120" rx="8" fill="#e5e7eb"/><text x="120" y="85" text-anchor="middle" fill="#6b7280" font-family="sans-serif" font-size="14">Fallback Image</text></svg>'
  );

export function FallbackImageDemo() {
  return (
    <Image
      width={240}
      height={150}
      src="data:image/png;base64,invalid-image-bytes"
      fallback={FALLBACK_SRC}
      alt="Fallback example"
    />
  );
}`,
      render: () => (
        <Image
          width={240}
          height={150}
          src="data:image/png;base64,invalid-image-bytes"
          fallback={IMG_FALLBACK}
          alt="Fallback example"
        />
      ),
    },
    {
      id: "placeholder",
      title: { zh: "渐进加载占位", en: "Progressive Placeholder" },
      description: {
        zh: "在图片完成 onLoad 前展示 placeholder 占位节点；点击按钮可模拟重新加载过程。",
        en: "Displays the placeholder node until onLoad fires. Click the button to simulate a delayed reload.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Image, Skeleton, Space } from "@s-design/sui";

const FINAL_SRC =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400"><rect width="640" height="400" fill="#7c2d12"/><circle cx="490" cy="108" r="46" fill="#fef9c3"/><path d="M0 300 L150 165 L295 275 L435 140 L640 285 L640 400 L0 400 Z" fill="#c2410c"/></svg>'
  );

export function PlaceholderImageDemo() {
  const [src, setSrc] = createSignal<string | undefined>(FINAL_SRC);
  const [reloading, setReloading] = createSignal(false);

  const handleReload = () => {
    setReloading(true);
    setSrc(undefined);
    setTimeout(() => {
      setSrc(FINAL_SRC);
      setReloading(false);
    }, 1500);
  };

  return (
    <Flex vertical gap="middle" align="start">
      <Space size="middle" wrap>
        <Image
          width={220}
          height={138}
          src={src()}
          alt="Progressive sunset"
          placeholder={<Skeleton.Image active />}
        />
        <Image
          width={220}
          height={138}
          src={undefined}
          alt="Persistent placeholder"
          placeholder={<Skeleton.Image active />}
        />
      </Space>
      <Button type="primary" loading={reloading()} onClick={handleReload}>
        Reload Image (1.5s)
      </Button>
    </Flex>
  );
}`,
      render: () => {
        const [src, setSrc] = createSignal<string | undefined>(IMG_SUNSET);
        const [reloading, setReloading] = createSignal(false);
        const handleReload = () => {
          setReloading(true);
          setSrc(undefined);
          window.setTimeout(() => {
            setSrc(IMG_SUNSET);
            setReloading(false);
          }, 1500);
        };
        return (
          <Flex vertical gap="middle" align="start">
            <Space size="middle" wrap>
              <Image
                width={220}
                height={138}
                src={src()}
                alt="Progressive sunset"
                placeholder={<Skeleton.Image active />}
              />
              <Image
                width={220}
                height={138}
                src={undefined}
                alt="Persistent placeholder"
                placeholder={<Skeleton.Image active />}
              />
            </Space>
            <Button type="primary" loading={reloading()} onClick={handleReload}>
              {t("模拟重新加载 (1.5s)", "Reload Image (1.5s)")}
            </Button>
          </Flex>
        );
      },
    },
    {
      id: "preview-group",
      title: { zh: "多图预览与自定义工具栏", en: "PreviewGroup & Toolbar" },
      description: {
        zh: "使用 Image.PreviewGroup 包裹多张图片实现左右切换预览，并通过 toolbarRender 在默认工具栏旁注入重置按钮。",
        en: "Wrap multiple Images in Image.PreviewGroup for gallery navigation, and extend the lightbox toolbar via toolbarRender.",
      },
      code: `import { Button, Image, Space, message } from "@s-design/sui";
import { UndoIcon } from "@icons";

const GALLERY = [
  {
    src: "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400"><rect width="640" height="400" fill="#1d4ed8"/><circle cx="490" cy="108" r="46" fill="#fef08a"/></svg>'),
    alt: "Alpine Morning",
  },
  {
    src: "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400"><rect width="640" height="400" fill="#7c2d12"/><circle cx="490" cy="108" r="46" fill="#fef9c3"/></svg>'),
    alt: "Desert Sunset",
  },
  {
    src: "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400"><rect width="640" height="400" fill="#065f46"/><circle cx="490" cy="108" r="46" fill="#ecfccb"/></svg>'),
    alt: "Misty Pines",
  },
];

export function PreviewGroupDemo() {
  return (
    <Image.PreviewGroup
      preview={{
        onChange: (current, prev) => message.info(\`Image changed: \${prev + 1} → \${current + 1}\`),
        toolbarRender: (originalNode, info) => (
          <Space size="small" align="center">
            {originalNode}
            <Button
              size="small"
              icon={<UndoIcon size={14} />}
              onClick={info.actions.onReset}
            >
              Reset ({Math.round(info.transform.scale * 100)}%)
            </Button>
          </Space>
        ),
      }}
    >
      <Space size="middle" wrap>
        {GALLERY.map((item) => (
          <Image width={180} src={item.src} alt={item.alt} />
        ))}
      </Space>
    </Image.PreviewGroup>
  );
}`,
      render: () => (
        <Image.PreviewGroup
          preview={{
            onChange: (current, prev) =>
              message.info(
                t(
                  `切换预览：第 ${prev + 1} 张 → 第 ${current + 1} 张`,
                  `Image changed: ${prev + 1} → ${current + 1}`
                )
              ),
            toolbarRender: (originalNode, info) => (
              <Space size="small" align="center">
                {originalNode}
                <Button size="small" icon={<UndoIcon size={14} />} onClick={info.actions.onReset}>
                  {t("重置", "Reset")} ({Math.round(info.transform.scale * 100)}%)
                </Button>
              </Space>
            ),
          }}
        >
          <Space size="middle" wrap>
            <Image width={180} src={IMG_ALPINE} alt="Alpine Morning" />
            <Image width={180} src={IMG_SUNSET} alt="Desert Sunset" />
            <Image width={180} src={IMG_FOREST} alt="Misty Pines" />
          </Space>
        </Image.PreviewGroup>
      ),
    },
    {
      id: "controlled-preview",
      title: { zh: "受控的预览", en: "Controlled Preview" },
      description: {
        zh: "通过 preview.open / onOpenChange 从外部按钮控制灯箱。",
        en: "Drive the lightbox from an external button with preview.open / onOpenChange.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Image } from "@s-design/sui";
import { EyeIcon } from "@icons";

export function ControlledImageDemo() {
  const [open, setOpen] = createSignal(false);

  return (
    <Flex vertical gap="middle" align="start">
      <Button type="primary" icon={<EyeIcon size={14} />} onClick={() => setOpen(true)}>
        Open Preview Programmatically
      </Button>
      <Image
        width={240}
        src={FOREST_SRC}
        alt="Misty Pines"
        preview={{
          open: open(),
          onOpenChange: (next) => setOpen(next),
          minScale: 0.5,
          maxScale: 6,
          scaleStep: 0.5,
        }}
      />
    </Flex>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <Flex vertical gap="middle" align="start">
            <Button type="primary" icon={<EyeIcon size={14} />} onClick={() => setOpen(true)}>
              {t("通过按钮打开预览", "Open Preview Programmatically")}
            </Button>
            <Image
              width={240}
              src={IMG_FOREST}
              alt="Misty Pines"
              preview={{
                open: open(),
                onOpenChange: (next) => setOpen(next),
                minScale: 0.5,
                maxScale: 6,
                scaleStep: 0.5,
              }}
            />
          </Flex>
        );
      },
    },
    {
      id: "preview-group-visible",
      title: { zh: "相册模式", en: "Album Mode (PreviewGroup Visible)" },
      description: {
        zh: "从单张封面图点击打开多图预览组。",
        en: "Open a multi-image gallery preview from a single trigger.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Image } from "@s-design/sui";

export function AlbumPreviewDemo() {
  const [open, setOpen] = createSignal(false);
  return (
    <Image.PreviewGroup
      items={[IMG_ALPINE, IMG_FOREST]}
      preview={{ open: open(), onOpenChange: (v) => setOpen(v) }}
    >
      <Button type="primary" onClick={() => setOpen(true)}>Open Gallery</Button>
    </Image.PreviewGroup>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <Image.PreviewGroup
            items={[
              { src: IMG_ALPINE, alt: "Alpine" },
              { src: IMG_FOREST, alt: "Forest" },
            ]}
            preview={{ open: open(), onOpenChange: (v) => setOpen(v) }}
          >
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("打开相册", "Open Gallery")}
            </Button>
          </Image.PreviewGroup>
        );
      },
    },
    {
      id: "previewSrc",
      title: { zh: "自定义预览图片", en: "Custom preview image" },
      description: {
        zh: "通过 preview.src 指定与缩略图不同的高清预览地址。",
        en: "Specify a separate high-resolution image via preview.src.",
      },
      code: `import { Image } from "@s-design/sui";

export function PreviewSrcDemo() {
  return <Image width={200} src={IMG_FOREST} preview={{ src: IMG_ALPINE }} alt="Thumbnail" />;
}`,
      render: () => (
        <Image width={200} src={IMG_FOREST} preview={{ src: IMG_ALPINE }} alt="Thumbnail" />
      ),
    },
    {
      id: "toolbarRender",
      title: { zh: "自定义工具栏", en: "Custom Toolbar" },
      description: {
        zh: "通过 preview.actionsRender（或 toolbarRender）自定义操作栏与按钮。",
        en: "Customize lightbox actions via preview.actionsRender or toolbarRender.",
      },
      code: `import { Button, Image, Space } from "@s-design/sui";

export function ToolbarRenderDemo() {
  return (
    <Image
      width={200}
      src={IMG_ALPINE}
      preview={{
        actionsRender: (original, { actions }) => (
          <Space>
            {original}
            <Button size="small" onClick={() => actions.onReset()}>Reset</Button>
          </Space>
        ),
      }}
    />
  );
}`,
      render: () => (
        <Image
          width={200}
          src={IMG_ALPINE}
          alt="Alpine"
          preview={{
            actionsRender: (original, { actions }) => (
              <Space>
                {original}
                <Button size="small" onClick={() => actions.onReset()}>
                  {t("重置", "Reset")}
                </Button>
              </Space>
            ),
          }}
        />
      ),
    },
    {
      id: "imageRender",
      title: { zh: "自定义预览内容", en: "Custom Preview Content" },
      description: {
        zh: "通过 preview.imageRender 包装或替换预览节点。",
        en: "Wrap or replace the preview media element via preview.imageRender.",
      },
      code: `import { Image } from "@s-design/sui";

export function ImageRenderDemo() {
  return (
    <Image
      width={200}
      src={IMG_ALPINE}
      preview={{
        imageRender: (node, { transform }) => (
          <div style={{ border: "2px solid #1677ff", padding: "4px" }} data-scale={transform.scale}>
            {node}
          </div>
        ),
      }}
    />
  );
}`,
      render: () => (
        <Image
          width={200}
          src={IMG_ALPINE}
          alt="Alpine"
          preview={{
            imageRender: (node, { transform }) => (
              <div
                style={{ border: "2px solid #1677ff", padding: "4px" }}
                data-scale={transform.scale}
              >
                {node}
              </div>
            ),
          }}
        />
      ),
    },
    {
      id: "mask",
      title: { zh: "预览遮罩", en: "Preview Mask" },
      description: {
        zh: "通过 preview.cover 自定义悬停遮罩内容，或通过 preview.mask 控制预览背景遮罩。",
        en: "Customize hover cover via preview.cover and lightbox backdrop via preview.mask.",
      },
      code: `import { Image } from "@s-design/sui";
import { EyeIcon } from "@icons";

export function ImageMaskDemo() {
  return (
    <Image
      width={200}
      src={IMG_FOREST}
      preview={{
        mask: { blur: true },
        cover: <span><EyeIcon size={14} /> Inspect</span>,
      }}
    />
  );
}`,
      render: () => (
        <Image
          width={200}
          src={IMG_FOREST}
          alt="Forest"
          preview={{
            mask: { blur: true },
            cover: (
              <span style={{ display: "inline-flex", "align-items": "center", gap: "6px" }}>
                <EyeIcon size={14} />
                <span>{t("查看高清大图", "Inspect")}</span>
              </span>
            ),
          }}
        />
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic styles & classes" },
      description: {
        zh: "支持 root、image、cover 及嵌套 popup.{root,mask,body,footer,actions,close}。",
        en: "Supports root, image, cover, and nested popup.{root,mask,body,footer,actions,close}.",
      },
      code: `import { Image } from "@s-design/sui";

export function ImageStyleClassDemo() {
  return (
    <Image
      width={200}
      src={IMG_ALPINE}
      styles={{
        root: { "border-radius": "12px", border: "2px solid var(--s-primary)" },
        popup: { actions: { background: "rgba(22, 119, 255, 0.85)" } },
      }}
    />
  );
}`,
      render: () => (
        <Image
          width={200}
          src={IMG_ALPINE}
          alt="Styled"
          styles={{
            root: { "border-radius": "12px", border: "2px solid var(--s-primary)" },
            popup: { actions: { background: "rgba(22, 119, 255, 0.85)" } },
          }}
        />
      ),
    },
    {
      id: "nested",
      title: { zh: "嵌套", en: "Nested" },
      description: {
        zh: "在容器或预览组内嵌套多张图片。",
        en: "Nested images inside a PreviewGroup container.",
      },
      code: `import { Image, Space } from "@s-design/sui";

export function ImageNestedDemo() {
  return (
    <Image.PreviewGroup>
      <Space>
        <Image width={120} src={IMG_ALPINE} alt="Nested 1" />
        <Image width={120} src={IMG_FOREST} alt="Nested 2" />
      </Space>
    </Image.PreviewGroup>
  );
}`,
      render: () => (
        <Image.PreviewGroup>
          <Space>
            <Image width={120} src={IMG_ALPINE} alt="Nested 1" />
            <Image width={120} src={IMG_FOREST} alt="Nested 2" />
          </Space>
        </Image.PreviewGroup>
      ),
    },
  ],
  props: [
    {
      name: "src",
      description: { zh: "图片地址", en: "Image source URL" },
      type: "string",
    },
    {
      name: "alt",
      description: { zh: "图像替代文本", en: "Alternative text description" },
      type: "string",
    },
    {
      name: "width",
      description: { zh: "图像宽度", en: "Image width" },
      type: "number | string",
    },
    {
      name: "height",
      description: { zh: "图像高度", en: "Image height" },
      type: "number | string",
    },
    {
      name: "fallback",
      description: { zh: "加载失败时的容错地址", en: "Fallback image URL when loading fails" },
      type: "string",
    },
    {
      name: "placeholder",
      description: {
        zh: "加载完成前展示的占位节点",
        en: "Placeholder element displayed until image loads",
      },
      type: "JSX.Element",
    },
    {
      name: "preview",
      description: {
        zh: "预览功能开关或配置对象",
        en: "Enable preview or pass ImagePreviewConfig",
      },
      type: "boolean | ImagePreviewConfig",
      default: "true",
    },
    {
      name: "loading",
      description: { zh: "原生 img 懒加载策略", en: "Native img loading strategy" },
      type: '"eager" | "lazy"',
    },
    {
      name: "crossorigin",
      description: {
        zh: "原生 img crossorigin 属性（小写）",
        en: "Native img crossorigin attribute (lowercase)",
      },
      type: '"anonymous" | "use-credentials" | ""',
    },
    {
      name: "onLoad",
      description: { zh: "图片加载完成回调", en: "Callback executed when image finishes loading" },
      type: "(e: Event) => void",
    },
    {
      name: "onError",
      description: { zh: "图片加载失败回调", en: "Callback executed when image fails to load" },
      type: "(e: Event) => void",
    },
    {
      name: "onClick",
      description: { zh: "点击图片回调", en: "Callback executed when clicking the image" },
      type: "(e: MouseEvent) => void",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic class name map for slots" },
      type: "SemanticClassNames<ImageSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽内联样式映射", en: "Semantic style map for slots" },
      type: "SemanticStyles<ImageSlots>",
    },
  ],
  extraTables: [
    {
      id: "image-preview-config",
      title: { zh: "ImagePreviewConfig", en: "ImagePreviewConfig" },
      description: {
        zh: "传递给 preview 属性的预览灯箱配置对象。",
        en: "Lightbox configuration object accepted by the preview prop.",
      },
      props: [
        {
          name: "open",
          description: { zh: "受控控制预览灯箱开关", en: "Controlled lightbox visibility" },
          type: "boolean",
        },
        {
          name: "onOpenChange",
          description: {
            zh: "灯箱开关状态变更回调",
            en: "Callback when lightbox visibility changes",
          },
          type: "(open: boolean) => void",
        },
        {
          name: "src",
          description: {
            zh: "自定义预览大图地址（仅单图模式生效）",
            en: "Custom high-res preview image URL (single image mode)",
          },
          type: "string",
        },
        {
          name: "mask",
          description: { zh: "自定义悬停遮罩内容", en: "Custom hover mask overlay element" },
          type: "JSX.Element",
        },
        {
          name: "minScale",
          description: { zh: "最小缩放倍数", en: "Minimum zoom scale" },
          type: "number",
          default: "1",
        },
        {
          name: "maxScale",
          description: { zh: "最大缩放倍数", en: "Maximum zoom scale" },
          type: "number",
          default: "50",
        },
        {
          name: "scaleStep",
          description: { zh: "每次缩放步进值", en: "Zoom increment per step" },
          type: "number",
          default: "0.5",
        },
        {
          name: "movable",
          description: {
            zh: "是否允许拖拽平移预览图片",
            en: "Allow pointer dragging to pan the image",
          },
          type: "boolean",
          default: "true",
        },
        {
          name: "closeIcon",
          description: { zh: "自定义关闭图标", en: "Custom close button icon" },
          type: "JSX.Element",
        },
        {
          name: "toolbarRender",
          description: {
            zh: "自定义工具栏渲染函数，可访问 transform 与 actions",
            en: "Custom toolbar renderer receiving transform state and actions",
          },
          type: "(originalNode: JSX.Element, info: { transform; actions; current; total }) => JSX.Element",
        },
      ],
    },
    {
      id: "image-preview-group",
      title: { zh: "Image.PreviewGroup", en: "Image.PreviewGroup" },
      description: {
        zh: "包裹多个 Image 或传入 items 数组实现画廊预览。",
        en: "Wrap multiple Image elements or provide items to enable gallery navigation.",
      },
      props: [
        {
          name: "items",
          description: {
            zh: "直接传入预览图片列表，支持字符串 URL 或 { id?, src, alt? }",
            en: "Array of image URLs or { id?, src, alt? } objects",
          },
          type: "Array<string | PreviewGroupItem>",
        },
        {
          name: "fallback",
          description: {
            zh: "子 Image 未指定 fallback 时使用的默认容错地址",
            en: "Default fallback URL inherited by child Image elements",
          },
          type: "string",
        },
        {
          name: "preview",
          description: {
            zh: "组预览开关或扩展配置（在 ImagePreviewConfig 基础上新增 current 与 onChange）",
            en: "Enable group preview or extend ImagePreviewConfig with current and onChange",
          },
          type: "boolean | (ImagePreviewConfig & { current?: number; onChange?: (current: number, prev: number) => void })",
          default: "true",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "图片外层容器 (.s-image)", en: "Outer image wrapper (.s-image)" },
    },
    {
      slot: "image",
      description: {
        zh: "原生 img 元素 (.s-image-img)",
        en: "Inner img element (.s-image-img)",
      },
    },
    {
      slot: "cover",
      description: {
        zh: "悬停预览遮罩层 (.s-image-mask)",
        en: "Hover preview mask overlay (.s-image-mask)",
      },
    },
    {
      slot: "popup",
      description: {
        zh: "原生 dialog 预览灯箱 (.s-image-preview-dialog)",
        en: "Native dialog lightbox overlay (.s-image-preview-dialog)",
      },
    },
    {
      slot: "popup.root",
      description: {
        zh: "预览灯箱根 dialog 元素",
        en: "Preview lightbox root dialog element",
      },
    },
    {
      slot: "popup.mask",
      description: {
        zh: "预览灯箱遮罩层",
        en: "Preview lightbox mask layer",
      },
    },
    {
      slot: "popup.body",
      description: {
        zh: "预览灯箱图片舞台区域",
        en: "Preview lightbox image stage body",
      },
    },
    {
      slot: "popup.footer",
      description: {
        zh: "预览灯箱底部栏（计数与工具栏）",
        en: "Preview lightbox footer area (counter & toolbar)",
      },
    },
    {
      slot: "popup.actions",
      description: {
        zh: "预览灯箱操作按钮工具栏",
        en: "Preview lightbox actions toolbar",
      },
    },
    {
      slot: "popup.close",
      description: {
        zh: "预览灯箱关闭按钮",
        en: "Preview lightbox close button",
      },
    },
    {
      slot: "toolbar",
      description: {
        zh: "底部操作工具栏 (.s-image-preview-toolbar)",
        en: "Bottom action toolbar (.s-image-preview-toolbar)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-z-image-preview",
      description: { zh: "预览灯箱 dialog 层级", en: "Preview lightbox dialog z-index" },
      type: "number",
      default: "1080",
    },
    {
      name: "--s-mask-blur",
      description: {
        zh: "灯箱背景毛玻璃模糊半径",
        en: "Backdrop blur radius for lightbox overlay",
      },
      type: "px",
      default: "4px",
    },
    {
      name: "--s-color-fill-tertiary",
      description: { zh: "占位容器背景色", en: "Placeholder container background" },
      type: "color",
      default: "rgba(0, 0, 0, 0.04) / rgba(255, 255, 255, 0.08) (dark)",
    },
    {
      name: "--s-font-size",
      description: { zh: "遮罩文字字号", en: "Mask overlay font size" },
      type: "px",
      default: "14px",
    },
    {
      name: "--s-transition",
      description: { zh: "灯箱按钮交互过渡", en: "Transition timing for lightbox buttons" },
      type: "string",
      default: "0.2s cubic-bezier(0.645, 0.045, 0.355, 1)",
    },
  ],
  faq: [
    {
      question: {
        zh: "Image.PreviewGroup 中同时传 items 和渲染子 Image 会怎样？",
        en: "Can I mix items and child Image elements inside Image.PreviewGroup?",
      },
      answer: {
        zh: "当传入非空 items 时，画廊列表会以 items 为准，而子 Image 点击时默认按自动生成的 internal id 匹配。建议二选一：要么直接包裹多个 Image，要么配合 items 与受控 preview.open 使用。",
        en: "When items is non-empty, PreviewGroup ignores internally registered children IDs unless items carry matching ids/srcs. Prefer either wrapping child Images without items, or driving items with a controlled preview.open state.",
      },
    },
    {
      question: {
        zh: "为何预览支持全屏原生快捷键？",
        en: "Which keyboard shortcuts are supported in the preview lightbox?",
      },
      answer: {
        zh: "打开灯箱后支持 ArrowLeft / ArrowRight 切换图片、+ / = 放大、- 缩小、0 重置变换以及 Esc 关闭灯箱。",
        en: "ArrowLeft/ArrowRight navigate gallery items, +/= zoom in, - zooms out, 0 resets transform, and Esc closes the dialog.",
      },
    },
  ],
};
