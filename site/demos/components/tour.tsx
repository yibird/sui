import { createSignal } from "solid-js";
import { Button, Divider, Flex, Space, Tag, Tour, message, type TourStepProps } from "@s-design/sui";
import { CloseCircleFilled, EllipsisIcon, SparklesIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const TOUR_COVER_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 140" width="380" height="140">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1677ff"/>
          <stop offset="100%" stop-color="#722ed1"/>
        </linearGradient>
      </defs>
      <rect width="380" height="140" fill="url(#g)"/>
      <circle cx="310" cy="40" r="32" fill="rgba(255,255,255,0.18)"/>
      <rect x="28" y="34" width="120" height="14" rx="7" fill="rgba(255,255,255,0.88)"/>
      <rect x="28" y="60" width="200" height="10" rx="5" fill="rgba(255,255,255,0.58)"/>
      <rect x="28" y="88" width="90" height="24" rx="12" fill="#ffffff"/>
    </svg>`
  );

export const tourDoc: ComponentDoc = {
  name: "Tour",
  slug: "tour",
  category: "display",
  title: { zh: "漫游式引导", en: "Tour" },
  description: {
    zh: "用于分步引导用户了解产品功能的气泡组件，内置 SVG 镂空遮罩、视口自动滚动定位及键盘导航。",
    en: "A step-by-step popup guide with an SVG spotlight mask, automatic scroll-into-view, and keyboard navigation.",
  },
  whenToUse: {
    zh: [
      "当新用户首次进入页面，需要分步骤高亮介绍核心入口时。",
      "重大版本迭代后，需要重点突出新增按钮或交互区域时。",
      '支持模态遮罩与非模态引导（mask={false}），也支持主色强调卡片（type="primary"）。',
    ],
    en: [
      "Onboarding first-time users across key actions in a multi-step sequence.",
      "Highlighting newly released controls or workflows after a product update.",
      "Supports modal spotlight masks, non-modal tooltips (mask={false}), and primary-colored cards.",
    ],
  },
  howToUse: {
    description: {
      zh: "为目标元素保存 DOM 引用，在 steps 数组中通过 target: () => el 返回节点并受控切换 open。",
      en: "Capture DOM refs for target elements, return them via step.target: () => el, and toggle open.",
    },
    code: `import { createSignal } from "solid-js";
import { Button, Tour } from "@s-design/sui";

export function App() {
  const [open, setOpen] = createSignal(false);
  let targetRef: HTMLElement | undefined;

  return (
    <>
      <Button ref={(el) => (targetRef = el)} type="primary" onClick={() => setOpen(true)}>
        Begin Tour
      </Button>
      <Tour
        open={open()}
        onClose={() => setOpen(false)}
        steps={[{ title: "Welcome", description: "Click here to start.", target: () => targetRef }]}
      />
    </>
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "最简单的多步骤高亮引导，支持键盘左右箭头切换与 Esc 关闭。",
        en: "A standard multi-step spotlight tour supporting ArrowLeft/ArrowRight and Esc shortcuts.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Divider, Flex, Space, Tour, message, type TourStepProps } from "@s-design/sui";
import { EllipsisIcon } from "@icons";

export function BasicTourDemo() {
  const [open, setOpen] = createSignal(false);
  let ref1: HTMLElement | undefined;
  let ref2: HTMLElement | undefined;
  let ref3: HTMLElement | undefined;

  const steps: TourStepProps[] = [
    {
      title: "Upload File",
      description: "Put your files here to kick off the workflow.",
      target: () => ref1,
    },
    {
      title: "Save Changes",
      description: "Store your edits safely in the workspace.",
      target: () => ref2,
    },
    {
      title: "Other Actions",
      description: "Click to inspect extra options.",
      target: () => ref3,
    },
  ];

  return (
    <Flex vertical gap="middle" align="start">
      <Button type="primary" onClick={() => setOpen(true)}>
        Begin Tour
      </Button>
      <Divider />
      <Space size="small" wrap>
        <Button ref={(el) => (ref1 = el)}>Upload</Button>
        <Button ref={(el) => (ref2 = el)} type="primary">
          Save
        </Button>
        <Button ref={(el) => (ref3 = el)} icon={<EllipsisIcon size={14} />} />
      </Space>
      <Tour
        open={open()}
        steps={steps}
        onClose={() => setOpen(false)}
        onFinish={() => message.success("Tour completed!")}
      />
    </Flex>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        let ref1: HTMLElement | undefined;
        let ref2: HTMLElement | undefined;
        let ref3: HTMLElement | undefined;

        const steps = (): TourStepProps[] => [
          {
            title: t("上传文件", "Upload File"),
            description: t(
              "将您的文件拖拽或上传至此。",
              "Put your files here to kick off the workflow."
            ),
            target: () => ref1,
          },
          {
            title: t("保存变更", "Save Changes"),
            description: t(
              "点击保存当前工作区中的修改。",
              "Store your edits safely in the workspace."
            ),
            target: () => ref2,
          },
          {
            title: t("更多操作", "Other Actions"),
            description: t("查看导出、分享等附加操作。", "Click to inspect extra options."),
            target: () => ref3,
          },
        ];

        return (
          <Flex vertical gap="middle" align="start">
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("开始引导", "Begin Tour")}
            </Button>
            <Divider />
            <Space size="small" wrap>
              <Button ref={(el) => (ref1 = el)}>{t("上传", "Upload")}</Button>
              <Button ref={(el) => (ref2 = el)} type="primary">
                {t("保存", "Save")}
              </Button>
              <Button ref={(el) => (ref3 = el)} icon={<EllipsisIcon size={14} />} />
            </Space>
            <Tour
              open={open()}
              steps={steps()}
              onClose={() => setOpen(false)}
              onFinish={() => message.success(t("引导已完成！", "Tour completed!"))}
            />
          </Flex>
        );
      },
    },
    {
      id: "non-modal",
      title: { zh: "非模态引导", en: "Non-modal" },
      description: {
        zh: "设置 mask={false} 将 Tour 变为非模态引导，用户在引导期间仍可自由点击页面。",
        en: "Set mask={false} to render a non-modal guide without blocking interaction with the rest of the page.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Divider, Flex, Space, Tour, type TourStepProps } from "@s-design/sui";

export function NonModalTourDemo() {
  const [open, setOpen] = createSignal(false);
  let ref1: HTMLElement | undefined;
  let ref2: HTMLElement | undefined;

  const steps: TourStepProps[] = [
    {
      title: "Draft Mode",
      description: "Continue editing while this non-modal tip stays open.",
      target: () => ref1,
    },
    {
      title: "Publish",
      description: "Ship updates when you are ready.",
      target: () => ref2,
    },
  ];

  return (
    <Flex vertical gap="middle" align="start">
      <Button type="primary" onClick={() => setOpen(true)}>
        Begin Non-modal Tour
      </Button>
      <Divider />
      <Space size="small" wrap>
        <Button ref={(el) => (ref1 = el)}>Edit Draft</Button>
        <Button ref={(el) => (ref2 = el)} type="primary">
          Publish
        </Button>
      </Space>
      <Tour open={open()} mask={false} steps={steps} onClose={() => setOpen(false)} />
    </Flex>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        let ref1: HTMLElement | undefined;
        let ref2: HTMLElement | undefined;

        const steps = (): TourStepProps[] => [
          {
            title: t("编辑草稿", "Draft Mode"),
            description: t(
              "非模态模式下不显示遮罩，仍可正常操作页面其他区域。",
              "Continue editing while this non-modal tip stays open."
            ),
            target: () => ref1,
          },
          {
            title: t("发布", "Publish"),
            description: t("确认无误后点击发布。", "Ship updates when you are ready."),
            target: () => ref2,
          },
        ];

        return (
          <Flex vertical gap="middle" align="start">
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("开启非模态引导", "Begin Non-modal Tour")}
            </Button>
            <Divider />
            <Space size="small" wrap>
              <Button ref={(el) => (ref1 = el)}>{t("编辑草稿", "Edit Draft")}</Button>
              <Button ref={(el) => (ref2 = el)} type="primary">
                {t("发布", "Publish")}
              </Button>
            </Space>
            <Tour open={open()} mask={false} steps={steps()} onClose={() => setOpen(false)} />
          </Flex>
        );
      },
    },
    {
      id: "placement",
      title: { zh: "位置", en: "Placement" },
      description: {
        zh: "支持 13 种定位方式（含 center 居中无目标弹窗），溢出视口时自动翻转。",
        en: "Change placement per step across 13 options including centered modal steps without a target.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Tour, type TourStepProps } from "@s-design/sui";

export function TourPlacementDemo() {
  const [open, setOpen] = createSignal(false);
  let centerRef: HTMLElement | undefined;

  const steps: TourStepProps[] = [
    {
      title: "Center Step",
      description: "Rendered in the center of the viewport when target is null.",
      placement: "center",
      target: null,
    },
    {
      title: "Top Placement",
      description: "Positioned above the target element.",
      placement: "top",
      target: () => centerRef,
    },
    {
      title: "Right Placement",
      description: "Positioned to the right of the target element.",
      placement: "right",
      target: () => centerRef,
    },
    {
      title: "Bottom Placement",
      description: "Positioned below the target element.",
      placement: "bottom",
      target: () => centerRef,
    },
    {
      title: "Left Placement",
      description: "Positioned to the left of the target element.",
      placement: "left",
      target: () => centerRef,
    },
  ];

  return (
    <Flex justify="center" align="center" style={{ padding: "16px 0" }}>
      <Button ref={(el) => (centerRef = el)} type="primary" onClick={() => setOpen(true)}>
        Start Placement Tour
      </Button>
      <Tour open={open()} steps={steps} onClose={() => setOpen(false)} />
    </Flex>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        let centerRef: HTMLElement | undefined;

        const steps = (): TourStepProps[] => [
          {
            title: t("居中展示 (center)", "Center Step"),
            description: t(
              "当 target 为 null 或 placement 为 center 时居中展示。",
              "Rendered in the center of the viewport when target is null."
            ),
            placement: "center",
            target: null,
          },
          {
            title: t("上方 (top)", "Top Placement"),
            description: t("引导卡片位于目标上方。", "Positioned above the target element."),
            placement: "top",
            target: () => centerRef,
          },
          {
            title: t("右侧 (right)", "Right Placement"),
            description: t(
              "引导卡片位于目标右侧。",
              "Positioned to the right of the target element."
            ),
            placement: "right",
            target: () => centerRef,
          },
          {
            title: t("下方 (bottom)", "Bottom Placement"),
            description: t("引导卡片位于目标下方。", "Positioned below the target element."),
            placement: "bottom",
            target: () => centerRef,
          },
          {
            title: t("左侧 (left)", "Left Placement"),
            description: t(
              "引导卡片位于目标左侧。",
              "Positioned to the left of the target element."
            ),
            placement: "left",
            target: () => centerRef,
          },
        ];

        return (
          <Flex justify="center" align="center" style={{ padding: "16px 0" }}>
            <Button ref={(el) => (centerRef = el)} type="primary" onClick={() => setOpen(true)}>
              {t("体验多种定位", "Start Placement Tour")}
            </Button>
            <Tour open={open()} steps={steps()} onClose={() => setOpen(false)} />
          </Flex>
        );
      },
    },
    {
      id: "primary",
      title: { zh: "主色样式", en: "Primary Type" },
      description: {
        zh: '通过 type="primary" 渲染高对比度的主题色引导卡片，也可在单步配置中覆盖。',
        en: 'Use type="primary" for a high-contrast brand-colored panel, globally or per step.',
      },
      code: `import { createSignal } from "solid-js";
import { Button, Divider, Flex, Space, Tour, type TourStepProps } from "@s-design/sui";

export function PrimaryTourDemo() {
  const [open, setOpen] = createSignal(false);
  let ref1: HTMLElement | undefined;
  let ref2: HTMLElement | undefined;

  const steps: TourStepProps[] = [
    {
      title: "Create Workspace",
      description: "Primary theme color draws attention on dense screens.",
      target: () => ref1,
    },
    {
      title: "Invite Teammates",
      description: "Collaborate in real time with shared tokens.",
      target: () => ref2,
    },
  ];

  return (
    <Flex vertical gap="middle" align="start">
      <Button type="primary" onClick={() => setOpen(true)}>
        Begin Primary Tour
      </Button>
      <Divider />
      <Space size="small" wrap>
        <Button ref={(el) => (ref1 = el)}>New Workspace</Button>
        <Button ref={(el) => (ref2 = el)}>Invite</Button>
      </Space>
      <Tour open={open()} type="primary" steps={steps} onClose={() => setOpen(false)} />
    </Flex>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        let ref1: HTMLElement | undefined;
        let ref2: HTMLElement | undefined;

        const steps = (): TourStepProps[] => [
          {
            title: t("创建工作空间", "Create Workspace"),
            description: t(
              "主色样式可在信息密集的页面中突出引导卡片。",
              "Primary theme color draws attention on dense screens."
            ),
            target: () => ref1,
          },
          {
            title: t("邀请成员", "Invite Teammates"),
            description: t("与团队共享设计规范。", "Collaborate in real time with shared tokens."),
            target: () => ref2,
          },
        ];

        return (
          <Flex vertical gap="middle" align="start">
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("开启主色引导", "Begin Primary Tour")}
            </Button>
            <Divider />
            <Space size="small" wrap>
              <Button ref={(el) => (ref1 = el)}>{t("新建空间", "New Workspace")}</Button>
              <Button ref={(el) => (ref2 = el)}>{t("邀请", "Invite")}</Button>
            </Space>
            <Tour open={open()} type="primary" steps={steps()} onClose={() => setOpen(false)} />
          </Flex>
        );
      },
    },
    {
      id: "custom-cover",
      title: { zh: "自定义封面与操作按钮", en: "Custom Cover & Buttons" },
      description: {
        zh: "通过 cover、nextButtonProps、prevButtonProps 与 closeIcon 定制卡片视觉与按钮文案。",
        en: "Customize step cover media, navigation button labels/handlers, and close icons.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Tour, message, type TourStepProps } from "@s-design/sui";
import { CloseCircleFilled } from "@icons";

const COVER_SRC =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 140"><rect width="380" height="140" fill="#1677ff"/><circle cx="310" cy="40" r="32" fill="rgba(255,255,255,0.2)"/><rect x="28" y="34" width="120" height="14" rx="7" fill="#fff"/></svg>'
  );

export function CustomCoverTourDemo() {
  const [open, setOpen] = createSignal(false);
  let targetRef: HTMLElement | undefined;

  const steps: TourStepProps[] = [
    {
      title: "New Theme Engine",
      description: "Switch light, dark, and compact modes seamlessly.",
      cover: <img src={COVER_SRC} alt="Theme Engine Banner" />,
      target: () => targetRef,
      nextButtonProps: { children: "Next Feature" },
    },
    {
      title: "All Set!",
      description: "You are ready to explore the workspace.",
      target: () => targetRef,
      prevButtonProps: { children: "Go Back" },
      nextButtonProps: {
        children: "Got it",
        onClick: () => message.success("Custom action triggered!"),
      },
    },
  ];

  return (
    <Flex vertical gap="middle" align="start">
      <Button ref={(el) => (targetRef = el)} type="primary" onClick={() => setOpen(true)}>
        Launch Styled Tour
      </Button>
      <Tour
        open={open()}
        closeIcon={<CloseCircleFilled size={16} />}
        steps={steps}
        onClose={() => setOpen(false)}
      />
    </Flex>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        let targetRef: HTMLElement | undefined;

        const steps = (): TourStepProps[] => [
          {
            title: t("全新主题引擎", "New Theme Engine"),
            description: t(
              "无缝切换亮色、暗色与紧凑模式。",
              "Switch light, dark, and compact modes seamlessly."
            ),
            cover: <img src={TOUR_COVER_SVG} alt="Theme Engine Banner" />,
            target: () => targetRef,
            nextButtonProps: { children: t("下一步功能", "Next Feature") },
          },
          {
            title: t("准备就绪！", "All Set!"),
            description: t("现在可以开始探索工作区了。", "You are ready to explore the workspace."),
            target: () => targetRef,
            prevButtonProps: { children: t("返回上一步", "Go Back") },
            nextButtonProps: {
              children: t("我知道了", "Got it"),
              onClick: () =>
                message.success(t("触发了自定义按钮回调！", "Custom action triggered!")),
            },
          },
        ];

        return (
          <Flex vertical gap="middle" align="start">
            <Button ref={(el) => (targetRef = el)} type="primary" onClick={() => setOpen(true)}>
              {t("启动定制封面引导", "Launch Styled Tour")}
            </Button>
            <Tour
              open={open()}
              closeIcon={<CloseCircleFilled size={16} />}
              steps={steps()}
              onClose={() => setOpen(false)}
            />
          </Flex>
        );
      },
    },
    {
      id: "indicators-interaction",
      title: { zh: "自定义指示器与禁用目标交互", en: "Custom Indicators & Disabled Interaction" },
      description: {
        zh: "通过 indicatorsRender 自定义页码展示，设置 disabledInteraction 阻止用户在引导期间点击高亮目标，并可用 gap 调整镂空间距与圆角。",
        en: "Override step dots with indicatorsRender, lock clicks on highlighted targets via disabledInteraction, and tune mask cutout with gap.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Space, Tag, Tour, message, type TourStepProps } from "@s-design/sui";
import { SparklesIcon } from "@icons";

export function TourIndicatorDemo() {
  const [open, setOpen] = createSignal(false);
  let targetA: HTMLElement | undefined;
  let targetB: HTMLElement | undefined;

  const steps: TourStepProps[] = [
    {
      title: "Protected Action",
      description: "Target clicks are blocked while disabledInteraction is enabled.",
      target: () => targetA,
    },
    {
      title: "Rounded Cutout",
      description: "Spotlight gap offset and corner radius are customized via gap.",
      target: () => targetB,
    },
  ];

  return (
    <Flex vertical gap="middle" align="start">
      <Button type="primary" icon={<SparklesIcon size={14} />} onClick={() => setOpen(true)}>
        Start Protected Tour
      </Button>
      <Space size="middle" wrap>
        <Button ref={(el) => (targetA = el)} onClick={() => message.warning("Target A clicked!")}>
          Target A (Locked during tour)
        </Button>
        <Button ref={(el) => (targetB = el)}>Target B</Button>
      </Space>
      <Tour
        open={open()}
        disabledInteraction
        gap={{ offset: 10, radius: 12 }}
        indicatorsRender={(current, total) => (
          <Tag color="blue">{current + 1} / {total}</Tag>
        )}
        steps={steps}
        onClose={() => setOpen(false)}
      />
    </Flex>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        let targetA: HTMLElement | undefined;
        let targetB: HTMLElement | undefined;

        const steps = (): TourStepProps[] => [
          {
            title: t("受保护的目标", "Protected Action"),
            description: t(
              "开启 disabledInteraction 后，高亮镂空区域内将阻断鼠标点击。",
              "Target clicks are blocked while disabledInteraction is enabled."
            ),
            target: () => targetA,
          },
          {
            title: t("自定义镂空圆角", "Rounded Cutout"),
            description: t(
              "通过 gap={{ offset: 10, radius: 12 }} 调节遮罩间距与圆角。",
              "Spotlight gap offset and corner radius are customized via gap."
            ),
            target: () => targetB,
          },
        ];

        return (
          <Flex vertical gap="middle" align="start">
            <Button type="primary" icon={<SparklesIcon size={14} />} onClick={() => setOpen(true)}>
              {t("开启防误触引导", "Start Protected Tour")}
            </Button>
            <Space size="middle" wrap>
              <Button
                ref={(el) => (targetA = el)}
                onClick={() => message.warning(t("目标 A 被点击", "Target A clicked!"))}
              >
                {t("目标 A（引导中锁定）", "Target A (Locked during tour)")}
              </Button>
              <Button ref={(el) => (targetB = el)}>{t("目标 B", "Target B")}</Button>
            </Space>
            <Tour
              open={open()}
              disabledInteraction
              gap={{ offset: 10, radius: 12 }}
              indicatorsRender={(current, total) => (
                <Tag color="blue">
                  {current + 1} / {total}
                </Tag>
              )}
              steps={steps()}
              onClose={() => setOpen(false)}
            />
          </Flex>
        );
      },
    },
    {
      id: "mask",
      title: { zh: "自定义遮罩样式", en: "Custom Mask Style" },
      description: {
        zh: "通过 mask={{ color }} 自定义引导遮罩颜色。",
        en: "Customize tour backdrop mask color with mask={{ color }}.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Space, Tour } from "@s-design/sui";

export function TourMaskDemo() {
  const [open, setOpen] = createSignal(false);
  let target: HTMLElement | undefined;
  return (
    <Space>
      <Button type="primary" onClick={() => setOpen(true)}>Begin Tour</Button>
      <Button ref={(el) => (target = el)}>Target</Button>
      <Tour
        open={open()}
        mask={{ color: "rgba(22, 119, 255, 0.25)" }}
        steps={[{ title: "Custom Mask", description: "Blue tinted backdrop.", target: () => target }]}
        onClose={() => setOpen(false)}
      />
    </Space>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        let target: HTMLElement | undefined;
        return (
          <Space>
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("开始引导", "Begin Tour")}
            </Button>
            <Button ref={(el) => (target = el)}>{t("目标元素", "Target")}</Button>
            <Tour
              open={open()}
              mask={{ color: "rgba(22, 119, 255, 0.25)" }}
              steps={[
                {
                  title: t("自定义遮罩", "Custom Mask"),
                  description: t("半透明蓝色遮罩效果。", "Blue tinted backdrop."),
                  target: () => target,
                },
              ]}
              onClose={() => setOpen(false)}
            />
          </Space>
        );
      },
    },
    {
      id: "indicator",
      title: { zh: "自定义指示器", en: "Custom Indicator" },
      description: {
        zh: "使用 indicatorsRender 自定义底部步骤指示器。",
        en: "Customize step indicators with indicatorsRender.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Space, Tag, Tour } from "@s-design/sui";

export function TourIndicatorDemo() {
  const [open, setOpen] = createSignal(false);
  let r1: HTMLElement | undefined;
  let r2: HTMLElement | undefined;
  return (
    <Space>
      <Button type="primary" onClick={() => setOpen(true)}>Start</Button>
      <Button ref={(el) => (r1 = el)}>Step 1</Button>
      <Button ref={(el) => (r2 = el)}>Step 2</Button>
      <Tour
        open={open()}
        indicatorsRender={(current, total) => <Tag color="blue">{current + 1} / {total}</Tag>}
        steps={[
          { title: "One", description: "First step", target: () => r1 },
          { title: "Two", description: "Second step", target: () => r2 },
        ]}
        onClose={() => setOpen(false)}
      />
    </Space>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        let r1: HTMLElement | undefined;
        let r2: HTMLElement | undefined;
        return (
          <Space>
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("开始", "Start")}
            </Button>
            <Button ref={(el) => (r1 = el)}>Step 1</Button>
            <Button ref={(el) => (r2 = el)}>Step 2</Button>
            <Tour
              open={open()}
              indicatorsRender={(current, total) => (
                <Tag color="blue">
                  {current + 1} / {total}
                </Tag>
              )}
              steps={[
                { title: "One", description: "First step", target: () => r1 },
                { title: "Two", description: "Second step", target: () => r2 },
              ]}
              onClose={() => setOpen(false)}
            />
          </Space>
        );
      },
    },
    {
      id: "actions-render",
      title: { zh: "自定义操作按钮", en: "Custom Actions Render" },
      description: {
        zh: "使用 actionsRender 在默认操作区旁插入跳过按钮或替换按钮。",
        en: "Use actionsRender to wrap or augment the default prev/next buttons.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Space, Tour } from "@s-design/sui";

export function TourActionsRenderDemo() {
  const [open, setOpen] = createSignal(false);
  let r1: HTMLElement | undefined;
  return (
    <Space>
      <Button type="primary" onClick={() => setOpen(true)}>Launch</Button>
      <Button ref={(el) => (r1 = el)}>Target</Button>
      <Tour
        open={open()}
        actionsRender={(originNode) => (
          <>
            <Button size="small" onClick={() => setOpen(false)}>Skip</Button>
            {originNode}
          </>
        )}
        steps={[{ title: "Custom Actions", description: "Includes Skip button.", target: () => r1 }]}
        onClose={() => setOpen(false)}
      />
    </Space>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        let r1: HTMLElement | undefined;
        return (
          <Space>
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("启动", "Launch")}
            </Button>
            <Button ref={(el) => (r1 = el)}>{t("目标", "Target")}</Button>
            <Tour
              open={open()}
              actionsRender={(originNode) => (
                <>
                  <Button size="small" onClick={() => setOpen(false)}>
                    {t("跳过", "Skip")}
                  </Button>
                  {originNode}
                </>
              )}
              steps={[
                {
                  title: t("自定义操作区", "Custom Actions"),
                  description: t("已附加跳过按钮。", "Includes Skip button."),
                  target: () => r1,
                },
              ]}
              onClose={() => setOpen(false)}
            />
          </Space>
        );
      },
    },
    {
      id: "gap",
      title: { zh: "高亮区域边距与圆角", en: "Custom Highlight Gap" },
      description: {
        zh: "通过 gap={{ offset, radius }} 调整镂空区域的水平/垂直边距与圆角。",
        en: "Configure spotlight offset and border radius with gap.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Space, Tour } from "@s-design/sui";

export function TourGapDemo() {
  const [open, setOpen] = createSignal(false);
  let r1: HTMLElement | undefined;
  return (
    <Space>
      <Button type="primary" onClick={() => setOpen(true)}>Open</Button>
      <Button ref={(el) => (r1 = el)}>Padded Target</Button>
      <Tour
        open={open()}
        gap={{ offset: [16, 10], radius: 12 }}
        steps={[{ title: "Custom Gap", description: "Offset [16, 10], radius 12.", target: () => r1 }]}
        onClose={() => setOpen(false)}
      />
    </Space>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        let r1: HTMLElement | undefined;
        return (
          <Space>
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("打开", "Open")}
            </Button>
            <Button ref={(el) => (r1 = el)}>{t("带边距目标", "Padded Target")}</Button>
            <Tour
              open={open()}
              gap={{ offset: [16, 10], radius: 12 }}
              steps={[
                {
                  title: t("自定义边距", "Custom Gap"),
                  description: "Offset [16, 10], radius 12.",
                  target: () => r1,
                },
              ]}
              onClose={() => setOpen(false)}
            />
          </Space>
        );
      },
    },
    {
      id: "style-class",
      title: { zh: "自定义语义化样式", en: "Custom Semantic Styling" },
      description: {
        zh: "通过 classes 与 styles（对象或函数）精细定制 Tour 面板、标题、关闭按钮与指示器。",
        en: "Customize Tour semantic slots via object or function classes and styles.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Space, Tour } from "@s-design/sui";

export function TourStyleClassDemo() {
  const [open, setOpen] = createSignal(false);
  let r1: HTMLElement | undefined;
  return (
    <Space>
      <Button type="primary" onClick={() => setOpen(true)}>Preview Style</Button>
      <Button ref={(el) => (r1 = el)}>Target</Button>
      <Tour
        open={open()}
        styles={{
          section: { "border-radius": "14px", border: "1px solid #1677ff" },
          title: { color: "#1677ff" },
          indicator: { width: "12px", "border-radius": "4px" },
        }}
        steps={[{ title: "Styled Tour", description: "Semantic slot styling.", target: () => r1 }]}
        onClose={() => setOpen(false)}
      />
    </Space>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        let r1: HTMLElement | undefined;
        return (
          <Space>
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("预览样式", "Preview Style")}
            </Button>
            <Button ref={(el) => (r1 = el)}>{t("目标", "Target")}</Button>
            <Tour
              open={open()}
              styles={{
                section: { "border-radius": "14px", border: "1px solid #1677ff" },
                title: { color: "#1677ff" },
                indicator: { width: "12px", "border-radius": "4px" },
              }}
              steps={[
                {
                  title: "Styled Tour",
                  description: "Semantic slot styling.",
                  target: () => r1,
                },
              ]}
              onClose={() => setOpen(false)}
            />
          </Space>
        );
      },
    },
  ],
  props: [
    {
      name: "open",
      description: { zh: "打开引导", en: "Whether the tour is visible" },
      type: "boolean",
      default: "false",
    },
    {
      name: "current",
      description: { zh: "当前处于哪一步（受控）", en: "Current step index (controlled)" },
      type: "number",
    },
    {
      name: "defaultCurrent",
      description: { zh: "初始步骤索引", en: "Initial step index" },
      type: "number",
      default: "0",
    },
    {
      name: "steps",
      description: { zh: "引导步骤配置数组", en: "Array of tour step configurations" },
      type: "TourStepProps[]",
      default: "[]",
    },
    {
      name: "type",
      description: { zh: "卡片类型，影响底色与按钮对比色", en: "Panel style variant" },
      type: '"default" | "primary"',
      default: '"default"',
    },
    {
      name: "mask",
      description: {
        zh: "是否启用遮罩，或自定义遮罩颜色",
        en: "Enable spotlight mask or customize its fill color",
      },
      type: "boolean | { color?: string }",
      default: "true",
    },
    {
      name: "placement",
      description: { zh: "卡片默认相对目标位置", en: "Default placement of step panels" },
      type: "TourPlacement",
      default: '"bottom"',
    },
    {
      name: "gap",
      description: {
        zh: "镂空高亮区域与目标之间的间距及圆角",
        en: "Offset and corner radius of the mask cutout",
      },
      type: "{ offset?: number; radius?: number }",
      default: "{ offset: 6, radius: 4 }",
    },
    {
      name: "scrollIntoViewOptions",
      description: {
        zh: "切换步骤时自动滚动目标到视口的参数",
        en: "scrollIntoView configuration when focusing a step target",
      },
      type: "boolean | ScrollIntoViewOptions",
      default: '{ block: "center", inline: "nearest" }',
    },
    {
      name: "indicatorsRender",
      description: { zh: "自定义指示器渲染函数", en: "Custom renderer for step indicators" },
      type: "(current: number, total: number) => JSX.Element",
    },
    {
      name: "closeIcon",
      description: { zh: "自定义关闭图标", en: "Custom close button icon" },
      type: "JSX.Element",
    },
    {
      name: "disabledInteraction",
      description: {
        zh: "是否在遮罩启用时阻止点击镂空目标",
        en: "Block pointer events inside the mask cutout",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "zIndex",
      description: { zh: "Tour 层级", en: "z-index of the tour overlay" },
      type: "number",
    },
    {
      name: "onChange",
      description: {
        zh: "步骤改变时的回调",
        en: "Callback executed when the current step changes",
      },
      type: "(current: number) => void",
    },
    {
      name: "onClose",
      description: { zh: "关闭引导时的回调", en: "Callback executed when closing the tour" },
      type: "(current: number) => void",
    },
    {
      name: "onFinish",
      description: {
        zh: "点击最后一步完成按钮时的回调",
        en: "Callback executed when finishing the final step",
      },
      type: "() => void",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic class name map for slots" },
      type: "SemanticClassNames<TourSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽内联样式映射", en: "Semantic style map for slots" },
      type: "SemanticStyles<TourSlots>",
    },
  ],
  extraTables: [
    {
      id: "tour-step-props",
      title: { zh: "TourStepProps", en: "TourStepProps" },
      description: {
        zh: "单个引导步骤配置项。",
        en: "Configuration object for each item in steps.",
      },
      props: [
        {
          name: "target",
          description: {
            zh: "获取引导目标 DOM 元素的函数，传 null 时居中显示",
            en: "Function returning the target element, or null to center",
          },
          type: "(() => HTMLElement | null | undefined) | null",
        },
        {
          name: "title",
          description: { zh: "步骤标题", en: "Step heading" },
          type: "JSX.Element",
        },
        {
          name: "description",
          description: { zh: "步骤描述内容", en: "Step body description" },
          type: "JSX.Element",
        },
        {
          name: "cover",
          description: {
            zh: "展示在标题上方的封面图片或节点",
            en: "Cover media displayed above the header",
          },
          type: "JSX.Element",
        },
        {
          name: "placement",
          description: { zh: "覆盖全局定位方向", en: "Override panel placement for this step" },
          type: "TourPlacement",
        },
        {
          name: "type",
          description: {
            zh: "覆盖全局卡片样式类型",
            en: "Override panel style type for this step",
          },
          type: '"default" | "primary"',
        },
        {
          name: "mask",
          description: { zh: "覆盖全局遮罩设置", en: "Override mask configuration for this step" },
          type: "boolean | { color?: string }",
        },
        {
          name: "arrow",
          description: { zh: "是否显示指向箭头", en: "Whether to display the arrow pointer" },
          type: "boolean",
          default: "true",
        },
        {
          name: "nextButtonProps",
          description: {
            zh: "下一步/完成按钮文案与点击回调",
            en: "Label and onClick handler for next/finish button",
          },
          type: "{ children?: JSX.Element; onClick?: () => void }",
        },
        {
          name: "prevButtonProps",
          description: {
            zh: "上一步按钮文案与点击回调",
            en: "Label and onClick handler for previous button",
          },
          type: "{ children?: JSX.Element; onClick?: () => void }",
        },
        {
          name: "closeIcon",
          description: { zh: "覆盖全局关闭图标", en: "Override close icon for this step" },
          type: "JSX.Element",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "根级固定定位层 (.s-tour)", en: "Fixed overlay root (.s-tour)" },
    },
    {
      slot: "mask",
      description: {
        zh: "SVG 镂空遮罩 (.s-tour-mask)",
        en: "SVG spotlight mask (.s-tour-mask)",
      },
    },
    {
      slot: "section",
      description: {
        zh: "引导卡片容器 (.s-tour-panel)",
        en: "Floating step card (.s-tour-panel)",
      },
    },
    {
      slot: "header",
      description: { zh: "卡片头部 (.s-tour-header)", en: "Panel header (.s-tour-header)" },
    },
    {
      slot: "close",
      description: { zh: "关闭按钮 (.s-tour-close)", en: "Close button (.s-tour-close)" },
    },
    {
      slot: "indicator",
      description: {
        zh: "单个步骤指示圆点 (.s-tour-indicator)",
        en: "Individual step indicator dot (.s-tour-indicator)",
      },
    },
    {
      slot: "title",
      description: { zh: "步骤标题 (.s-tour-title)", en: "Step title (.s-tour-title)" },
    },
    {
      slot: "description",
      description: {
        zh: "步骤描述 (.s-tour-description)",
        en: "Step description (.s-tour-description)",
      },
    },
    {
      slot: "cover",
      description: { zh: "封面容器 (.s-tour-cover)", en: "Cover container (.s-tour-cover)" },
    },
    {
      slot: "footer",
      description: { zh: "卡片底部 (.s-tour-footer)", en: "Panel footer (.s-tour-footer)" },
    },
    {
      slot: "indicators",
      description: {
        zh: "步骤指示器区域 (.s-tour-indicators)",
        en: "Step indicator dots area (.s-tour-indicators)",
      },
    },
    {
      slot: "actions",
      description: {
        zh: "操作按钮组 (.s-tour-buttons)",
        en: "Action buttons wrapper (.s-tour-buttons)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-z-tour",
      description: { zh: "漫游引导层级（卡片为 +1）", en: "Tour overlay z-index (panel uses +1)" },
      type: "number",
      default: "1080",
    },
    {
      name: "--s-color-bg-elevated",
      description: { zh: "默认卡片与箭头背景色", en: "Default panel and arrow background" },
      type: "color",
      default: "#ffffff / #1f1f1f (dark)",
    },
    {
      name: "--s-color-bg-elevated-border",
      description: { zh: "卡片边框色", en: "Panel border color" },
      type: "color",
      default: "transparent / rgba(255, 255, 255, 0.08) (dark)",
    },
    {
      name: "--s-primary",
      description: {
        zh: "primary 模式卡片底色与激活指示点色",
        en: "Primary panel background and active dot color",
      },
      type: "color",
      default: "#1677ff / #1668dc (dark)",
    },
    {
      name: "--s-radius-lg",
      description: { zh: "引导卡片圆角", en: "Panel border radius" },
      type: "px",
      default: "8px",
    },
    {
      name: "--s-shadow-secondary",
      description: { zh: "引导卡片阴影", en: "Panel elevation shadow" },
      type: "shadow",
      default:
        "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)",
    },
  ],
  faq: [
    {
      question: {
        zh: "为何 disabledInteraction 在 mask={false} 时不生效？",
        en: "Why does disabledInteraction require mask to be enabled?",
      },
      answer: {
        zh: "阻止目标点击的透明拦截矩形渲染在 SVG 遮罩层内；当 mask={false} 时不渲染遮罩层，因此页面交互完全放开。",
        en: "The transparent click-blocking rect is rendered inside the SVG mask. When mask={false}, no mask layer is mounted so page interactions remain open.",
      },
    },
    {
      question: {
        zh: "完成最后一步后再次打开 Tour，会从第一步开始吗？",
        en: "Does Tour reset to step 0 after finishing?",
      },
      answer: {
        zh: "在非受控模式下（未传入 current），完成最后一步时会自动重置 current 为 0；受控模式下需在 onFinish 或 onClose 中自行重置。",
        en: "In uncontrolled mode (no current prop), finishing resets current to 0 automatically. In controlled mode, reset current inside onFinish or onClose.",
      },
    },
  ],
};
