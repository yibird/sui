import { createSignal, Show } from "solid-js";
import {
  Button,
  message,
  Space,
  Typography,
  Upload,
  type UploadFile,
  type UploadRequestOption,
} from "@sui";
import { LoaderIcon, PlusIcon, UploadIcon } from "_utils/icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const makeSvgThumb = (bg: string, label: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><rect width="160" height="160" fill="${bg}"/><text x="80" y="88" font-family="sans-serif" font-size="22" font-weight="600" fill="#ffffff" text-anchor="middle">${label}</text></svg>`
  )}`;

const demoPhotoA = makeSvgThumb("#1677ff", "Cover 1");
const demoPhotoB = makeSvgThumb("#52c41a", "Cover 2");
const demoPhotoC = makeSvgThumb("#722ed1", "Avatar");

const simulatedUpload = (opt: UploadRequestOption) => {
  let percent = 0;
  const timer = window.setInterval(() => {
    percent = Math.min(100, percent + 25);
    opt.onProgress({ percent });
    if (percent >= 100) {
      window.clearInterval(timer);
      opt.onSuccess({ filename: opt.file.name, ok: true });
    }
  }, 180);
};

export const uploadDoc: ComponentDoc = {
  name: "Upload",
  slug: "upload",
  category: "data-entry",
  subComponents: ["Upload.Dragger"],
  title: { zh: "上传", en: "Upload" },
  description: {
    zh: "文件选择与拖拽上传控件，支持文本列表、缩略图列表、照片墙、圆形头像、上传进度条、自定义请求及 Upload.LIST_IGNORE 校验拦截。",
    en: "File selector and drag-and-drop uploader supporting text/picture/picture-card/picture-circle lists, progress bars, customRequest, and Upload.LIST_IGNORE validation.",
  },
  whenToUse: {
    zh: [
      "需要通过点击按钮或拖拽区域上传单个或多个文件并展示上传进度时。",
      "需要管理图片画廊（picture-card）或头像上传（picture-circle）并支持点击预览放大时。",
      "需要在上传前校验文件类型或体积（beforeUpload）或对接自定义 SDK（customRequest）时。",
    ],
    en: [
      "When users need to upload one or more files via button click or drag-and-drop with progress feedback.",
      "When managing image galleries (picture-card) or avatars (picture-circle) with built-in lightbox preview.",
      "When validating files before upload (beforeUpload) or integrating custom transport SDKs (customRequest).",
    ],
  },
  demos: [
    {
      id: "basic",
      title: { zh: "点击上传", en: "Click to Upload" },
      description: {
        zh: "最经典的点击按钮上传用法，通过 customRequest 模拟本地上传进度并提示结果。",
        en: "Classic click-to-upload trigger using customRequest to simulate progress locally without a backend endpoint.",
      },
      code: `import { Button, message, Upload, type UploadRequestOption } from "sui";
import { UploadIcon } from "_utils/icons";

const mockRequest = (option: UploadRequestOption) => {
  let percent = 0;
  const timer = window.setInterval(() => {
    percent = Math.min(100, percent + 25);
    option.onProgress({ percent });
    if (percent >= 100) {
      window.clearInterval(timer);
      option.onSuccess({ ok: true });
    }
  }, 180);
};

export default function App() {
  return (
    <Upload
      customRequest={mockRequest}
      onChange={({ file }) => {
        if (file.status === "done") message.success(\`\${file.name} uploaded\`);
        if (file.status === "error") message.error(\`\${file.name} failed\`);
      }}
    >
      <Button icon={<UploadIcon size={14} />}>Click to Upload</Button>
    </Upload>
  );
}`,
      render: () => (
        <Upload
          customRequest={simulatedUpload}
          onChange={({ file }) => {
            if (file.status === "done") {
              message.success(t(`${file.name} 上传成功`, `${file.name} uploaded`));
            }
            if (file.status === "error") {
              message.error(t(`${file.name} 上传失败`, `${file.name} failed`));
            }
          }}
        >
          <Button icon={<UploadIcon size={14} />}>{t("点击上传", "Click to Upload")}</Button>
        </Upload>
      ),
    },
    {
      id: "avatar",
      title: { zh: "用户头像", en: "Avatar (picture-circle)" },
      description: {
        zh: '结合 listType="picture-circle" 与 maxCount={1} 实现圆形头像上传，上传前校验格式与大小。',
        en: 'Combine listType="picture-circle" and maxCount={1} for circular avatar uploads with client-side validation.',
      },
      code: `import { createSignal, Show } from "solid-js";
import { message, Upload, type UploadFile, type UploadRequestOption } from "sui";
import { LoaderIcon, PlusIcon } from "_utils/icons";

const mockRequest = (option: UploadRequestOption) => {
  option.onProgress({ percent: 50 });
  window.setTimeout(() => option.onSuccess({ ok: true }), 500);
};

export default function App() {
  const [loading, setLoading] = createSignal(false);
  const [files, setFiles] = createSignal<UploadFile[]>([]);

  return (
    <Upload
      listType="picture-circle"
      accept="image/*"
      maxCount={1}
      fileList={files()}
      customRequest={mockRequest}
      beforeUpload={(file) => {
        const validSize = file.size / 1024 / 1024 < 2;
        if (!validSize) {
          message.error("Image must be smaller than 2MB");
          return Upload.LIST_IGNORE;
        }
        return true;
      }}
      onChange={({ file, fileList }) => {
        setFiles(fileList);
        setLoading(file.status === "uploading");
      }}
    >
      <div style={{ display: "flex", "flex-direction": "column", "align-items": "center", gap: "4px" }}>
        <Show when={loading()} fallback={<PlusIcon size={16} />}>
          <LoaderIcon size={16} />
        </Show>
        <span style={{ "font-size": "12px" }}>Upload</span>
      </div>
    </Upload>
  );
}`,
      render: () => {
        const [loading, setLoading] = createSignal(false);
        const [files, setFiles] = createSignal<UploadFile[]>([
          { uid: "avatar-init", name: "avatar.svg", status: "done", url: demoPhotoC },
        ]);
        return (
          <Upload
            listType="picture-circle"
            accept="image/*"
            maxCount={1}
            fileList={files()}
            customRequest={simulatedUpload}
            beforeUpload={(file) => {
              const validSize = file.size / 1024 / 1024 < 2;
              if (!validSize) {
                message.error(t("图片必须小于 2MB", "Image must be smaller than 2MB"));
                return Upload.LIST_IGNORE;
              }
              return true;
            }}
            onChange={({ file, fileList }) => {
              setFiles(fileList);
              setLoading(file.status === "uploading");
            }}
          >
            <div
              style={{
                display: "flex",
                "flex-direction": "column",
                "align-items": "center",
                gap: "4px",
              }}
            >
              <Show when={loading()} fallback={<PlusIcon size={16} />}>
                <LoaderIcon size={16} />
              </Show>
              <span style={{ "font-size": "12px" }}>{t("上传头像", "Upload")}</span>
            </div>
          </Upload>
        );
      },
    },
    {
      id: "controlled-file-list",
      title: { zh: "受控文件列表与状态", en: "Controlled fileList & Statuses" },
      description: {
        zh: "通过 fileList 和 onChange 完全控制列表内容，演示 done、uploading 与 error 三种文件状态。",
        en: "Manage the list externally with fileList and onChange, illustrating done, uploading, and error item statuses.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, message, Upload, type UploadFile, type UploadRequestOption } from "sui";
import { UploadIcon } from "_utils/icons";

const mockRequest = (option: UploadRequestOption) => {
  option.onProgress({ percent: 60 });
  window.setTimeout(() => option.onSuccess({ ok: true }), 400);
};

export default function App() {
  const [fileList, setFileList] = createSignal<UploadFile[]>([
    { uid: "1", name: "architecture.pdf", status: "done" },
    { uid: "2", name: "bundle.zip", status: "uploading", percent: 56 },
    { uid: "3", name: "broken-export.csv", status: "error" },
  ]);

  return (
    <Upload
      fileList={fileList()}
      customRequest={mockRequest}
      onDownload={(file) => message.info(\`Download: \${file.name}\`)}
      onChange={({ fileList: next }) => setFileList(next)}
    >
      <Button icon={<UploadIcon size={14} />}>Add File</Button>
    </Upload>
  );
}`,
      render: () => {
        const [fileList, setFileList] = createSignal<UploadFile[]>([
          { uid: "ctrl-1", name: "architecture.pdf", status: "done" },
          { uid: "ctrl-2", name: "bundle.zip", status: "uploading", percent: 56 },
          { uid: "ctrl-3", name: "broken-export.csv", status: "error" },
        ]);
        return (
          <Upload
            fileList={fileList()}
            customRequest={simulatedUpload}
            onDownload={(file) =>
              message.info(t(`下载文件：${file.name}`, `Download: ${file.name}`))
            }
            onChange={({ fileList: next }) => setFileList(next)}
          >
            <Button icon={<UploadIcon size={14} />}>{t("添加文件", "Add File")}</Button>
          </Upload>
        );
      },
    },
    {
      id: "picture-card",
      title: { zh: "照片墙（带预览）", en: "Photo Wall (picture-card)" },
      description: {
        zh: '设置 listType="picture-card" 以卡片网格展示缩略图，点击预览图标或图片可自动打开内置 Image 灯箱预览。',
        en: 'Use listType="picture-card" to render a thumbnail grid. Clicking the image or eye icon opens the built-in Image preview lightbox.',
      },
      code: `import { createSignal } from "solid-js";
import { Upload, type UploadFile, type UploadRequestOption } from "sui";
import { PlusIcon } from "_utils/icons";

const mockRequest = (option: UploadRequestOption) => {
  option.onProgress({ percent: 100 });
  option.onSuccess({ ok: true });
};

const svgThumb = (bg: string, label: string) =>
  \`data:image/svg+xml;charset=utf-8,\${encodeURIComponent(
    \`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="160" height="160" fill="\${bg}"/><text x="80" y="88" font-family="sans-serif" font-size="22" fill="#fff" text-anchor="middle">\${label}</text></svg>\`
  )}\`;

export default function App() {
  const [files, setFiles] = createSignal<UploadFile[]>([
    { uid: "p1", name: "cover-1.svg", status: "done", url: svgThumb("#1677ff", "Cover 1") },
    { uid: "p2", name: "cover-2.svg", status: "done", url: svgThumb("#52c41a", "Cover 2") },
  ]);

  return (
    <Upload
      listType="picture-card"
      maxCount={4}
      fileList={files()}
      customRequest={mockRequest}
      onChange={({ fileList }) => setFiles(fileList)}
    >
      <div style={{ display: "flex", "flex-direction": "column", "align-items": "center", gap: "4px" }}>
        <PlusIcon size={16} />
        <span style={{ "font-size": "12px" }}>Upload</span>
      </div>
    </Upload>
  );
}`,
      render: () => {
        const [files, setFiles] = createSignal<UploadFile[]>([
          { uid: "wall-1", name: "cover-1.svg", status: "done", url: demoPhotoA },
          { uid: "wall-2", name: "cover-2.svg", status: "done", url: demoPhotoB },
        ]);
        return (
          <Upload
            listType="picture-card"
            maxCount={4}
            fileList={files()}
            customRequest={simulatedUpload}
            onChange={({ fileList }) => setFiles(fileList)}
          >
            <div
              style={{
                display: "flex",
                "flex-direction": "column",
                "align-items": "center",
                gap: "4px",
              }}
            >
              <PlusIcon size={16} />
              <span style={{ "font-size": "12px" }}>{t("上传", "Upload")}</span>
            </div>
          </Upload>
        );
      },
    },
    {
      id: "picture-list",
      title: { zh: "图片列表样式", en: "Picture List" },
      description: {
        zh: '设置 listType="picture" 在文件列表行内显示缩略图与边框卡片样式。',
        en: 'Use listType="picture" to render bordered list rows with inline thumbnail previews.',
      },
      code: `import { Button, Upload, type UploadFile, type UploadRequestOption } from "sui";
import { UploadIcon } from "_utils/icons";

const mockRequest = (option: UploadRequestOption) => {
  option.onProgress({ percent: 100 });
  option.onSuccess({ ok: true });
};

const svgThumb = (bg: string, label: string) =>
  \`data:image/svg+xml;charset=utf-8,\${encodeURIComponent(
    \`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="160" height="160" fill="\${bg}"/><text x="80" y="88" font-family="sans-serif" font-size="22" fill="#fff" text-anchor="middle">\${label}</text></svg>\`
  )}\`;

const initialFiles: UploadFile[] = [
  { uid: "pic-1", name: "banner.svg", status: "done", url: svgThumb("#1677ff", "Cover 1") },
  { uid: "pic-2", name: "poster.svg", status: "done", url: svgThumb("#52c41a", "Cover 2") },
];

export default function App() {
  return (
    <Upload
      listType="picture"
      defaultFileList={initialFiles}
      customRequest={mockRequest}
    >
      <Button icon={<UploadIcon size={14} />}>Upload Picture</Button>
    </Upload>
  );
}`,
      render: () => (
        <Upload
          listType="picture"
          defaultFileList={[
            { uid: "pic-1", name: "banner.svg", status: "done", url: demoPhotoA },
            { uid: "pic-2", name: "poster.svg", status: "done", url: demoPhotoB },
          ]}
          customRequest={simulatedUpload}
        >
          <Button icon={<UploadIcon size={14} />}>{t("上传图片", "Upload Picture")}</Button>
        </Upload>
      ),
    },
    {
      id: "dragger",
      title: { zh: "拖拽上传", en: "Drag and Drop (Upload.Dragger)" },
      description: {
        zh: "把文件拖入 Upload.Dragger 区域或点击区域即可批量上传。",
        en: "Drag files into the Upload.Dragger dropzone or click to browse and upload.",
      },
      code: `import { message, Upload, type UploadRequestOption } from "sui";
import { UploadIcon } from "_utils/icons";

const mockRequest = (option: UploadRequestOption) => {
  let percent = 0;
  const timer = window.setInterval(() => {
    percent = Math.min(100, percent + 25);
    option.onProgress({ percent });
    if (percent >= 100) {
      window.clearInterval(timer);
      option.onSuccess({ ok: true });
    }
  }, 150);
};

export default function App() {
  return (
    <Upload.Dragger
      multiple
      customRequest={mockRequest}
      onChange={({ file }) => {
        if (file.status === "done") message.success(\`\${file.name} uploaded\`);
      }}
    >
      <div style={{ display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px" }}>
        <UploadIcon size={28} />
        <div style={{ "font-size": "15px", "font-weight": 500 }}>
          Click or drag file to this area to upload
        </div>
        <div style={{ "font-size": "12px", color: "var(--s-color-text-tertiary)" }}>
          Support for single or bulk upload
        </div>
      </div>
    </Upload.Dragger>
  );
}`,
      render: () => (
        <Upload.Dragger
          multiple
          customRequest={simulatedUpload}
          onChange={({ file }) => {
            if (file.status === "done") {
              message.success(t(`${file.name} 上传成功`, `${file.name} uploaded`));
            }
          }}
        >
          <div
            style={{
              display: "flex",
              "flex-direction": "column",
              "align-items": "center",
              gap: "8px",
            }}
          >
            <UploadIcon size={28} />
            <div style={{ "font-size": "15px", "font-weight": 500 }}>
              {t("点击或将文件拖拽到此区域上传", "Click or drag file to this area to upload")}
            </div>
            <div style={{ "font-size": "12px", color: "var(--s-color-text-tertiary)" }}>
              {t("支持单个或批量上传", "Support for single or bulk upload")}
            </div>
          </div>
        </Upload.Dragger>
      ),
    },
    {
      id: "max-count-multiple",
      title: { zh: "限制数量与多选", en: "maxCount & multiple" },
      description: {
        zh: "maxCount={1} 时新文件会自动替换旧文件；maxCount={3} 配合 multiple 可限制最多保留 3 个文件。",
        en: "maxCount={1} replaces the previous file automatically; maxCount={3} with multiple caps the list at three files.",
      },
      code: `import { Button, Space, Upload, type UploadRequestOption } from "sui";
import { UploadIcon } from "_utils/icons";

const mockRequest = (option: UploadRequestOption) => {
  option.onProgress({ percent: 100 });
  option.onSuccess({ ok: true });
};

export default function App() {
  return (
    <Space direction="vertical" size="middle">
      <Upload maxCount={1} customRequest={mockRequest}>
        <Button icon={<UploadIcon size={14} />}>Upload (Max: 1, replaces)</Button>
      </Upload>
      <Upload maxCount={3} multiple customRequest={mockRequest}>
        <Button icon={<UploadIcon size={14} />}>Upload (Max: 3, multiple)</Button>
      </Upload>
    </Space>
  );
}`,
      render: () => (
        <Space direction="vertical" size="middle">
          <Upload maxCount={1} customRequest={simulatedUpload}>
            <Button icon={<UploadIcon size={14} />}>
              {t("最多 1 个（新文件覆盖）", "Upload (Max: 1, replaces)")}
            </Button>
          </Upload>
          <Upload maxCount={3} multiple customRequest={simulatedUpload}>
            <Button icon={<UploadIcon size={14} />}>
              {t("最多 3 个（多选）", "Upload (Max: 3, multiple)")}
            </Button>
          </Upload>
        </Space>
      ),
    },
    {
      id: "before-upload-ignore",
      title: { zh: "上传前校验与 LIST_IGNORE", en: "beforeUpload & Upload.LIST_IGNORE" },
      description: {
        zh: "在 beforeUpload 中返回 Upload.LIST_IGNORE 可阻止不符合要求的文件进入列表；返回 false 则保留在列表中但不发起上传。",
        en: "Return Upload.LIST_IGNORE from beforeUpload to drop invalid files from the list, or return false to queue them without uploading.",
      },
      code: `import { Button, message, Upload } from "sui";
import { UploadIcon } from "_utils/icons";

export default function App() {
  return (
    <Upload
      accept=".png,.jpg,.jpeg"
      beforeUpload={(file) => {
        const isImage = file.type === "image/png" || file.type === "image/jpeg";
        if (!isImage) {
          message.error(\`\${file.name} is not a PNG/JPG file\`);
          return Upload.LIST_IGNORE;
        }
        message.info(\`\${file.name} queued manually (beforeUpload returned false)\`);
        return false;
      }}
    >
      <Button icon={<UploadIcon size={14} />}>Upload PNG/JPG Only</Button>
    </Upload>
  );
}`,
      render: () => (
        <Upload
          accept=".png,.jpg,.jpeg"
          beforeUpload={(file) => {
            const isImage = file.type === "image/png" || file.type === "image/jpeg";
            if (!isImage) {
              message.error(
                t(`${file.name} 不是 PNG/JPG 图片，已忽略`, `${file.name} is not a PNG/JPG file`)
              );
              return Upload.LIST_IGNORE;
            }
            message.info(
              t(
                `${file.name} 已加入列表（未自动上传）`,
                `${file.name} queued manually (beforeUpload returned false)`
              )
            );
            return false;
          }}
        >
          <Button icon={<UploadIcon size={14} />}>
            {t("仅允许 PNG/JPG", "Upload PNG/JPG Only")}
          </Button>
        </Upload>
      ),
    },
    {
      id: "custom-request-disabled",
      title: { zh: "自定义请求进度与禁用态", en: "Custom Request Progress & Disabled" },
      description: {
        zh: "使用 customRequest 对接对象存储 SDK 并通过 onProgress 驱动顶部进度条；设置 disabled 禁用上传。",
        en: "Drive the inline progress bar via customRequest's onProgress callback, and disable triggers with disabled.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Space, Typography, Upload, type UploadRequestOption } from "sui";
import { UploadIcon } from "_utils/icons";

export default function App() {
  const [statusText, setStatusText] = createSignal("Idle");

  const customRequest = (option: UploadRequestOption) => {
    let pct = 0;
    setStatusText(\`Uploading \${option.file.name}...\`);
    const timer = window.setInterval(() => {
      pct = Math.min(100, pct + 20);
      option.onProgress({ percent: pct });
      setStatusText(\`\${option.file.name}: \${pct}%\`);
      if (pct >= 100) {
        window.clearInterval(timer);
        option.onSuccess({ url: "https://example.invalid/uploaded" });
        setStatusText(\`Completed: \${option.file.name}\`);
      }
    }, 220);
  };

  return (
    <Space direction="vertical" size="small">
      <Space wrap>
        <Upload customRequest={customRequest}>
          <Button type="primary" icon={<UploadIcon size={14} />}>
            Custom Upload
          </Button>
        </Upload>
        <Upload disabled>
          <Button disabled icon={<UploadIcon size={14} />}>
            Disabled Upload
          </Button>
        </Upload>
      </Space>
      <Typography.Text type="secondary">Status: {statusText()}</Typography.Text>
    </Space>
  );
}`,
      render: () => {
        const [statusText, setStatusText] = createSignal("");
        const customRequest = (option: UploadRequestOption) => {
          let pct = 0;
          setStatusText(t(`正在上传 ${option.file.name}`, `Uploading ${option.file.name}`));
          const timer = window.setInterval(() => {
            pct = Math.min(100, pct + 20);
            option.onProgress({ percent: pct });
            setStatusText(`${option.file.name}: ${pct}%`);
            if (pct >= 100) {
              window.clearInterval(timer);
              option.onSuccess({ ok: true });
              setStatusText(t(`已完成：${option.file.name}`, `Completed: ${option.file.name}`));
            }
          }, 220);
        };
        return (
          <Space direction="vertical" size="small">
            <Space wrap>
              <Upload customRequest={customRequest}>
                <Button type="primary" icon={<UploadIcon size={14} />}>
                  {t("自定义上传进度", "Custom Upload")}
                </Button>
              </Upload>
              <Upload disabled>
                <Button disabled icon={<UploadIcon size={14} />}>
                  {t("禁用上传", "Disabled Upload")}
                </Button>
              </Upload>
            </Space>
            <Typography.Text type="secondary">
              {t("状态：", "Status: ")}
              {statusText() || t("空闲", "Idle")}
            </Typography.Text>
          </Space>
        );
      },
    },
  ],
  props: [
    {
      name: "action",
      description: {
        zh: "上传地址（省略且无 customRequest 时直接模拟成功）",
        en: "Upload endpoint URL",
      },
      type: "string",
    },
    {
      name: "method",
      description: { zh: "上传请求的 HTTP method", en: "HTTP method for default XHR request" },
      type: "string",
      default: '"POST"',
    },
    {
      name: "headers",
      description: { zh: "设置上传的请求头部", en: "Custom request headers" },
      type: "Record<string, string>",
    },
    {
      name: "data",
      description: { zh: "上传所需额外表单字段", en: "Extra FormData fields" },
      type: "Record<string, string>",
    },
    {
      name: "name",
      description: { zh: "发到后台的文件参数名", en: "FormData field name for the file" },
      type: "string",
      default: '"file"',
    },
    {
      name: "withCredentials",
      description: { zh: "上传请求时是否携带 cookie", en: "Send credentials/cookies with XHR" },
      type: "boolean",
      default: "false",
    },
    {
      name: "accept",
      description: { zh: "接受上传的文件类型", en: "Accepted file types for native input" },
      type: "string",
    },
    {
      name: "multiple",
      description: { zh: "是否支持多选文件", en: "Allow selecting multiple files" },
      type: "boolean",
      default: "false",
    },
    {
      name: "disabled",
      description: { zh: "是否禁用", en: "Disable file selection, drag, and removal" },
      type: "boolean",
      default: "false",
    },
    {
      name: "maxCount",
      description: {
        zh: "限制上传数量；设为 1 时新文件将替换当前文件",
        en: "Max number of files; maxCount={1} replaces the previous file",
      },
      type: "number",
    },
    {
      name: "listType",
      description: { zh: "上传列表的内建样式", en: "Built-in upload list layout style" },
      type: '"text" | "picture" | "picture-card" | "picture-circle"',
      default: '"text"',
    },
    {
      name: "fileList",
      description: { zh: "已经上传的文件列表（受控）", en: "Controlled list of uploaded files" },
      type: "UploadFile[]",
    },
    {
      name: "defaultFileList",
      description: { zh: "默认已经上传的文件列表", en: "Initial list of uploaded files" },
      type: "UploadFile[]",
      default: "[]",
    },
    {
      name: "showUploadList",
      description: { zh: "是否展示文件列表", en: "Show the rendered file list" },
      type: "boolean",
      default: "true",
    },
    {
      name: "beforeUpload",
      description: {
        zh: "上传文件之前的钩子；返回 false 停止自动上传但保留在列表中，返回 Upload.LIST_IGNORE 忽略文件",
        en: "Hook before uploading; return false to skip upload (keep in list) or Upload.LIST_IGNORE to ignore",
      },
      type: "(file: File, fileList: File[]) => boolean | string | File | Blob | Promise<boolean | string | File | Blob | void>",
    },
    {
      name: "customRequest",
      description: { zh: "覆盖默认的上传实现", en: "Override default XHR upload logic" },
      type: "(option: UploadRequestOption) => void",
    },
    {
      name: "onChange",
      description: { zh: "上传文件改变时的回调", en: "Callback invoked on upload state changes" },
      type: "(info: { file: UploadFile; fileList: UploadFile[] }) => void",
    },
    {
      name: "onPreview",
      description: {
        zh: "点击文件链接或预览图标时的回调（默认打开内置 Image 预览）",
        en: "Callback when previewing a file (defaults to built-in Image preview)",
      },
      type: "(file: UploadFile) => void",
    },
    {
      name: "onRemove",
      description: {
        zh: "点击移除文件时的回调，返回 false 时停止移除",
        en: "Callback when removing a file; return false to prevent removal",
      },
      type: "(file: UploadFile) => boolean | void | Promise<boolean | void>",
    },
    {
      name: "onDownload",
      description: {
        zh: "点击下载文件时的回调（提供此属性后显示下载按钮）",
        en: "Callback when clicking download (shows the download icon button)",
      },
      type: "(file: UploadFile) => void",
    },
    {
      name: "onDrop",
      description: {
        zh: "当文件被拖入 Upload.Dragger 区域时触发",
        en: "Fired when files are dropped onto Upload.Dragger",
      },
      type: "(e: DragEvent) => void",
    },
    {
      name: "prefixCls",
      description: { zh: "自定义类名前缀", en: "Custom class name prefix" },
      type: "string",
    },
    {
      name: "id",
      description: { zh: "隐藏 file input 的 id", en: "HTML id passed to the file input" },
      type: "string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name overrides" },
      type: "Partial<Record<UploadSlots, string>>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style overrides" },
      type: "Partial<Record<UploadSlots, JSX.CSSProperties>>",
    },
  ],
  extraTables: [
    {
      id: "upload-dragger",
      title: { zh: "Upload.Dragger", en: "Upload.Dragger" },
      description: {
        zh: "Upload.Dragger 复用全部 UploadProps，并将触发区域渲染为支持拖放高亮的虚线矩形框（同时导出具名组件 UploadDragger）。",
        en: "Upload.Dragger accepts all UploadProps and renders a dashed dropzone wrapper with drag-hover highlighting (also exported as UploadDragger).",
      },
      props: [
        {
          name: "multiple",
          description: {
            zh: "控制拖拽放下多个文件时是否全部处理",
            en: "When false, only the first dropped file is processed",
          },
          type: "boolean",
          default: "false",
        },
        {
          name: "onDrop",
          description: {
            zh: "拖放文件触发时的原始 DragEvent 回调",
            en: "Native DragEvent handler when files are dropped",
          },
          type: "(e: DragEvent) => void",
        },
      ],
    },
    {
      id: "upload-file",
      title: { zh: "UploadFile", en: "UploadFile" },
      description: {
        zh: "fileList 中的文件对象结构定义。",
        en: "File descriptor stored inside fileList.",
      },
      props: [
        { name: "uid", description: { zh: "唯一标识符", en: "Unique file ID" }, type: "string" },
        { name: "name", description: { zh: "文件名", en: "File display name" }, type: "string" },
        {
          name: "size",
          description: { zh: "文件大小（字节）", en: "File size in bytes" },
          type: "number",
        },
        { name: "type", description: { zh: "MIME 类型", en: "MIME type" }, type: "string" },
        {
          name: "status",
          description: { zh: "当前上传状态", en: "Upload lifecycle status" },
          type: '"error" | "done" | "uploading" | "removed"',
        },
        {
          name: "percent",
          description: { zh: "上传进度百分比（0–100）", en: "Upload progress (0–100)" },
          type: "number",
        },
        {
          name: "url",
          description: { zh: "远端访问或预览地址", en: "Remote file or preview URL" },
          type: "string",
        },
        {
          name: "thumbUrl",
          description: {
            zh: "本地缩略图 ObjectURL 或 DataURL",
            en: "Local thumbnail ObjectURL or DataURL",
          },
          type: "string",
        },
        {
          name: "originFileObj",
          description: { zh: "原始 File 对象", en: "Underlying native File instance" },
          type: "File",
        },
        {
          name: "response",
          description: { zh: "服务端响应数据", en: "Response payload passed to onSuccess" },
          type: "unknown",
        },
        {
          name: "error",
          description: { zh: "失败错误对象", en: "Error passed to onError" },
          type: "unknown",
        },
      ],
    },
    {
      id: "upload-request-option",
      title: { zh: "UploadRequestOption", en: "UploadRequestOption" },
      description: {
        zh: "传入 customRequest 函数的参数对象。",
        en: "Argument object passed into customRequest.",
      },
      props: [
        {
          name: "file",
          description: { zh: "待上传的 File 对象", en: "File object to upload" },
          type: "File",
        },
        {
          name: "action",
          description: { zh: "目标上传地址", en: "Target endpoint URL" },
          type: "string",
        },
        { name: "method", description: { zh: "HTTP 请求方法", en: "HTTP method" }, type: "string" },
        {
          name: "headers",
          description: { zh: "请求头对象", en: "Request headers map" },
          type: "Record<string, string>",
        },
        {
          name: "data",
          description: { zh: "附加表单字段", en: "Additional FormData entries" },
          type: "Record<string, string>",
        },
        {
          name: "name",
          description: { zh: "文件字段名", en: "Multipart file field name" },
          type: "string",
        },
        {
          name: "withCredentials",
          description: { zh: "是否携带 Cookie", en: "Include credentials" },
          type: "boolean",
        },
        {
          name: "onProgress",
          description: { zh: "更新上传进度条", en: "Report upload percentage" },
          type: "(event: { percent: number }) => void",
        },
        {
          name: "onSuccess",
          description: {
            zh: "标记上传完成并附带响应",
            en: "Mark upload as done with response payload",
          },
          type: "(response: unknown) => void",
        },
        {
          name: "onError",
          description: { zh: "标记上传失败并附带错误", en: "Mark upload as failed with error" },
          type: "(err: unknown) => void",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "上传组件根容器", en: "Root upload wrapper" },
    },
    {
      slot: "trigger",
      description: { zh: "触发点击或拖拽上传的交互区域", en: "Click or drag trigger container" },
    },
    {
      slot: "list",
      description: {
        zh: "已选/已上传文件列表容器",
        en: "File list or picture-card grid container",
      },
    },
    {
      slot: "item",
      description: { zh: "单个文件项或照片墙卡片项", en: "Individual file list row or card item" },
    },
  ],
  designTokens: [
    {
      name: "--s-color-fill-alter",
      description: { zh: "拖拽区与照片墙按钮底色", en: "Dragger and card trigger background" },
      type: "color",
      default: "rgba(0,0,0,0.02) / rgba(255,255,255,0.04)",
    },
    {
      name: "--s-color-border",
      description: { zh: "虚线框与卡片边框色", en: "Dropzone dashed and card border color" },
      type: "color",
      default: "#d9d9d9 / #424242",
    },
    {
      name: "--s-primary",
      description: { zh: "进度条与卡片悬停边框色", en: "Progress bar and card hover border color" },
      type: "color",
      default: "#1677ff / #1668dc",
    },
    {
      name: "--s-primary-bg",
      description: { zh: "拖拽悬停高亮背景色", en: "Drag-over highlight background" },
      type: "color",
      default: "#e6f4ff / #111a2c",
    },
    {
      name: "--s-error-fg",
      description: { zh: "上传失败文件文字颜色", en: "Failed file item text color" },
      type: "color",
      default: "#ff4d4f / #dc4446",
    },
    {
      name: "--s-radius-lg",
      description: { zh: "拖拽区与照片卡片圆角", en: "Dragger and card border radius" },
      type: "size",
      default: "8px",
    },
  ],
  faq: [
    {
      question: {
        zh: "beforeUpload 返回 false 和返回 Upload.LIST_IGNORE 有什么区别？",
        en: "What is the difference between returning false and Upload.LIST_IGNORE in beforeUpload?",
      },
      answer: {
        zh: "返回 false 会阻止自动上传请求，但文件仍以 done 状态加入 fileList（适合表单统一提交）；返回 Upload.LIST_IGNORE 则会直接丢弃该文件，不出现在列表中。",
        en: "Returning false skips the upload request while keeping the file in fileList as done (useful for manual form submission). Returning Upload.LIST_IGNORE discards the file entirely.",
      },
    },
    {
      question: {
        zh: "Upload 静态常量包含哪些？",
        en: "Which static properties are attached to Upload?",
      },
      answer: {
        zh: "Upload 挂载了 Upload.Dragger 拖拽组件和 Upload.LIST_IGNORE 忽略标记常量；LIST_IGNORE 也同时作为具名导出从组件入口提供。",
        en: "Upload exposes Upload.Dragger and Upload.LIST_IGNORE (LIST_IGNORE and UploadDragger are also available as named exports).",
      },
    },
  ],
};
