import { createSignal } from "solid-js";
import {
  Button,
  Flex,
  message,
  Space,
  Typography,
  Upload,
  type UploadFile,
  type UploadListType,
} from "@s-design/sui";
import { LoaderIcon, PaperclipIcon, PlusIcon, UploadIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const fileTypeInitialFiles: UploadFile[] = [
  { uid: "-2", name: "pdf.pdf", status: "done", url: "https://example.com/demo.pdf" },
  { uid: "-3", name: "doc.doc", status: "done", url: "https://example.com/demo.doc" },
  { uid: "-4", name: "image.png", status: "error" },
  { uid: "-5", name: "pdf.pdf", status: "error" },
  { uid: "-6", name: "doc.doc", status: "error" },
];

const renderBadgeIcon = (label: string, color: string) => (
  <span
    style={{
      display: "inline-flex",
      "align-items": "center",
      "justify-content": "center",
      width: "28px",
      height: "28px",
      "border-radius": "6px",
      background: color,
      color: "#fff",
      "font-size": "10px",
      "font-weight": "700",
      "letter-spacing": "0.2px",
    }}
  >
    {label}
  </span>
);

const renderFileTypeIcon = (file: UploadFile, listType?: UploadListType) => {
  if (file.status === "uploading") return <LoaderIcon size={16} />;
  if (listType === "picture" || listType === "picture-card" || listType === "picture-circle") {
    const name = file.name.toLowerCase();
    if (name.endsWith(".pdf")) return renderBadgeIcon("PDF", "#cf1322");
    if (name.endsWith(".xlsx") || name.endsWith(".xls") || name.endsWith(".csv")) {
      return renderBadgeIcon("XLS", "#389e0d");
    }
    if (name.endsWith(".doc") || name.endsWith(".docx")) return renderBadgeIcon("DOC", "#0958d9");
    if (/\.(webp|svg|png|gif|jpg|jpeg|jfif|bmp)$/.test(name)) {
      return renderBadgeIcon("IMG", "#722ed1");
    }
  }
  return <PaperclipIcon size={16} />;
};

const tokenDemoFiles: UploadFile[] = [
  {
    uid: "1",
    name: "xxx.png",
    status: "uploading",
    url: "https://example.com/xxx.png",
    percent: 33,
  },
  { uid: "2", name: "yyy.png", status: "done", url: "https://example.com/yyy.png" },
  {
    uid: "3",
    name: "zzz.png",
    status: "error",
    response: "Server Error 500",
    url: "https://example.com/zzz.png",
  },
];

const sampleImg =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="#e6f4ff"/><circle cx="60" cy="48" r="22" fill="#1677ff"/><path d="M22 104c8-20 68-20 76 0" fill="#69b1ff"/></svg>'
  );

const initialFiles: UploadFile[] = [
  { uid: "1", name: "report.pdf", status: "done", url: "https://example.com/report.pdf" },
  { uid: "2", name: "avatar.png", status: "done", url: sampleImg },
  { uid: "3", name: "broken.png", status: "error" },
];

export const uploadDoc: ComponentDoc = {
  name: "Upload",
  slug: "upload",
  category: "data-entry",
  importName: "Upload",
  subComponents: ["Upload.Dragger"],
  title: { zh: "上传", en: "Upload" },
  description: {
    zh: "文件选择上传和拖拽上传控件，支持点击、拖拽、粘贴、文件夹上传、照片墙、圆形照片墙、手动上传、自定义图标/列表项/进度条与语义化样式。",
    en: "File selection and drag-and-drop upload control supporting click, drag, paste, directory upload, picture-card, picture-circle, manual upload, custom icons/items/progress, and semantic styling.",
  },
  whenToUse: {
    zh: [
      "当需要上传一个或一些文件时。",
      "当需要展现上传的进度时。",
      "当需要使用拖拽或粘贴交互时。",
    ],
    en: [
      "When uploading one or more files.",
      "When displaying upload progress inline.",
      "When drag-and-drop or clipboard paste improves workflow.",
    ],
  },
  howToUse: {
    description: {
      zh: "使用 <Upload> 包裹触发按钮，通过 customRequest 或 action 接入上传服务。",
      en: "Wrap a trigger element in <Upload> and connect via customRequest or action.",
    },
    code: `import { Button, Upload } from "@s-design/sui";

export default function App() {
  return (
    <Upload customRequest={({ onSuccess }) => onSuccess({ ok: true })}>
      <Button>Click to Upload</Button>
    </Upload>
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "点击上传", en: "Upload by clicking" },
      description: {
        zh: "经典款式，用户点击按钮弹出文件选择框。",
        en: "Classic mode: click button to pick files.",
      },
      code: `import { Button, message, Upload } from "@s-design/sui";

export default function App() {
  return (
    <Upload
      onChange={({ file }) => {
        if (file.status === "done") message.success(\`\${file.name} uploaded\`);
      }}
    >
      <Button>Click to Upload</Button>
    </Upload>
  );
}`,
      render: () => (
        <Upload
          onChange={({ file }) => {
            if (file.status === "done") message.success(`${file.name} uploaded`);
          }}
        >
          <Button icon={<UploadIcon size={14} />}>{t("点击上传", "Click to Upload")}</Button>
        </Upload>
      ),
    },
    {
      id: "avatar",
      title: { zh: "用户头像", en: "Avatar" },
      description: {
        zh: "点击上传用户头像，并限制图片大小。",
        en: "Upload a user avatar with format validation.",
      },
      code: `import { createSignal } from "solid-js";
import { Upload } from "@s-design/sui";

export default function App() {
  const [url, setUrl] = createSignal<string>("");
  return (
    <Upload listType="picture-card" showUploadList={false} accept="image/*">
      {url() ? <img src={url()} alt="avatar" style={{ width: "100%" }} /> : <span>+ Upload</span>}
    </Upload>
  );
}`,
      render: () => {
        const [url, setUrl] = createSignal(sampleImg);
        return (
          <Upload
            listType="picture-card"
            showUploadList={false}
            accept="image/*"
            onChange={({ file }) => {
              if (file.thumbUrl) setUrl(file.thumbUrl);
            }}
          >
            {url() ? (
              <img
                src={url()}
                alt="avatar"
                style={{ width: "100%", height: "100%", "object-fit": "cover" }}
              />
            ) : (
              <PlusIcon size={20} />
            )}
          </Upload>
        );
      },
    },
    {
      id: "defaultFileList",
      title: { zh: "已上传的文件列表", en: "Default Files" },
      description: {
        zh: "使用 defaultFileList 设置已上传的内容。",
        en: "Initialize uploaded files via defaultFileList.",
      },
      code: `import { Button, Upload } from "@s-design/sui";

export default function App() {
  return (
    <Upload defaultFileList={initialFiles}>
      <Button>Upload</Button>
    </Upload>
  );
}`,
      render: () => (
        <Upload defaultFileList={initialFiles}>
          <Button icon={<UploadIcon size={14} />}>{t("上传文件", "Upload")}</Button>
        </Upload>
      ),
    },
    {
      id: "picture-card",
      title: { zh: "照片墙", en: "Pictures Wall" },
      description: {
        zh: "用户可以上传图片并在列表中显示缩略图。",
        en: "Display uploaded images in a thumbnail grid.",
      },
      code: `import { Upload } from "@s-design/sui";

export default function App() {
  return (
    <Upload listType="picture-card" defaultFileList={[{ uid: "1", name: "a.png", status: "done", url: sampleImg }]}>
      <div>+ Upload</div>
    </Upload>
  );
}`,
      render: () => (
        <Upload
          listType="picture-card"
          defaultFileList={[{ uid: "pc-1", name: "avatar.png", status: "done", url: sampleImg }]}
        >
          <Flex vertical align="center" gap={4}>
            <PlusIcon size={18} />
            <span style={{ "font-size": "12px" }}>{t("上传", "Upload")}</span>
          </Flex>
        </Upload>
      ),
    },
    {
      id: "picture-circle",
      title: { zh: "圆形照片墙", en: "Pictures Circle" },
      description: {
        zh: '设置 listType="picture-circle" 展示圆形缩略图。',
        en: 'Use listType="picture-circle" for circular thumbnails.',
      },
      code: `import { Upload } from "@s-design/sui";

export default function App() {
  return (
    <Upload listType="picture-circle" defaultFileList={[{ uid: "1", name: "a.png", status: "done", url: sampleImg }]}>
      <span>+</span>
    </Upload>
  );
}`,
      render: () => (
        <Upload
          listType="picture-circle"
          defaultFileList={[{ uid: "pcr-1", name: "avatar.png", status: "done", url: sampleImg }]}
        >
          <Flex vertical align="center" gap={4}>
            <PlusIcon size={18} />
            <span style={{ "font-size": "12px" }}>{t("上传", "Upload")}</span>
          </Flex>
        </Upload>
      ),
    },
    {
      id: "fileList",
      title: { zh: "完全控制的上传列表", en: "Complete control over file list" },
      description: {
        zh: "使用 fileList 对列表进行完全受控。",
        en: "Control the uploaded file list via fileList and onChange.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Upload, type UploadFile } from "@s-design/sui";

export default function App() {
  const [list, setList] = createSignal<UploadFile[]>(initialFiles);
  return (
    <Upload fileList={list()} onChange={({ fileList }) => setList(fileList)}>
      <Button>Upload</Button>
    </Upload>
  );
}`,
      render: () => {
        const [list, setList] = createSignal<UploadFile[]>(initialFiles.slice(0, 2));
        return (
          <Upload fileList={list()} onChange={({ fileList }) => setList(fileList)}>
            <Button icon={<UploadIcon size={14} />}>{t("受控上传", "Controlled Upload")}</Button>
          </Upload>
        );
      },
    },
    {
      id: "drag",
      title: { zh: "拖拽上传", en: "Drag and Drop" },
      description: {
        zh: "把文件拖入指定区域，完成上传。",
        en: "Drag files into the drop area to upload.",
      },
      code: `import { Typography, Upload } from "@s-design/sui";

export default function App() {
  return (
    <Upload.Dragger multiple>
      <Typography.Text>Click or drag file to this area to upload</Typography.Text>
    </Upload.Dragger>
  );
}`,
      render: () => (
        <Upload.Dragger multiple>
          <Flex vertical align="center" gap={6}>
            <UploadIcon size={28} />
            <Typography.Text>
              {t("点击或拖拽文件到此区域上传", "Click or drag file to this area to upload")}
            </Typography.Text>
            <Typography.Text type="secondary" style={{ "font-size": "12px" }}>
              {t("支持单个或批量上传", "Support for a single or bulk upload.")}
            </Typography.Text>
          </Flex>
        </Upload.Dragger>
      ),
    },
    {
      id: "paste",
      title: { zh: "粘贴上传", en: "Paste to upload" },
      description: {
        zh: "开启 pastable 后可直接粘贴剪贴板中的文件。",
        en: "Enable pastable to upload files pasted from clipboard.",
      },
      code: `import { Typography, Upload } from "@s-design/sui";

export default function App() {
  return (
    <Upload.Dragger pastable>
      <Typography.Text>Focus and paste files here (Ctrl+V)</Typography.Text>
    </Upload.Dragger>
  );
}`,
      render: () => (
        <Upload.Dragger pastable>
          <Typography.Text>
            {t("聚焦此区域后按 Ctrl/Cmd+V 粘贴文件", "Focus and paste files here (Ctrl/Cmd+V)")}
          </Typography.Text>
        </Upload.Dragger>
      ),
    },
    {
      id: "directory",
      title: { zh: "文件夹上传", en: "Upload directory" },
      description: { zh: "支持上传整个文件夹。", en: "Select and upload an entire directory." },
      code: `import { Button, Upload } from "@s-design/sui";

export default function App() {
  return (
    <Upload directory>
      <Button>Upload Directory</Button>
    </Upload>
  );
}`,
      render: () => (
        <Upload directory>
          <Button icon={<UploadIcon size={14} />}>{t("上传文件夹", "Upload Directory")}</Button>
        </Upload>
      ),
    },
    {
      id: "upload-manually",
      title: { zh: "手动上传", en: "Upload manually" },
      description: {
        zh: "beforeUpload 返回 false 后手动触发上传。",
        en: "Return false from beforeUpload to queue files and upload manually.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, message, Space, Upload, type UploadFile } from "@s-design/sui";

export default function App() {
  const [list, setList] = createSignal<UploadFile[]>([]);
  return (
    <Space direction="vertical">
      <Upload fileList={list()} beforeUpload={() => false} onChange={({ fileList }) => setList(fileList)}>
        <Button>Select File</Button>
      </Upload>
      <Button type="primary" disabled={list().length === 0} onClick={() => { message.success("Uploaded!"); setList([]); }}>
        Start Upload
      </Button>
    </Space>
  );
}`,
      render: () => {
        const [list, setList] = createSignal<UploadFile[]>([]);
        return (
          <Flex vertical gap="small" align="start">
            <Upload
              fileList={list()}
              beforeUpload={() => false}
              onChange={({ fileList }) => setList(fileList)}
            >
              <Button icon={<UploadIcon size={14} />}>{t("选择文件", "Select File")}</Button>
            </Upload>
            <Button
              type="primary"
              disabled={list().length === 0}
              onClick={() => {
                message.success(
                  t(`已模拟上传 ${list().length} 个文件`, `Uploaded ${list().length} file(s)`)
                );
                setList([]);
              }}
            >
              {t("开始上传", "Start Upload")}
            </Button>
          </Flex>
        );
      },
    },
    {
      id: "upload-png-only",
      title: { zh: "只上传 png 图片", en: "Upload png file only" },
      description: {
        zh: "beforeUpload 返回 Upload.LIST_IGNORE 忽略非 PNG 文件。",
        en: "Return Upload.LIST_IGNORE from beforeUpload to ignore non-PNG files.",
      },
      code: `import { Button, message, Upload } from "@s-design/sui";

export default function App() {
  return (
    <Upload
      accept=".png"
      beforeUpload={(file) => {
        const isPNG = file.type === "image/png";
        if (!isPNG) message.error(\`\${file.name} is not a png file\`);
        return isPNG || Upload.LIST_IGNORE;
      }}
    >
      <Button>Upload png only</Button>
    </Upload>
  );
}`,
      render: () => (
        <Upload
          accept=".png"
          beforeUpload={(file) => {
            const isPNG = file.type === "image/png";
            if (!isPNG) message.error(`${file.name} is not a png file`);
            return isPNG || Upload.LIST_IGNORE;
          }}
        >
          <Button icon={<UploadIcon size={14} />}>{t("仅上传 PNG", "Upload png only")}</Button>
        </Upload>
      ),
    },
    {
      id: "picture-style",
      title: { zh: "图片列表样式", en: "Pictures with list style" },
      description: {
        zh: '设置 listType="picture" 展示图文列表。',
        en: "Render files with thumbnails in list layout.",
      },
      code: `import { Button, Upload } from "@s-design/sui";

export default function App() {
  return (
    <Upload listType="picture" defaultFileList={initialFiles}>
      <Button>Upload</Button>
    </Upload>
  );
}`,
      render: () => (
        <Upload listType="picture" defaultFileList={initialFiles.slice(0, 2)}>
          <Button icon={<UploadIcon size={14} />}>{t("上传图片", "Upload")}</Button>
        </Upload>
      ),
    },
    {
      id: "preview-file",
      title: { zh: "自定义预览", en: "Customize preview file" },
      description: {
        zh: "通过 previewFile 自定义缩略图/预览数据生成。",
        en: "Customize file preview generation with previewFile.",
      },
      code: `import { Button, Upload } from "@s-design/sui";

export default function App() {
  return (
    <Upload listType="picture" previewFile={async () => sampleImg}>
      <Button>Upload with Custom Preview</Button>
    </Upload>
  );
}`,
      render: () => (
        <Upload listType="picture" previewFile={async () => sampleImg}>
          <Button icon={<UploadIcon size={14} />}>
            {t("自定义预览上传", "Custom Preview Upload")}
          </Button>
        </Upload>
      ),
    },
    {
      id: "max-count",
      title: { zh: "限制数量", en: "Max Count" },
      description: {
        zh: "通过 maxCount 限制最大上传文件数；为 1 时始终替换最新文件。",
        en: "Limit file count with maxCount (1 replaces latest file).",
      },
      code: `import { Button, Space, Upload } from "@s-design/sui";

export default function App() {
  return (
    <Space wrap>
      <Upload maxCount={1}><Button>Upload (Max: 1)</Button></Upload>
      <Upload maxCount={3} multiple><Button>Upload (Max: 3)</Button></Upload>
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <Upload maxCount={1}>
            <Button icon={<UploadIcon size={14} />}>{t("最多 1 个", "Upload (Max: 1)")}</Button>
          </Upload>
          <Upload maxCount={3} multiple>
            <Button icon={<UploadIcon size={14} />}>{t("最多 3 个", "Upload (Max: 3)")}</Button>
          </Upload>
        </Space>
      ),
    },
    {
      id: "transform-file",
      title: { zh: "上传前转换文件", en: "Transform file before request" },
      description: {
        zh: "在 beforeUpload 中返回新的 File/Blob 以在上传前处理文件。",
        en: "Return a new File/Blob from beforeUpload to transform before uploading.",
      },
      code: `import { Button, Upload } from "@s-design/sui";

export default function App() {
  return (
    <Upload
      beforeUpload={async (file) =>
        new File([file], \`transformed-\${file.name}\`, { type: file.type })
      }
    >
      <Button>Upload & Rename</Button>
    </Upload>
  );
}`,
      render: () => (
        <Upload
          beforeUpload={async (file) =>
            new File([file], `transformed-${file.name}`, { type: file.type })
          }
        >
          <Button icon={<UploadIcon size={14} />}>{t("上传并重命名", "Upload & Rename")}</Button>
        </Upload>
      ),
    },
    {
      id: "upload-with-aliyun-oss",
      title: { zh: "阿里云 OSS", en: "Aliyun OSS" },
      description: {
        zh: "通过动态 data 与 customRequest 接入对象存储签名直传。",
        en: "Use dynamic data and customRequest for signed OSS direct uploads.",
      },
      code: `import { Button, Upload } from "@s-design/sui";

export default function App() {
  return (
    <Upload
      action={async () => "https://oss.example.com/upload"}
      data={(file) => ({ key: \`uploads/\${file.name}\`, policy: "demo-policy" })}
      customRequest={({ onSuccess }) => setTimeout(() => onSuccess({ ok: true }), 200)}
    >
      <Button>Upload to OSS</Button>
    </Upload>
  );
}`,
      render: () => (
        <Upload
          action={async () => "https://oss.example.com/upload"}
          data={(file) => ({ key: `uploads/${file.name}`, policy: "demo-policy" })}
          customRequest={({ onSuccess }) => window.setTimeout(() => onSuccess({ ok: true }), 200)}
        >
          <Button icon={<UploadIcon size={14} />}>
            {t("直传 OSS（示例）", "Upload to OSS (Mock)")}
          </Button>
        </Upload>
      ),
    },
    {
      id: "upload-custom-action-icon",
      title: { zh: "自定义交互图标和文件信息", en: "Custom action icons and extra info" },
      description: {
        zh: "通过 showUploadList 自定义操作图标及额外信息。",
        en: "Customize action icons and extra metadata via showUploadList.",
      },
      code: `import { Button, Upload } from "@s-design/sui";

export default function App() {
  return (
    <Upload
      defaultFileList={initialFiles.slice(0, 2)}
      showUploadList={{
        showDownloadIcon: true,
        downloadIcon: "DL",
        removeIcon: "×",
        extra: (file) => <span style={{ "margin-left": "8px", opacity: 0.6 }}>({file.status})</span>,
      }}
    >
      <Button>Upload</Button>
    </Upload>
  );
}`,
      render: () => (
        <Upload
          defaultFileList={initialFiles.slice(0, 2)}
          showUploadList={{
            showDownloadIcon: true,
            downloadIcon: <span style={{ "font-size": "11px" }}>DL</span>,
            removeIcon: <span style={{ "font-size": "12px" }}>×</span>,
            extra: (file) => (
              <span style={{ "margin-inline-start": "6px", opacity: 0.6, "font-size": "12px" }}>
                ({file.status})
              </span>
            ),
          }}
        >
          <Button icon={<UploadIcon size={14} />}>{t("自定义图标", "Custom Actions")}</Button>
        </Upload>
      ),
    },
    {
      id: "drag-sorting",
      title: { zh: "上传列表拖拽排序", en: "Drag sorting of uploadList" },
      description: {
        zh: "使用 itemRender 为列表项自定义渲染与排序能力。",
        en: "Use itemRender to customize upload list items with custom ordering.",
      },
      code: `import { Button, Upload } from "@s-design/sui";

export default function App() {
  return (
    <Upload
      defaultFileList={initialFiles.slice(0, 2)}
      itemRender={(originNode) => (
        <div style={{ cursor: "grab" }}>{originNode}</div>
      )}
    >
      <Button>Upload</Button>
    </Upload>
  );
}`,
      render: () => (
        <Upload
          defaultFileList={initialFiles.slice(0, 2)}
          itemRender={(originNode) => <div style={{ cursor: "grab" }}>{originNode}</div>}
        >
          <Button icon={<UploadIcon size={14} />}>
            {t("自定义列表渲染", "Custom itemRender")}
          </Button>
        </Upload>
      ),
    },
    {
      id: "crop-image",
      title: { zh: "上传前裁切图片", en: "Crop image before uploading" },
      description: {
        zh: "可在 beforeUpload 阶段接入图片裁切弹窗。",
        en: "Integrate an image crop step inside beforeUpload.",
      },
      code: `import { Upload } from "@s-design/sui";

export default function App() {
  return (
    <Upload listType="picture-card" accept="image/*" beforeUpload={(file) => file}>
      <span>+ Crop</span>
    </Upload>
  );
}`,
      render: () => (
        <Upload listType="picture-card" accept="image/*" beforeUpload={(file) => file}>
          <Flex vertical align="center" gap={4}>
            <PlusIcon size={18} />
            <span style={{ "font-size": "12px" }}>{t("选择图片", "Select")}</span>
          </Flex>
        </Upload>
      ),
    },
    {
      id: "customize-progress-bar",
      title: { zh: "自定义进度条样式", en: "Customize Progress Bar" },
      description: {
        zh: "通过 progress 配置进度条高度与渐变色。",
        en: "Customize progress bar thickness and gradient via progress prop.",
      },
      code: `import { Button, Upload } from "@s-design/sui";

export default function App() {
  return (
    <Upload
      defaultFileList={[{ uid: "p1", name: "video.mp4", status: "uploading", percent: 65 }]}
      progress={{ strokeColor: { "0%": "#108ee9", "100%": "#87d068" }, strokeWidth: 4 }}
    >
      <Button>Upload</Button>
    </Upload>
  );
}`,
      render: () => (
        <Upload
          defaultFileList={[{ uid: "pb-1", name: "video.mp4", status: "uploading", percent: 65 }]}
          progress={{ strokeColor: { "0%": "#108ee9", "100%": "#87d068" }, strokeWidth: 4 }}
        >
          <Button icon={<UploadIcon size={14} />}>{t("渐变进度条", "Gradient Progress")}</Button>
        </Upload>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes 和 styles 自定义语义化结构。",
        en: "Customize semantic DOM slots using objects or functions.",
      },
      code: `import { Button, Upload } from "@s-design/sui";

export default function App() {
  return (
    <Upload
      defaultFileList={initialFiles.slice(0, 1)}
      styles={({ props }) => ({
        list: { "border-left": "2px solid #1677ff", "padding-left": "8px" },
        item: { opacity: props.disabled ? 0.5 : 1 },
      })}
    >
      <Button>Styled Upload</Button>
    </Upload>
  );
}`,
      render: () => (
        <Upload
          defaultFileList={initialFiles.slice(0, 1)}
          styles={({ props }) => ({
            list: { "border-inline-start": "2px solid #1677ff", "padding-inline-start": "8px" },
            item: { opacity: props.disabled ? 0.5 : 1 },
          })}
        >
          <Button icon={<UploadIcon size={14} />}>{t("语义化样式", "Styled Upload")}</Button>
        </Upload>
      ),
    },
    {
      id: "file-type",
      title: { zh: "按文件类型显示图标", en: "File Type Icons" },
      description: {
        zh: "根据文件扩展名默认显示对应的类型图标。",
        en: "Render file-type icons by file extension via iconRender.",
      },
      code: `import { Upload, type UploadFile, type UploadListType } from "@s-design/sui";
import { LoaderIcon, PaperclipIcon, PlusIcon } from "@icons";

const renderBadge = (label: string, color: string) => (
  <span style={{ display: "inline-flex", "align-items": "center", "justify-content": "center", width: "28px", height: "28px", "border-radius": "6px", background: color, color: "#fff", "font-size": "10px", "font-weight": "700" }}>
    {label}
  </span>
);

const iconRender = (file: UploadFile, listType?: UploadListType) => {
  if (file.status === "uploading") return <LoaderIcon size={16} />;
  if (listType === "picture" || listType === "picture-card" || listType === "picture-circle") {
    const name = file.name.toLowerCase();
    if (name.endsWith(".pdf")) return renderBadge("PDF", "#cf1322");
    if (name.endsWith(".xlsx") || name.endsWith(".xls") || name.endsWith(".csv")) return renderBadge("XLS", "#389e0d");
    if (name.endsWith(".doc") || name.endsWith(".docx")) return renderBadge("DOC", "#0958d9");
    if (/\\.(webp|svg|png|gif|jpg|jpeg|jfif|bmp)$/.test(name)) return renderBadge("IMG", "#722ed1");
  }
  return <PaperclipIcon size={16} />;
};

export default function App() {
  return (
    <Upload defaultFileList={fileList} listType="picture-card" iconRender={iconRender}>
      <button type="button" style={{ border: 0, background: "none" }}>
        <PlusIcon size={18} />
        <div style={{ "margin-top": "8px" }}>Upload</div>
      </button>
    </Upload>
  );
}`,
      render: () => (
        <Upload
          defaultFileList={fileTypeInitialFiles}
          listType="picture-card"
          iconRender={renderFileTypeIcon}
        >
          <button type="button" style={{ border: 0, background: "none", cursor: "pointer" }}>
            <PlusIcon size={18} />
            <div style={{ "margin-top": "8px" }}>Upload</div>
          </button>
        </Upload>
      ),
    },
    {
      id: "component-token",
      title: { zh: "组件 Token", en: "Component Token" },
      description: {
        zh: "通过 CSS 变量定制上传列表操作按钮与进度条颜色 Token。",
        en: "Customize Upload action button and progress bar tokens via CSS custom properties.",
      },
      code: `import { Button, Upload, type UploadFile } from "@s-design/sui";
import { UploadIcon } from "@icons";

const defaultFileList: UploadFile[] = [
  { uid: "1", name: "xxx.png", status: "uploading", url: "https://example.com/xxx.png", percent: 33 },
  { uid: "2", name: "yyy.png", status: "done", url: "https://example.com/yyy.png" },
  { uid: "3", name: "zzz.png", status: "error", response: "Server Error 500", url: "https://example.com/zzz.png" },
];

export default function App() {
  return (
    <div style={{ "--s-color-text-secondary": "#d48806", "--s-primary": "#722ed1" }}>
      <Upload
        defaultFileList={defaultFileList}
        onChange={({ file, fileList }) => {
          if (file.status !== "uploading") console.log(file, fileList);
        }}
      >
        <Button icon={<UploadIcon size={14} />}>Upload</Button>
      </Upload>
    </div>
  );
}`,
      render: () => (
        <div style={{ "--s-color-text-secondary": "#d48806", "--s-primary": "#722ed1" }}>
          <Upload defaultFileList={tokenDemoFiles}>
            <Button icon={<UploadIcon size={14} />}>Upload</Button>
          </Upload>
        </div>
      ),
    },
  ],
  props: [
    {
      name: "accept",
      description: {
        zh: "接受上传的文件类型或 AcceptConfig",
        en: "Accepted file types or AcceptConfig",
      },
      type: "string | UploadAcceptConfig",
      default: "-",
    },
    {
      name: "action",
      description: { zh: "上传地址或异步函数", en: "Upload URL or async function" },
      type: "string | ((file) => Promise<string>)",
      default: "-",
    },
    {
      name: "beforeUpload",
      description: { zh: "上传前钩子", en: "Hook before uploading" },
      type: "(file, fileList) => boolean | File | Blob | Promise | LIST_IGNORE",
      default: "-",
    },
    {
      name: "classes",
      description: { zh: "语义化类名（支持对象/函数）", en: "Semantic class names" },
      type: "Resolvable<UploadSemanticClasses>",
      default: "-",
    },
    {
      name: "customRequest",
      description: { zh: "自定义上传实现", en: "Custom upload handler" },
      type: "(option: UploadRequestOption) => void",
      default: "-",
    },
    {
      name: "data",
      description: { zh: "额外参数或函数", en: "Extra upload data" },
      type: "Record<string, string> | ((file) => ...)",
      default: "-",
    },
    {
      name: "directory",
      description: { zh: "文件夹上传", en: "Allow directory selection" },
      type: "boolean",
      default: "false",
    },
    {
      name: "disabled",
      description: { zh: "是否禁用", en: "Disabled" },
      type: "boolean",
      default: "false",
    },
    {
      name: "fileList",
      description: { zh: "受控文件列表", en: "Controlled file list" },
      type: "UploadFile[]",
      default: "-",
    },
    {
      name: "iconRender",
      description: { zh: "自定义文件图标", en: "Custom file icon renderer" },
      type: "(file, listType) => JSX.Element",
      default: "-",
    },
    {
      name: "isImageUrl",
      description: { zh: "判断是否为图片缩略图", en: "Check whether file uses <img> thumbnail" },
      type: "(file) => boolean",
      default: "-",
    },
    {
      name: "itemRender",
      description: { zh: "自定义上传列表项", en: "Custom list item renderer" },
      type: "(originNode, file, fileList, actions) => JSX.Element",
      default: "-",
    },
    {
      name: "listType",
      description: { zh: "列表样式", en: "Upload list style" },
      type: '"text" | "picture" | "picture-card" | "picture-circle"',
      default: '"text"',
    },
    {
      name: "maxCount",
      description: { zh: "最大上传数量", en: "Maximum file count" },
      type: "number",
      default: "-",
    },
    {
      name: "multiple",
      description: { zh: "是否多选", en: "Multiple selection" },
      type: "boolean",
      default: "false",
    },
    {
      name: "openFileDialogOnClick",
      description: { zh: "点击打开文件对话框", en: "Open file dialog on click" },
      type: "boolean",
      default: "true",
    },
    {
      name: "pastable",
      description: { zh: "支持粘贴上传", en: "Enable paste to upload" },
      type: "boolean",
      default: "false",
    },
    {
      name: "previewFile",
      description: { zh: "自定义预览逻辑", en: "Custom preview generator" },
      type: "(file) => Promise<string>",
      default: "-",
    },
    {
      name: "progress",
      description: { zh: "进度条样式配置", en: "Progress bar customization" },
      type: "UploadProgressProps",
      default: "-",
    },
    {
      name: "showUploadList",
      description: { zh: "展示上传列表或配置", en: "Show list or customize icons/extra" },
      type: "boolean | ShowUploadListInterface",
      default: "true",
    },
    {
      name: "styles",
      description: { zh: "语义化样式（支持对象/函数）", en: "Semantic styles" },
      type: "Resolvable<UploadSemanticStyles>",
      default: "-",
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "根容器", en: "Root container" } },
    { slot: "trigger", description: { zh: "触发器容器", en: "Trigger / Dragger container" } },
    { slot: "list", description: { zh: "文件列表容器", en: "Upload list container" } },
    { slot: "item", description: { zh: "单个文件项", en: "Individual file item" } },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: { zh: "拖拽高亮与进度条色", en: "Drag hover border and progress bar color" },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-error",
      description: { zh: "错误态边框色", en: "Error state border color" },
      type: "color",
      default: "#ff4d4f",
    },
    {
      name: "--s-color-fill-alter",
      description: { zh: "Dragger 与卡片上传背景色", en: "Dragger and card trigger background" },
      type: "color",
      default: "#fafafa",
    },
  ],
  faq: [
    {
      question: {
        zh: "如何在上传前阻止非法文件并隐藏它？",
        en: "How do I ignore invalid files silently?",
      },
      answer: {
        zh: "在 beforeUpload 中返回 Upload.LIST_IGNORE。",
        en: "Return Upload.LIST_IGNORE from beforeUpload.",
      },
    },
  ],
};
