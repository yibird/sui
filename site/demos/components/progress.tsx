import { createSignal } from "solid-js";
import { Button, Flex, Progress, Segmented, Slider, Space, Tag, Typography } from "@s-design/sui";
import { MinusIcon, PlusIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const progressDoc: ComponentDoc = {
  name: "Progress",
  slug: "progress",
  category: "feedback",
  importName: "Progress",
  title: { zh: "进度条", en: "Progress" },
  description: {
    zh: "展示操作的当前完成进度，支持条形、环形与仪表盘形态，以及渐变色、分段步骤、成功分段、内置百分比与缺口角度控制。",
    en: "Visualizes task completion in line, circle, or dashboard styles with gradients, stepped segments, success overlays, inner percentage labels, and custom gap angles.",
  },
  whenToUse: {
    zh: [
      "文件上传、批量导入或后台计算等耗时任务需要向用户反馈实时进度时。",
      "仪表盘卡片需要以环形或弧形直观展示配额使用率、达成率或评分指标时。",
      "多步骤流程或分阶段校验需要以离散步骤条呈现完成段数时。",
    ],
    en: [
      "When long-running uploads, imports, or builds should show live completion progress.",
      "When dashboards visualize quota usage, completion rates, or health metrics as rings or gauges.",
      "When discrete multi-stage workflows read better as segmented steps.",
    ],
  },
  howToUse: {
    description: {
      zh: "通过 type 选择 line（默认）、circle 或 dashboard，并传入 0 到 100 的 percent 数值即可渲染；组件会自动将越界数值裁剪至 [0, 100]。",
      en: "Choose type as line (default), circle, or dashboard and pass a percent value between 0 and 100 (automatically clamped).",
    },
    code: `import { Flex, Progress } from "@s-design/sui";

export function App() {
  return (
    <Flex vertical gap="small">
      <Progress percent={30} />
      <Progress percent={65} status="active" />
      <Progress type="circle" percent={80} />
    </Flex>
  );
}`,
  },
  demos: [
    {
      id: "line",
      title: { zh: "基础形态：条形、环形与仪表盘", en: "Line, Circle & Dashboard" },
      description: {
        zh: '支持 type="line"（默认）、"circle" 与 "dashboard" 三种形态，并可通过 format 自定义中心或右侧文本。',
        en: "Render line (default), circle, or dashboard styles and customize the readout with format.",
      },
      code: `import { Flex, Progress, Space } from "@s-design/sui";

export function BasicProgressDemo() {
  return (
    <Flex vertical gap="middle">
      <Progress percent={30} />
      <Progress percent={65} status="active" />
      <Space size="large" wrap>
        <Progress type="circle" percent={75} />
        <Progress
          type="circle"
          percent={88}
          format={(percent) => (percent ?? 0) + " Days"}
        />
        <Progress type="dashboard" percent={72} />
      </Space>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Progress percent={30} />
          <Progress percent={65} status="active" />
          <Space size="large" wrap>
            <Progress type="circle" percent={75} />
            <Progress
              type="circle"
              percent={88}
              format={(percent) => `${percent ?? 0} ${t("天", "Days")}`}
            />
            <Progress type="dashboard" percent={72} />
          </Space>
        </Flex>
      ),
    },
    {
      id: "circle",
      title: { zh: "进度圈", en: "Circular Progress Bar" },
      description: {
        zh: "圈形的进度。",
        en: "A circular progress bar.",
      },
      code: `import { Flex, Progress } from "@s-design/sui";

export function ProgressCircleDemo() {
  return (
    <Flex gap="small" wrap="wrap">
      <Progress type="circle" percent={75} />
      <Progress type="circle" percent={70} status="exception" />
      <Progress type="circle" percent={100} />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="small" wrap="wrap">
          <Progress type="circle" percent={75} />
          <Progress type="circle" percent={70} status="exception" />
          <Progress type="circle" percent={100} />
        </Flex>
      ),
    },
    {
      id: "line-mini",
      title: { zh: "小型进度条", en: "Mini Size Progress Bar" },
      description: {
        zh: "适合放在较狭窄的区域内。",
        en: "Appropriate for a narrow area.",
      },
      code: `import { Flex, Progress } from "@s-design/sui";

export function ProgressLineMiniDemo() {
  return (
    <Flex vertical gap="small" style={{ width: "180px" }}>
      <Progress percent={30} size="small" />
      <Progress percent={50} size="small" status="active" />
      <Progress percent={70} size="small" status="exception" />
      <Progress percent={100} size="small" />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small" style={{ width: "180px" }}>
          <Progress percent={30} size="small" />
          <Progress percent={50} size="small" status="active" />
          <Progress percent={70} size="small" status="exception" />
          <Progress percent={100} size="small" />
        </Flex>
      ),
    },
    {
      id: "circle-micro",
      title: { zh: "响应式进度圈", en: "Micro Progress Circle" },
      description: {
        zh: "极小尺寸进度圈适合嵌入表格行或文字旁。",
        en: "Compact circular progress suitable for inline or table cells.",
      },
      code: `import { Flex, Progress } from "@s-design/sui";

export function ProgressCircleMicroDemo() {
  return (
    <Flex align="center" gap="small">
      <Progress type="circle" trailColor="#e6f4ff" percent={60} strokeWidth={20} size={14} showInfo={false} />
      <span>60%</span>
    </Flex>
  );
}`,
      render: () => (
        <Flex align="center" gap="small">
          <Progress
            type="circle"
            trailColor="#e6f4ff"
            percent={60}
            strokeWidth={20}
            size={14}
            showInfo={false}
          />
          <span>60%</span>
        </Flex>
      ),
    },
    {
      id: "circle-mini",
      title: { zh: "小型进度圈", en: "Mini Circular Progress Bar" },
      description: {
        zh: "小一号的圈形进度。",
        en: "A smaller circular progress bar.",
      },
      code: `import { Flex, Progress } from "@s-design/sui";

export function ProgressCircleMiniDemo() {
  return (
    <Flex gap="small" wrap="wrap">
      <Progress type="circle" percent={30} size={80} />
      <Progress type="circle" percent={70} size={80} status="exception" />
      <Progress type="circle" percent={100} size={80} />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="small" wrap="wrap">
          <Progress type="circle" percent={30} size={80} />
          <Progress type="circle" percent={70} size={80} status="exception" />
          <Progress type="circle" percent={100} size={80} />
        </Flex>
      ),
    },
    {
      id: "format",
      title: { zh: "自定义文字格式", en: "Custom Text Format" },
      description: {
        zh: "format 属性指定格式。",
        en: "You can set a custom text by setting the format prop.",
      },
      code: `import { Flex, Progress } from "@s-design/sui";

export function ProgressFormatDemo() {
  return (
    <Flex gap="small" wrap="wrap">
      <Progress type="circle" percent={75} format={(percent) => \`\${percent} Days\`} />
      <Progress type="circle" percent={100} format={() => "Done"} />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="small" wrap="wrap">
          <Progress
            type="circle"
            percent={75}
            format={(percent) => `${percent} ${t("天", "Days")}`}
          />
          <Progress type="circle" percent={100} format={() => t("完成", "Done")} />
        </Flex>
      ),
    },
    {
      id: "dashboard",
      title: { zh: "仪表盘", en: "Dashboard" },
      description: {
        zh: '通过设置 type="dashboard"，可以很方便地实现仪表盘样式的进度条。',
        en: 'By setting type="dashboard", you can get a dashboard style of progress easily.',
      },
      code: `import { Flex, Progress } from "@s-design/sui";

export function ProgressDashboardDemo() {
  return (
    <Flex gap="small" wrap="wrap">
      <Progress type="dashboard" percent={75} />
      <Progress type="dashboard" percent={75} gapDegree={30} />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="small" wrap="wrap">
          <Progress type="dashboard" percent={75} />
          <Progress type="dashboard" percent={75} gapDegree={30} />
        </Flex>
      ),
    },
    {
      id: "linecap",
      title: { zh: "圆角/方角边缘", en: "Stroke Linecap" },
      description: {
        zh: '通过设定 strokeLinecap="butt" 可以调整进度条边缘的形状。',
        en: 'By setting strokeLinecap="butt", you can change the linecaps from round to square.',
      },
      code: `import { Flex, Progress } from "@s-design/sui";

export function ProgressLinecapDemo() {
  return (
    <Flex vertical gap="small">
      <Progress strokeLinecap="butt" percent={75} />
      <Flex gap="small" wrap="wrap">
        <Progress strokeLinecap="butt" type="circle" percent={75} />
        <Progress strokeLinecap="butt" type="dashboard" percent={75} />
      </Flex>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Progress strokeLinecap="butt" percent={75} />
          <Flex gap="small" wrap="wrap">
            <Progress strokeLinecap="butt" type="circle" percent={75} />
            <Progress strokeLinecap="butt" type="dashboard" percent={75} />
          </Flex>
        </Flex>
      ),
    },
    {
      id: "circle-steps",
      title: { zh: "步骤环形进度条", en: "Circular Progress with Steps" },
      description: {
        zh: "圆形与仪表盘同样支持 steps 分段配置。",
        en: "Circle and dashboard types also support segmented steps.",
      },
      code: `import { Flex, Progress } from "@s-design/sui";

export function ProgressCircleStepsDemo() {
  return (
    <Flex gap="small" wrap="wrap">
      <Progress type="dashboard" steps={{ count: 8, gap: 4 }} percent={62} />
      <Progress type="circle" steps={{ count: 8, gap: 4 }} percent={75} strokeColor="var(--s-success)" />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="small" wrap="wrap">
          <Progress type="dashboard" steps={{ count: 8, gap: 4 }} percent={62} />
          <Progress
            type="circle"
            steps={{ count: 8, gap: 4 }}
            percent={75}
            strokeColor="var(--s-success)"
          />
        </Flex>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom Semantic Styles & Classes" },
      description: {
        zh: "通过 classes 和 styles 定制进度条各语义结构。",
        en: "Customize Progress semantic DOM slots with classes and styles.",
      },
      code: `import { Flex, Progress } from "@s-design/sui";

export function ProgressStyleClassDemo() {
  return (
    <Flex vertical gap="small">
      <Progress
        percent={65}
        classes={{ root: "demo-progress-root", track: "demo-progress-track" }}
        styles={{ track: { "background-color": "#722ed1" } }}
      />
      <Progress
        type="circle"
        percent={80}
        styles={({ props }) => ({
          indicator: { color: (props.percent ?? 0) >= 80 ? "#52c41a" : "#1677ff" },
        })}
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Progress
            percent={65}
            classes={{ root: "demo-progress-root", track: "demo-progress-track" }}
            styles={{ track: { "background-color": "#722ed1" } }}
          />
          <Progress
            type="circle"
            percent={80}
            styles={({ props }) => ({
              indicator: { color: (props.percent ?? 0) >= 80 ? "#52c41a" : "#1677ff" },
            })}
          />
        </Flex>
      ),
    },
    {
      id: "status-variants",
      title: { zh: "状态变化与隐藏文本", en: "Status Variants & Hidden Info" },
      description: {
        zh: "支持 normal、active（流光动画）、exception、success 四种状态；当 percent 达到 100 且未显式指定 status 时自动切换为 success。",
        en: "Use normal, active (animated shimmer), exception, and success. Reaching 100% automatically switches to success unless status is overridden.",
      },
      code: `import { Flex, Progress, Space } from "@s-design/sui";

export function StatusProgressDemo() {
  return (
    <Flex vertical gap="small">
      <Progress percent={35} status="normal" />
      <Progress percent={55} status="active" />
      <Progress percent={70} status="exception" />
      <Progress percent={100} />
      <Progress percent={50} showInfo={false} />
      <Space size="large" wrap style={{ "margin-top": "8px" }}>
        <Progress type="circle" percent={70} status="exception" />
        <Progress type="circle" percent={100} />
        <Progress type="circle" percent={45} showInfo={false} />
      </Space>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Progress percent={35} status="normal" />
          <Progress percent={55} status="active" />
          <Progress percent={70} status="exception" />
          <Progress percent={100} />
          <Progress percent={50} showInfo={false} />
          <Space size="large" wrap style={{ "margin-top": "8px" }}>
            <Progress type="circle" percent={70} status="exception" />
            <Progress type="circle" percent={100} />
            <Progress type="circle" percent={45} showInfo={false} />
          </Space>
        </Flex>
      ),
    },
    {
      id: "size",
      title: { zh: "多种尺寸", en: "Sizes" },
      description: {
        zh: "size 支持预设（small / middle / large）、数字（条形为高度，环形为直径），或 [宽, 高] 元组；也可通过 strokeWidth 单独指定粗细。",
        en: "size accepts presets (small, middle, large), a number (height for line, diameter for circle), or a [width, height] tuple.",
      },
      code: `import { Flex, Progress, Space } from "@s-design/sui";

export function ProgressSizesDemo() {
  return (
    <Flex vertical gap="middle">
      <Flex vertical gap="small" style={{ "max-width": "360px" }}>
        <Progress percent={40} size="small" />
        <Progress percent={60} />
        <Progress percent={75} size="large" />
        <Progress percent={50} size={[260, 14]} />
        <Progress percent={85} size={18} />
      </Flex>
      <Space size="large" align="center" wrap>
        <Progress type="circle" percent={65} size="small" />
        <Progress type="circle" percent={65} />
        <Progress type="circle" percent={65} size="large" />
        <Progress type="circle" percent={65} size={56} strokeWidth={8} />
      </Space>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Flex vertical gap="small" style={{ "max-width": "360px" }}>
            <Progress percent={40} size="small" />
            <Progress percent={60} />
            <Progress percent={75} size="large" />
            <Progress percent={50} size={[260, 14]} />
            <Progress percent={85} size={18} />
          </Flex>
          <Space size="large" align="center" wrap>
            <Progress type="circle" percent={65} size="small" />
            <Progress type="circle" percent={65} />
            <Progress type="circle" percent={65} size="large" />
            <Progress type="circle" percent={65} size={56} strokeWidth={8} />
          </Space>
        </Flex>
      ),
    },
    {
      id: "dynamic",
      title: { zh: "动态交互控制", en: "Dynamic +/- Controls" },
      description: {
        zh: "将 percent 绑定到响应式信号，同步驱动条形、环形与仪表盘实时过渡。",
        en: "Bind percent to a reactive signal to drive smooth animated transitions across line, circle, and dashboard progress indicators.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Progress, Space } from "@s-design/sui";
import { MinusIcon, PlusIcon } from "@icons";

export function DynamicProgressDemo() {
  const [percent, setPercent] = createSignal(40);

  const decline = () => setPercent((prev) => Math.max(0, prev - 10));
  const increase = () => setPercent((prev) => Math.min(100, prev + 10));

  return (
    <Flex vertical gap="middle">
      <Space>
        <Button icon={<MinusIcon size={14} />} onClick={decline} disabled={percent() <= 0}>
          -10%
        </Button>
        <Button icon={<PlusIcon size={14} />} onClick={increase} disabled={percent() >= 100}>
          +10%
        </Button>
        <Button onClick={() => setPercent(0)}>Reset</Button>
      </Space>
      <Progress percent={percent()} />
      <Space size="large" wrap>
        <Progress type="circle" percent={percent()} />
        <Progress type="dashboard" percent={percent()} />
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [percent, setPercent] = createSignal(40);
        const decline = () => setPercent((prev) => Math.max(0, prev - 10));
        const increase = () => setPercent((prev) => Math.min(100, prev + 10));

        return (
          <Flex vertical gap="middle">
            <Space wrap>
              <Button icon={<MinusIcon size={14} />} onClick={decline} disabled={percent() <= 0}>
                -10%
              </Button>
              <Button icon={<PlusIcon size={14} />} onClick={increase} disabled={percent() >= 100}>
                +10%
              </Button>
              <Button onClick={() => setPercent(0)}>{t("归零", "Reset")}</Button>
              <Tag color={percent() >= 100 ? "success" : "blue"}>{percent()}%</Tag>
            </Space>
            <Progress percent={percent()} />
            <Space size="large" wrap>
              <Progress type="circle" percent={percent()} />
              <Progress type="dashboard" percent={percent()} />
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "gradient-line",
      title: { zh: "渐变色、轨道底色与端点形状", en: "Gradients, Rail Color & Linecap" },
      description: {
        zh: "strokeColor 支持 { from, to, direction } 或百分比色标对象；结合 railColor（兼容别名 trailColor）与 strokeLinecap 定制视觉细节。",
        en: "Pass { from, to, direction } or percentage stop objects to strokeColor, and customize railColor (alias trailColor) and strokeLinecap.",
      },
      code: `import { Flex, Progress, Space } from "@s-design/sui";

export function GradientProgressDemo() {
  const twoColors = { "0%": "#108ee9", "100%": "#87d068" };
  const conicStops = { "0%": "#ff4d4f", "50%": "#faad14", "100%": "#52c41a" };

  return (
    <Flex vertical gap="middle">
      <Progress percent={92} strokeColor={twoColors} />
      <Progress
        percent={78}
        strokeColor={{ from: "#1677ff", to: "#722ed1", direction: "to right" }}
        railColor="var(--s-primary-bg)"
        strokeLinecap="square"
        size={12}
      />
      <Space size="large" wrap>
        <Progress type="circle" percent={86} strokeColor={twoColors} />
        <Progress type="dashboard" percent={94} strokeColor={conicStops} strokeLinecap="butt" />
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const twoColors = { "0%": "#108ee9", "100%": "#87d068" };
        const multiStops = { "0%": "#ff4d4f", "50%": "#faad14", "100%": "#52c41a" };

        return (
          <Flex vertical gap="middle">
            <Progress percent={92} strokeColor={twoColors} />
            <Progress
              percent={78}
              strokeColor={{ from: "#1677ff", to: "#722ed1", direction: "to right" }}
              railColor="var(--s-primary-bg)"
              strokeLinecap="square"
              size={12}
            />
            <Space size="large" wrap>
              <Progress type="circle" percent={86} strokeColor={twoColors} />
              <Progress
                type="dashboard"
                percent={94}
                strokeColor={multiStops}
                strokeLinecap="butt"
              />
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "steps",
      title: { zh: "步骤进度条（条形与环形）", en: "Stepped Progress (Line & Circle)" },
      description: {
        zh: "steps 支持数字或 { count, gap } 对象；当 strokeColor 为字符串数组时可为每个分段单独着色。",
        en: "Pass a step count or { count, gap } to steps. Passing an array of colors to strokeColor styles each active segment individually.",
      },
      code: `import { Flex, Progress, Space } from "@s-design/sui";

export function StepsProgressDemo() {
  const palette = ["#ff4d4f", "#fa8c16", "#faad14", "#52c41a", "#52c41a"];

  return (
    <Flex vertical gap="middle">
      <Progress percent={60} steps={5} />
      <Progress percent={80} steps={{ count: 5, gap: 6 }} strokeColor={palette} size={[280, 12]} />
      <Progress percent={50} steps={6} size="small" strokeColor="#1677ff" />
      <Space size="large" wrap>
        <Progress type="circle" percent={75} steps={{ count: 8, gap: 8 }} strokeWidth={10} />
        <Progress
          type="dashboard"
          percent={60}
          steps={{ count: 5, gap: 10 }}
          strokeWidth={12}
          strokeColor={palette}
        />
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const palette = ["#ff4d4f", "#fa8c16", "#faad14", "#52c41a", "#52c41a"];

        return (
          <Flex vertical gap="middle">
            <Progress percent={60} steps={5} />
            <Progress
              percent={80}
              steps={{ count: 5, gap: 6 }}
              strokeColor={palette}
              size={[280, 12]}
            />
            <Progress percent={50} steps={6} size="small" strokeColor="#1677ff" />
            <Space size="large" wrap>
              <Progress type="circle" percent={75} steps={{ count: 8, gap: 8 }} strokeWidth={10} />
              <Progress
                type="dashboard"
                percent={60}
                steps={{ count: 5, gap: 10 }}
                strokeWidth={12}
                strokeColor={palette}
              />
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "segment",
      title: { zh: "分段成功进度", en: "Success Segment" },
      description: {
        zh: "通过 success={{ percent, strokeColor }} 在主进度条上叠加已成功子段，适合展示“已下载 / 已校验”双层进度。",
        en: "Overlay a secondary completed segment via success={{ percent, strokeColor }} to visualize two-stage totals such as downloaded vs. verified.",
      },
      code: `import { Flex, Progress, Space } from "@s-design/sui";

export function SuccessSegmentDemo() {
  return (
    <Flex vertical gap="middle">
      <Progress
        percent={75}
        success={{ percent: 35 }}
        format={(percent, successPercent) =>
          (successPercent ?? 0) + " / " + (percent ?? 0) + "%"
        }
      />
      <Space size="large" wrap>
        <Progress
          type="circle"
          percent={70}
          success={{ percent: 30, strokeColor: "#52c41a" }}
        />
        <Progress
          type="dashboard"
          percent={80}
          success={{ percent: 45, strokeColor: "#13c2c2" }}
        />
      </Space>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Progress
            percent={75}
            success={{ percent: 35 }}
            format={(percent, successPercent) => `${successPercent ?? 0} / ${percent ?? 0}%`}
          />
          <Space size="large" wrap>
            <Progress
              type="circle"
              percent={70}
              success={{ percent: 30, strokeColor: "#52c41a" }}
            />
            <Progress
              type="dashboard"
              percent={80}
              success={{ percent: 45, strokeColor: "#13c2c2" }}
            />
          </Space>
        </Flex>
      ),
    },
    {
      id: "info-position",
      title: { zh: "百分比位置与仪表盘缺口", en: "percentPosition & Gap Angle" },
      description: {
        zh: "条形进度条支持 percentPosition={{ type: 'inner' | 'outer', align: 'start' | 'center' | 'end' }}（内置模式下小于 12% 时自动外置防截断）；环形/仪表盘支持 gapDegree 与 gapPlacement。",
        en: "Position line labels with percentPosition ({ type, align }); values below 12% automatically shift outside so text stays legible. Configure ring openings via gapDegree and gapPlacement.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Progress, Segmented, Slider, Space, Typography } from "@s-design/sui";
import type { ProgressGapPlacement } from "@s-design/sui";

export function PercentPositionGapDemo() {
  const [gapDegree, setGapDegree] = createSignal(90);
  const [gapPlacement, setGapPlacement] = createSignal<ProgressGapPlacement>("bottom");

  return (
    <Flex vertical gap="large">
      <Flex vertical gap="small">
        <Typography.Text strong>Line percentPosition</Typography.Text>
        <Progress percent={8} percentPosition={{ align: "start", type: "inner" }} />
        <Progress percent={55} percentPosition={{ align: "center", type: "inner" }} />
        <Progress percent={75} percentPosition={{ align: "end", type: "inner" }} />
        <Progress percent={45} percentPosition={{ align: "start", type: "outer" }} />
        <Progress percent={60} percentPosition={{ align: "center", type: "outer" }} />
      </Flex>
      <Flex vertical gap="small">
        <Typography.Text strong>Dashboard gapDegree & gapPlacement</Typography.Text>
        <Space wrap>
          <div style={{ width: "220px" }}>
            <Slider
              min={0}
              max={240}
              value={gapDegree()}
              onChange={(v) => setGapDegree(typeof v === "number" ? v : v[0])}
            />
          </div>
          <Segmented
            options={[
              { label: "top", value: "top" },
              { label: "bottom", value: "bottom" },
              { label: "start", value: "start" },
              { label: "end", value: "end" },
            ]}
            value={gapPlacement()}
            onChange={(v) => setGapPlacement(v as ProgressGapPlacement)}
          />
        </Space>
        <Progress
          type="dashboard"
          percent={68}
          gapDegree={gapDegree()}
          gapPlacement={gapPlacement()}
        />
      </Flex>
    </Flex>
  );
}`,
      render: () => {
        const [gapDegree, setGapDegree] = createSignal(90);
        const [gapPlacement, setGapPlacement] = createSignal<"top" | "bottom" | "start" | "end">(
          "bottom"
        );

        return (
          <Flex vertical gap="large">
            <Flex vertical gap="small">
              <Typography.Text strong>
                {t("条形百分比位置 (percentPosition)", "Line percentPosition")}
              </Typography.Text>
              <Progress percent={8} percentPosition={{ align: "start", type: "inner" }} />
              <Progress percent={55} percentPosition={{ align: "center", type: "inner" }} />
              <Progress percent={75} percentPosition={{ align: "end", type: "inner" }} />
              <Progress percent={45} percentPosition={{ align: "start", type: "outer" }} />
              <Progress percent={60} percentPosition={{ align: "center", type: "outer" }} />
            </Flex>
            <Flex vertical gap="small">
              <Typography.Text strong>
                {t(
                  "仪表盘缺口角度与方位 (gapDegree / gapPlacement)",
                  "Dashboard gapDegree & gapPlacement"
                )}
              </Typography.Text>
              <Space wrap align="center">
                <div style={{ width: "220px" }}>
                  <Slider
                    min={0}
                    max={240}
                    value={gapDegree()}
                    onChange={(v) => setGapDegree(typeof v === "number" ? v : v[0])}
                  />
                </div>
                <Tag color="blue">{gapDegree()}°</Tag>
                <Segmented
                  options={[
                    { label: "top", value: "top" },
                    { label: "bottom", value: "bottom" },
                    { label: "start", value: "start" },
                    { label: "end", value: "end" },
                  ]}
                  value={gapPlacement()}
                  onChange={(v) => setGapPlacement(v as "top" | "bottom" | "start" | "end")}
                />
              </Space>
              <Progress
                type="dashboard"
                percent={68}
                gapDegree={gapDegree()}
                gapPlacement={gapPlacement()}
              />
            </Flex>
          </Flex>
        );
      },
    },
  ],
  props: [
    {
      name: "type",
      description: { zh: "进度条形态", en: "Visual type of the progress bar" },
      type: '"line" | "circle" | "dashboard"',
      default: '"line"',
    },
    {
      name: "percent",
      description: {
        zh: "当前进度百分比（自动裁剪至 0–100）",
        en: "Completion percentage (clamped between 0 and 100)",
      },
      type: "number",
      default: "0",
    },
    {
      name: "status",
      description: {
        zh: "状态样式；未传时 percent >= 100 自动视为 success",
        en: "Status style; automatically switches to success at 100% when omitted",
      },
      type: '"normal" | "exception" | "active" | "success"',
    },
    {
      name: "format",
      description: {
        zh: "自定义进度文本或图标渲染函数",
        en: "Custom renderer for the indicator text or icon",
      },
      type: "(percent?: number, successPercent?: number) => JSX.Element",
    },
    {
      name: "showInfo",
      description: {
        zh: "是否显示进度数值或状态图标",
        en: "Whether to display the percentage text or status icon",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "size",
      description: {
        zh: "尺寸预设、数字或 [宽, 高] 数组（环形默认 80 / 120 / 160px）",
        en: "Preset size, number, or [width, height] tuple (circle defaults: 80 / 120 / 160px)",
      },
      type: "SizeType | number | [number | string, number]",
    },
    {
      name: "strokeWidth",
      description: {
        zh: "条形高度（覆盖 size 计算值）或环形描边宽度（自动裁剪至 1–40）",
        en: "Bar height (overrides size) or circle stroke width (clamped 1–40)",
      },
      type: "number",
      default: "line: 8 / circle: 6",
    },
    {
      name: "strokeLinecap",
      description: {
        zh: "进度条端点样式（环形分段步骤强制使用 butt）",
        en: "End cap shape (forced to butt on stepped circles)",
      },
      type: '"round" | "butt" | "square"',
      default: '"round"',
    },
    {
      name: "strokeColor",
      description: {
        zh: "进度条主色、线性渐变配置对象，或步骤模式下的分段颜色数组",
        en: "Solid color, linear gradient object, or per-step color array",
      },
      type: "string | string[] | ProgressGradient",
    },
    {
      name: "railColor",
      description: { zh: "未完成轨道背景色", en: "Color of the unfilled background rail" },
      type: "string",
    },
    {
      name: "trailColor",
      description: { zh: "railColor 的 v5 兼容别名", en: "Ant Design v5 alias for railColor" },
      type: "string",
    },
    {
      name: "success",
      description: { zh: "叠加的成功分段配置", en: "Overlay success segment configuration" },
      type: "SuccessProps",
    },
    {
      name: "steps",
      description: {
        zh: "分段步骤数量或 { count, gap } 配置",
        en: "Total step count or { count, gap } config",
      },
      type: "number | ProgressStepsConfig",
    },
    {
      name: "percentPosition",
      description: {
        zh: "条形模式百分比文字位置（非 steps 且 showInfo 为 true 时生效）",
        en: "Label placement in line mode (active when steps is unset and showInfo is true)",
      },
      type: "PercentPositionType",
      default: '{ align: "end", type: "outer" }',
    },
    {
      name: "gapDegree",
      description: {
        zh: "环形/仪表盘缺口角度（0–295；dashboard 默认 75，circle 默认 0）",
        en: "Gap angle for circle/dashboard (0–295; defaults to 75 for dashboard, 0 for circle)",
      },
      type: "number",
    },
    {
      name: "gapPlacement",
      description: {
        zh: "逻辑缺口位置（start/end 自动适配 RTL）",
        en: "Logical gap opening placement (start/end mirror in RTL)",
      },
      type: '"top" | "bottom" | "start" | "end"',
      default: '"bottom"',
    },
    {
      name: "gapPosition",
      description: {
        zh: "gapPlacement 的 v5 物理方向兼容别名",
        en: "v5 physical direction alias for gapPlacement",
      },
      type: '"top" | "bottom" | "left" | "right"',
    },
    {
      name: "title",
      description: {
        zh: "根节点 title 与 aria-label 无障碍名称",
        en: "Root title tooltip and aria-label",
      },
      type: "string",
    },
    {
      name: "rootClass",
      description: {
        zh: "根节点额外类名",
        en: "Extra root class name",
      },
      type: "string",
    },
    {
      name: "class",
      description: {
        zh: "根节点类名（映射至 root 插槽）",
        en: "Root element class name (mapped to root slot)",
      },
      type: "string",
    },
    {
      name: "style",
      description: {
        zh: "根节点行内样式（映射至 root 插槽）",
        en: "Root element inline style (mapped to root slot)",
      },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name map" },
      type: "SemanticClassNames<ProgressSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style map" },
      type: "SemanticStyles<ProgressSlots>",
    },
  ],
  extraTables: [
    {
      id: "progress-gradient",
      title: { zh: "ProgressGradient", en: "ProgressGradient" },
      props: [
        {
          name: "from",
          description: {
            zh: "渐变起始颜色（未传百分比色标时生效）",
            en: "Gradient start color when percentage keys are omitted",
          },
          type: "string",
        },
        {
          name: "to",
          description: {
            zh: "渐变终止颜色（未传百分比色标时生效）",
            en: "Gradient end color when percentage keys are omitted",
          },
          type: "string",
        },
        {
          name: "direction",
          description: {
            zh: "条形模式 CSS linear-gradient 方向",
            en: "CSS linear-gradient direction for line progress",
          },
          type: "string",
          default: '"to right" (RTL: "to left")',
        },
        {
          name: "[percent: string]",
          description: {
            zh: '百分比色标键，如 "0%": "#108ee9", "100%": "#87d068"',
            en: 'Percentage stops such as "0%": "#108ee9", "100%": "#87d068"',
          },
          type: "string | undefined",
        },
      ],
    },
    {
      id: "progress-success-props",
      title: { zh: "SuccessProps", en: "SuccessProps" },
      props: [
        {
          name: "percent",
          description: {
            zh: "成功分段百分比（自动裁剪至 0–100）",
            en: "Success segment percentage (clamped 0–100)",
          },
          type: "number",
        },
        {
          name: "strokeColor",
          description: {
            zh: "成功分段颜色（环形默认 var(--s-success)）",
            en: "Success segment color (defaults to var(--s-success))",
          },
          type: "string",
        },
      ],
    },
    {
      id: "progress-steps-config",
      title: { zh: "ProgressStepsConfig", en: "ProgressStepsConfig" },
      props: [
        {
          name: "count",
          description: {
            zh: "总分段数（向下取整，需大于 0）",
            en: "Total segment count (floored, must be > 0)",
          },
          type: "number",
        },
        {
          name: "gap",
          description: {
            zh: "分段间距（条形为 px，数字模式默认 2）",
            en: "Gap between segments (default 2 when passing a number)",
          },
          type: "number",
        },
      ],
    },
    {
      id: "progress-percent-position",
      title: { zh: "PercentPositionType", en: "PercentPositionType" },
      props: [
        {
          name: "align",
          description: { zh: "对齐位置", en: "Horizontal label alignment" },
          type: '"start" | "center" | "end"',
          default: '"end"',
        },
        {
          name: "type",
          description: {
            zh: "百分比显示在轨道内部还是外部",
            en: "Render percentage inside the track or outside the rail",
          },
          type: '"inner" | "outer"',
          default: '"outer"',
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: {
        zh: '最外层 role="progressbar" 根元素',
        en: 'Outer role="progressbar" wrapper',
      },
    },
    {
      slot: "body",
      description: {
        zh: "包裹轨道与文本的主体布局容器",
        en: "Layout container wrapping rail and indicator",
      },
    },
    {
      slot: "rail",
      description: {
        zh: "未完成背景轨道（或步骤条容器 / 环形底层圆弧）",
        en: "Unfilled background rail (or steps wrapper / circle rail arc)",
      },
    },
    {
      slot: "track",
      description: {
        zh: "已完成主进度填充条（或激活步骤项 / 环形进度弧）",
        en: "Filled progress track (or active step / circle track arc)",
      },
    },
    {
      slot: "indicator",
      description: { zh: "百分比文本或状态图标元素", en: "Percentage text or status icon element" },
    },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: { zh: "默认进度条填充颜色", en: "Default track fill/stroke color" },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-primary-fg",
      description: {
        zh: "内置百分比（percent >= 12%）文字颜色",
        en: "Text color for inner labels (percent >= 12%)",
      },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-success",
      description: {
        zh: "成功状态与默认成功分段颜色",
        en: "Success status and default success segment color",
      },
      type: "color",
      default: "#52c41a",
    },
    {
      name: "--s-error",
      description: { zh: "异常状态填充与图标颜色", en: "Exception status color" },
      type: "color",
      default: "#ff4d4f",
    },
    {
      name: "--s-color-fill-secondary",
      description: { zh: "默认轨道底色与未激活步骤色", en: "Default rail and inactive step color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.06)",
    },
    {
      name: "--s-color-text",
      description: { zh: "默认百分比指示文本颜色", en: "Default indicator text color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.88)",
    },
    {
      name: "--s-radius-full",
      description: {
        zh: "圆角端点时的轨道圆角",
        en: "Full pill radius when strokeLinecap is round",
      },
      type: "length",
      default: "9999px",
    },
    {
      name: "--s-motion-duration-slow",
      description: {
        zh: "进度宽度/圆弧变化过渡时长",
        en: "Width and stroke-dasharray transition duration",
      },
      type: "time",
      default: "0.3s",
    },
  ],
  faq: [
    {
      question: {
        zh: 'percentPosition.type="inner" 时为何小数值（如 8%）文字会显示在轨道外侧？',
        en: 'Why does percentPosition.type="inner" move labels outside when percent is below 12%?',
      },
      answer: {
        zh: "当进度条宽度不足 12% 时，内部空间无法完整容纳百分比文字，组件会自动将指示器渲染在轨道内偏左的外部浮层（.s-progress-text-inner-outer）并切换为正文文本色，确保可读性。",
        en: "Below 12%, the filled bar is too narrow to fit text cleanly. Progress automatically places the readout just outside inside the rail with .s-progress-text-inner-outer using standard text color for legibility.",
      },
    },
    {
      question: {
        zh: "railColor 与 trailColor、gapPlacement 与 gapPosition 有什么区别？",
        en: "How do railColor vs. trailColor and gapPlacement vs. gapPosition differ?",
      },
      answer: {
        zh: "railColor 与 gapPlacement 是推荐的新命名（其中 gapPlacement 的 start/end 会随 RTL 自动镜像）；trailColor 与 gapPosition 为兼容别名，同时传入时前者优先级更高。",
        en: "railColor and gapPlacement are the preferred names (start/end mirror automatically in RTL). trailColor and gapPosition remain supported aliases, with the new props taking precedence.",
      },
    },
    {
      question: {
        zh: '为什么环形步骤进度条设置 strokeLinecap="round" 不生效？',
        en: 'Why is strokeLinecap="round" ignored on stepped circle/dashboard progress?',
      },
      answer: {
        zh: '为了确保每一段独立弧长与 gap 间隙几何精确、不发生圆头重叠，环形步骤模式下组件会固定使用 stroke-linecap="butt"。',
        en: 'To keep segment arcs and gaps crisp without rounded caps bleeding across gaps, stepped circles always force stroke-linecap="butt".',
      },
    },
  ],
};
