import { createSignal } from "solid-js";
import {
  Button,
  Card,
  Col,
  Flex,
  InputNumber,
  message,
  Row,
  Segmented,
  Space,
  Statistic,
  Switch,
  Tag,
  Typography,
} from "@s-design/sui";
import { ArrowUpIcon, CheckCircleIcon, SparklesIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const formatCompact = (val: string | number) => {
  const num = Number(val);
  if (!Number.isFinite(num)) return String(val);
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
};

export const statisticDoc: ComponentDoc = {
  name: "Statistic",
  slug: "statistic",
  category: "display",
  importName: "Statistic",
  subComponents: ["Statistic.Timer", "Statistic.Countdown"],
  title: { zh: "统计数值", en: "Statistic" },
  description: {
    zh: "用于突出展示关键业务指标、金额、比例以及实时倒计时/正计时的统计展示组件。",
    en: "Display KPIs, currency amounts, percentages, and live countdown/countup timers with tabular numerals.",
  },
  whenToUse: {
    zh: [
      "需要在仪表盘或概览卡片中醒目展示单个数值指标时。",
      "需要展示带千分位分隔符、小数精度或前后缀单位的统计值时。",
      "需要倒计时（活动截止、验证码重发）或正计时（运行时长）时，使用 Statistic.Timer。",
    ],
    en: [
      "When highlighting key metrics on dashboards, summary cards, or report headers.",
      "When formatting values with group/decimal separators, fixed precision, prefixes, or suffixes.",
      "When tracking live countdowns or elapsed countups via Statistic.Timer.",
    ],
  },
  howToUse: {
    description: {
      zh: "通过 title 与 value 展示基础指标；使用 Statistic.Timer 渲染实时倒计时或正计时。",
      en: "Pass title and value for numeric KPIs, or use Statistic.Timer for countdown and countup clocks.",
    },
    code: `import { Statistic } from "@s-design/sui";

export function App() {
  return <Statistic title="Active Users" value={112893} />;
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基础用法", en: "Basic Usage" },
      description: {
        zh: "展示等宽数字统计值，配合 precision 指定小数位数并自动应用千分位分隔。",
        en: "Displays tabular numerals with automatic thousand grouping and optional fixed decimal precision.",
      },
      code: `import { Button, Col, Row, Statistic } from "@s-design/sui";

export function BasicStatisticDemo() {
  return (
    <Row gutter={[24, 16]}>
      <Col xs={24} sm={8}>
        <Statistic title="Active Users" value={112893} />
      </Col>
      <Col xs={24} sm={8}>
        <Statistic title="Account Balance (CNY)" value={112893.4} precision={2} />
      </Col>
      <Col xs={24} sm={8}>
        <Statistic title="Monthly Requests" value={4892105} />
        <Button style={{ "margin-top": "12px" }} type="primary" size="small">
          Recharge
        </Button>
      </Col>
    </Row>
  );
}`,
      render: () => (
        <Row gutter={[24, 16]}>
          <Col xs={24} sm={8}>
            <Statistic title={t("活跃用户", "Active Users")} value={112893} />
          </Col>
          <Col xs={24} sm={8}>
            <Statistic
              title={t("账户余额 (CNY)", "Account Balance (CNY)")}
              value={112893.4}
              precision={2}
            />
          </Col>
          <Col xs={24} sm={8}>
            <Statistic title={t("月度请求量", "Monthly Requests")} value={4892105} />
            <Button
              style={{ "margin-top": "12px" }}
              type="primary"
              size="small"
              onClick={() => message.info(t("跳转充值页面", "Opening recharge dialog"))}
            >
              {t("立即充值", "Recharge")}
            </Button>
          </Col>
        </Row>
      ),
    },
    {
      id: "formatting",
      title: { zh: "精度与分隔符", en: "Precision & Separators" },
      description: {
        zh: "通过 precision、groupSeparator 与 decimalSeparator 适配不同地区的数字格式（如欧美与空格分隔）。",
        en: "Adapt numeric display to regional conventions with precision, groupSeparator, and decimalSeparator.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, InputNumber, Segmented, Statistic, Typography } from "@s-design/sui";

export function FormattingStatisticDemo() {
  const [precision, setPrecision] = createSignal(2);
  const [localeMode, setLocaleMode] = createSignal("us");

  const separators = () => {
    if (localeMode() === "eu") return { group: ".", decimal: "," };
    if (localeMode() === "space") return { group: " ", decimal: "." };
    return { group: ",", decimal: "." };
  };

  return (
    <Flex vertical gap="middle">
      <Statistic
        title="Net Settlement"
        value={1234567.8912}
        precision={precision()}
        groupSeparator={separators().group}
        decimalSeparator={separators().decimal}
      />
      <Flex align="center" gap="middle" wrap>
        <Segmented
          value={localeMode()}
          onChange={(v) => setLocaleMode(String(v))}
          options={[
            { label: "US (1,234.56)", value: "us" },
            { label: "EU (1.234,56)", value: "eu" },
            { label: "Space (1 234.56)", value: "space" },
          ]}
        />
        <Flex align="center" gap="small">
          <Typography.Text type="secondary">precision:</Typography.Text>
          <InputNumber
            min={0}
            max={4}
            value={precision()}
            onChange={(v) => setPrecision(typeof v === "number" ? v : 0)}
            style={{ width: "80px" }}
          />
        </Flex>
      </Flex>
    </Flex>
  );
}`,
      render: () => {
        const [precision, setPrecision] = createSignal(2);
        const [localeMode, setLocaleMode] = createSignal("us");
        const separators = () => {
          if (localeMode() === "eu") return { group: ".", decimal: "," };
          if (localeMode() === "space") return { group: " ", decimal: "." };
          return { group: ",", decimal: "." };
        };
        return (
          <Flex vertical gap="middle">
            <Statistic
              title={t("净结算金额", "Net Settlement")}
              value={1234567.8912}
              precision={precision()}
              groupSeparator={separators().group}
              decimalSeparator={separators().decimal}
            />
            <Flex align="center" gap="middle" wrap>
              <Segmented
                value={localeMode()}
                onChange={(v) => setLocaleMode(String(v))}
                options={[
                  { label: "US (1,234.56)", value: "us" },
                  { label: "EU (1.234,56)", value: "eu" },
                  { label: "Space (1 234.56)", value: "space" },
                ]}
              />
              <Flex align="center" gap="small">
                <Typography.Text type="secondary">precision:</Typography.Text>
                <InputNumber
                  min={0}
                  max={4}
                  value={precision()}
                  onChange={(v) => setPrecision(typeof v === "number" ? v : 0)}
                  style={{ width: "80px" }}
                />
              </Flex>
            </Flex>
          </Flex>
        );
      },
    },
    {
      id: "prefix-suffix",
      title: { zh: "单位与卡片组合", en: "Prefix, Suffix & Cards" },
      description: {
        zh: "通过 prefix、suffix 与 valueStyle 在统计卡片中搭配图标与状态色。",
        en: "Pair icons, units, and semantic value colors inside cards using prefix, suffix, and valueStyle.",
      },
      code: `import { Card, Col, Row, Statistic } from "@s-design/sui";
import { ArrowUpIcon, CheckCircleIcon, SparklesIcon } from "@icons";

export function CardStatisticDemo() {
  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={8}>
        <Card>
          <Statistic
            title="Conversion Rate"
            value={11.28}
            precision={2}
            valueStyle={{ color: "var(--s-success)" }}
            prefix={<ArrowUpIcon />}
            suffix="%"
          />
        </Card>
      </Col>
      <Col xs={24} sm={8}>
        <Card>
          <Statistic
            title="SLA Uptime"
            value={99.98}
            precision={2}
            valueStyle={{ color: "var(--s-primary)" }}
            prefix={<CheckCircleIcon />}
            suffix="%"
          />
        </Card>
      </Col>
      <Col xs={24} sm={8}>
        <Card>
          <Statistic
            title="AI Credits"
            value={93}
            prefix={<SparklesIcon />}
            suffix="/ 100"
          />
        </Card>
      </Col>
    </Row>
  );
}`,
      render: () => (
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic
                title={t("转化率增长", "Conversion Rate")}
                value={11.28}
                precision={2}
                valueStyle={{ color: "var(--s-success)" }}
                prefix={<ArrowUpIcon />}
                suffix="%"
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic
                title={t("SLA 可用性", "SLA Uptime")}
                value={99.98}
                precision={2}
                valueStyle={{ color: "var(--s-primary)" }}
                prefix={<CheckCircleIcon />}
                suffix="%"
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic
                title={t("AI 额度", "AI Credits")}
                value={93}
                prefix={<SparklesIcon />}
                suffix="/ 100"
              />
            </Card>
          </Col>
        </Row>
      ),
    },
    {
      id: "loading",
      title: { zh: "加载占位骨架屏", en: "Loading Skeleton" },
      description: {
        zh: "设置 loading={true} 时渲染单行激活态 Skeleton 占位，避免异步拉取数据时出现版式抖动。",
        en: "Set loading={true} to show an active single-row Skeleton placeholder while metrics load.",
      },
      code: `import { createSignal } from "solid-js";
import { Col, Flex, Row, Statistic, Switch, Typography } from "@s-design/sui";

export function LoadingStatisticDemo() {
  const [loading, setLoading] = createSignal(true);

  return (
    <Flex vertical gap="middle">
      <Flex align="center" gap="small">
        <Switch checked={loading()} onChange={setLoading} />
        <Typography.Text>loading</Typography.Text>
      </Flex>
      <Row gutter={[24, 16]}>
        <Col xs={24} sm={12}>
          <Statistic title="Active Users" value={112893} loading={loading()} />
        </Col>
        <Col xs={24} sm={12}>
          <Statistic title="Account Balance (CNY)" value={112893.4} precision={2} loading={loading()} />
        </Col>
      </Row>
    </Flex>
  );
}`,
      render: () => {
        const [loading, setLoading] = createSignal(true);
        return (
          <Flex vertical gap="middle">
            <Flex align="center" gap="small">
              <Switch checked={loading()} onChange={setLoading} />
              <Typography.Text>loading</Typography.Text>
            </Flex>
            <Row gutter={[24, 16]}>
              <Col xs={24} sm={12}>
                <Statistic
                  title={t("活跃用户", "Active Users")}
                  value={112893}
                  loading={loading()}
                />
              </Col>
              <Col xs={24} sm={12}>
                <Statistic
                  title={t("账户余额 (CNY)", "Account Balance (CNY)")}
                  value={112893.4}
                  precision={2}
                  loading={loading()}
                />
              </Col>
            </Row>
          </Flex>
        );
      },
    },
    {
      id: "custom-formatter",
      title: { zh: "自定义 formatter", en: "Custom Formatter" },
      description: {
        zh: "通过 formatter 完全自定义数值呈现方式，例如紧凑单位缩写或内联徽标。",
        en: "Use formatter to completely customize how the value renders, such as compact notation or inline status tags.",
      },
      code: `import { Col, Row, Space, Statistic, Tag } from "@s-design/sui";

const formatCompact = (val: string | number) => {
  const num = Number(val);
  if (!Number.isFinite(num)) return String(val);
  if (num >= 1_000_000) return \`\${(num / 1_000_000).toFixed(2)}M\`;
  if (num >= 1_000) return \`\${(num / 1_000).toFixed(1)}K\`;
  return String(num);
};

export function FormatterStatisticDemo() {
  return (
    <Row gutter={[24, 16]}>
      <Col xs={24} sm={12}>
        <Statistic title="Weekly Downloads" value={128450} formatter={formatCompact} />
      </Col>
      <Col xs={24} sm={12}>
        <Statistic
          title="Build Health"
          value={98.4}
          formatter={(val) => (
            <Space size={8} align="center">
              <span>{val}%</span>
              <Tag color="success">Passing</Tag>
            </Space>
          )}
        />
      </Col>
    </Row>
  );
}`,
      render: () => {
        return (
          <Row gutter={[24, 16]}>
            <Col xs={24} sm={12}>
              <Statistic
                title={t("周下载量", "Weekly Downloads")}
                value={128450}
                formatter={formatCompact}
              />
            </Col>
            <Col xs={24} sm={12}>
              <Statistic
                title={t("构建健康度", "Build Health")}
                value={98.4}
                formatter={(val) => (
                  <Space size={8} align="center">
                    <span>{val}%</span>
                    <Tag color="success">{t("通过", "Passing")}</Tag>
                  </Space>
                )}
              />
            </Col>
          </Row>
        );
      },
    },
    {
      id: "timer",
      title: {
        zh: "倒计时与正计时（Statistic.Timer）",
        en: "Countdown & Countup (Statistic.Timer)",
      },
      description: {
        zh: 'Statistic.Timer 默认为 countdown 模式，支持 type="countup" 正计时、自定义 format（含毫秒 S 与转义字符 [text]）以及 onFinish 回调。同时保留 Statistic.Countdown 别名。',
        en: 'Statistic.Timer defaults to countdown mode and supports type="countup", custom format tokens (including S milliseconds and [escaped] text), and onFinish. Statistic.Countdown is also provided as an alias.',
      },
      code: `import { createSignal } from "solid-js";
import { Button, Col, Row, Statistic, message } from "@s-design/sui";

export function TimerStatisticDemo() {
  const [deadline, setDeadline] = createSignal(Date.now() + 1000 * 60 * 60 * 2 + 1000 * 30);
  const [shortDeadline, setShortDeadline] = createSignal(Date.now() + 10_000);
  const [startTime] = createSignal(Date.now() - 1000 * 60 * 15);

  return (
    <Row gutter={[24, 16]}>
      <Col xs={24} sm={8}>
        <Statistic.Timer type="countdown" title="Countdown" value={deadline()} />
      </Col>
      <Col xs={24} sm={8}>
        <Statistic.Timer
          type="countdown"
          title="Millisecond Precision"
          value={shortDeadline()}
          format="HH:mm:ss:SSS"
          onFinish={() => message.success("Countdown finished!")}
        />
        <Button
          size="small"
          style={{ "margin-top": "8px" }}
          onClick={() => {
            setDeadline(Date.now() + 1000 * 60 * 60 * 2 + 1000 * 30);
            setShortDeadline(Date.now() + 10_000);
          }}
        >
          Reset 10s
        </Button>
      </Col>
      <Col xs={24} sm={8}>
        <Statistic.Timer
          type="countup"
          title="Session Elapsed"
          value={startTime()}
          format="D [d] HH:mm:ss"
        />
      </Col>
    </Row>
  );
}`,
      render: () => {
        const [deadline, setDeadline] = createSignal(Date.now() + 1000 * 60 * 60 * 2 + 1000 * 30);
        const [shortDeadline, setShortDeadline] = createSignal(Date.now() + 10_000);
        const [startTime] = createSignal(Date.now() - 1000 * 60 * 15);

        return (
          <Row gutter={[24, 16]}>
            <Col xs={24} sm={8}>
              <Statistic.Timer
                type="countdown"
                title={t("常规倒计时", "Countdown")}
                value={deadline()}
              />
            </Col>
            <Col xs={24} sm={8}>
              <Statistic.Timer
                type="countdown"
                title={t("毫秒精度倒计时", "Millisecond Precision")}
                value={shortDeadline()}
                format="HH:mm:ss:SSS"
                onFinish={() => message.success(t("倒计时结束！", "Countdown finished!"))}
              />
              <Button
                size="small"
                style={{ "margin-top": "8px" }}
                onClick={() => {
                  setDeadline(Date.now() + 1000 * 60 * 60 * 2 + 1000 * 30);
                  setShortDeadline(Date.now() + 10_000);
                }}
              >
                {t("重置 10 秒", "Reset 10s")}
              </Button>
            </Col>
            <Col xs={24} sm={8}>
              <Statistic.Timer
                type="countup"
                title={t("会话已运行（正计时）", "Session Elapsed (Countup)")}
                value={startTime()}
                format="D [d] HH:mm:ss"
              />
            </Col>
          </Row>
        );
      },
    },
    {
      id: "unit",
      title: { zh: "单位", en: "Unit" },
      description: {
        zh: "通过 prefix 和 suffix 添加前缀图标和后缀单位。",
        en: "Add prefix icons and suffix units with prefix and suffix props.",
      },
      code: `import { Col, Row, Statistic } from "@s-design/sui";
import { CheckCircleIcon } from "@icons";

export function StatisticUnitDemo() {
  return (
    <Row gutter={16}>
      <Col span={12}>
        <Statistic title="Feedback" value={1128} prefix={<CheckCircleIcon size={16} />} />
      </Col>
      <Col span={12}>
        <Statistic title="Unmerged" value={93} suffix="/ 100" />
      </Col>
    </Row>
  );
}`,
      render: () => (
        <Row gutter={16}>
          <Col span={12}>
            <Statistic
              title={t("好评反馈", "Feedback")}
              value={1128}
              prefix={<CheckCircleIcon size={16} />}
            />
          </Col>
          <Col span={12}>
            <Statistic title={t("待合并", "Unmerged")} value={93} suffix="/ 100" />
          </Col>
        </Row>
      ),
    },
    {
      id: "card",
      title: { zh: "在卡片中使用", en: "In Card" },
      description: {
        zh: "在卡片中展示统计数值与涨跌趋势。",
        en: "Display statistic metrics inside cards with trend styling.",
      },
      code: `import { Card, Col, Row, Statistic } from "@s-design/sui";
import { ArrowUpIcon } from "@icons";

export function StatisticCardDemo() {
  return (
    <Row gutter={16}>
      <Col span={12}>
        <Card>
          <Statistic
            title="Active"
            value={11.28}
            precision={2}
            valueStyle={{ color: "#3f8600" }}
            prefix={<ArrowUpIcon size={14} />}
            suffix="%"
          />
        </Card>
      </Col>
      <Col span={12}>
        <Card>
          <Statistic
            title="Idle"
            value={9.3}
            precision={2}
            valueStyle={{ color: "#cf1322" }}
            prefix={<ArrowUpIcon size={14} style={{ transform: "rotate(180deg)" }} />}
            suffix="%"
          />
        </Card>
      </Col>
    </Row>
  );
}`,
      render: () => (
        <Row gutter={16}>
          <Col span={12}>
            <Card>
              <Statistic
                title={t("活跃", "Active")}
                value={11.28}
                precision={2}
                valueStyle={{ color: "#3f8600" }}
                prefix={<ArrowUpIcon size={14} />}
                suffix="%"
              />
            </Card>
          </Col>
          <Col span={12}>
            <Card>
              <Statistic
                title={t("闲置", "Idle")}
                value={9.3}
                precision={2}
                valueStyle={{ color: "#cf1322" }}
                prefix={<ArrowUpIcon size={14} style={{ transform: "rotate(180deg)" }} />}
                suffix="%"
              />
            </Card>
          </Col>
        </Row>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义化样式", en: "Custom Semantic Styling" },
      description: {
        zh: "通过 classes 与 styles（对象或函数）精细定制 Statistic 标题、内容与数值样式。",
        en: "Customize Statistic semantic slots using object or function classes and styles.",
      },
      code: `import { Space, Statistic } from "@s-design/sui";

export function StatisticStyleClassDemo() {
  return (
    <Space size="large">
      <Statistic
        title="Revenue"
        value={128930}
        prefix="$"
        styles={{
          root: { padding: "12px 16px", border: "1px solid #d9d9d9", "border-radius": "8px" },
          title: { color: "#1677ff", "font-weight": "600" },
          value: { "letter-spacing": "0.5px" },
        }}
      />
      <Statistic
        title="Growth"
        value={18.6}
        suffix="%"
        styles={({ props }) => ({
          content: { color: Number(props.value) > 10 ? "#3f8600" : "#cf1322" },
        })}
      />
    </Space>
  );
}`,
      render: () => (
        <Space size="large">
          <Statistic
            title={t("营收", "Revenue")}
            value={128930}
            prefix="$"
            styles={{
              root: { padding: "12px 16px", border: "1px solid #d9d9d9", "border-radius": "8px" },
              title: { color: "#1677ff", "font-weight": "600" },
              value: { "letter-spacing": "0.5px" },
            }}
          />
          <Statistic
            title={t("增长率", "Growth")}
            value={18.6}
            suffix="%"
            styles={({ props }) => ({
              content: { color: Number(props.value) > 10 ? "#3f8600" : "#cf1322" },
            })}
          />
        </Space>
      ),
    },
  ],
  props: [
    {
      name: "title",
      description: { zh: "数值标题", en: "Display title above the numeric value" },
      type: "JSX.Element",
    },
    {
      name: "value",
      description: { zh: "数值内容", en: "Numeric or string value to display" },
      type: "string | number",
      default: "0",
    },
    {
      name: "valueStyle",
      description: {
        zh: "数值内容容器（content 插槽）的内联样式",
        en: "Inline styles applied to the content slot",
      },
      type: "JSX.CSSProperties",
    },
    {
      name: "precision",
      description: {
        zh: "小数位数（按截断补零处理，非四舍五入）",
        en: "Decimal places (pads with zeros and truncates; does not round)",
      },
      type: "number",
    },
    {
      name: "decimalSeparator",
      description: { zh: "小数点分隔符", en: "Decimal point separator" },
      type: "string",
      default: '"."',
    },
    {
      name: "groupSeparator",
      description: { zh: "千分位分隔符", en: "Thousands grouping separator" },
      type: "string",
      default: '","',
    },
    {
      name: "prefix",
      description: { zh: "数值前缀内容", en: "Content displayed before the value" },
      type: "JSX.Element",
    },
    {
      name: "suffix",
      description: { zh: "数值后缀内容", en: "Content displayed after the value" },
      type: "JSX.Element",
    },
    {
      name: "loading",
      description: { zh: "是否显示加载骨架屏", en: "Show a skeleton placeholder" },
      type: "boolean",
      default: "false",
    },
    {
      name: "formatter",
      description: {
        zh: "自定义数值展示函数",
        en: "Custom value renderer overriding default numeric formatting",
      },
      type: "(value: string | number) => JSX.Element",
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
      type: "SemanticClassNames<StatisticSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style map" },
      type: "SemanticStyles<StatisticSlots>",
    },
  ],
  extraTables: [
    {
      id: "statistic-timer-props",
      title: {
        zh: "Statistic.Timer / Statistic.Countdown",
        en: "Statistic.Timer / Statistic.Countdown",
      },
      description: {
        zh: '继承除 value 外的全部 StatisticProps；Statistic.Countdown 是默认 type="countdown" 的兼容包装。',
        en: 'Inherits all StatisticProps except value. Statistic.Countdown wraps Statistic.Timer with default type="countdown".',
      },
      props: [
        {
          name: "type",
          description: { zh: "计时方向", en: "Timer direction" },
          type: '"countdown" | "countup"',
          default: '"countdown"',
        },
        {
          name: "value",
          description: {
            zh: "目标或起始时间（时间戳、日期字符串或 Date 实例，省略时取 Date.now()）",
            en: "Target/start time as timestamp, date string, or Date (defaults to Date.now())",
          },
          type: "number | string | Date",
        },
        {
          name: "format",
          description: {
            zh: "时间格式占位符，支持 Y/M/D/H/m/s/S 与 [转义文本]",
            en: "Duration format tokens: Y/M/D/H/m/s/S and [escaped text]",
          },
          type: "string",
          default: '"HH:mm:ss"',
        },
        {
          name: "onChange",
          description: {
            zh: "每次刷新时触发，返回剩余或已过去的毫秒数",
            en: "Callback invoked on every tick with remaining or elapsed milliseconds",
          },
          type: "(value: number) => void",
        },
        {
          name: "onFinish",
          description: {
            zh: "仅 countdown 模式下到达目标时间后触发一次",
            en: "Callback fired once when countdown reaches zero",
          },
          type: "() => void",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "最外层容器元素（.s-statistic）", en: "Outer container (.s-statistic)" },
    },
    {
      slot: "header",
      description: {
        zh: "标题区域外层容器（.s-statistic-header）",
        en: "Header wrapper around title (.s-statistic-header)",
      },
    },
    {
      slot: "title",
      description: {
        zh: "标题文字元素（.s-statistic-title）",
        en: "Title element (.s-statistic-title)",
      },
    },
    {
      slot: "content",
      description: {
        zh: "前缀、数值与后缀的共同容器（.s-statistic-content）",
        en: "Wrapper for prefix, value, and suffix (.s-statistic-content)",
      },
    },
    {
      slot: "prefix",
      description: {
        zh: "前缀元素（.s-statistic-content-prefix）",
        en: "Prefix wrapper (.s-statistic-content-prefix)",
      },
    },
    {
      slot: "value",
      description: {
        zh: "数值元素（.s-statistic-content-value）",
        en: "Value wrapper (.s-statistic-content-value)",
      },
    },
    {
      slot: "suffix",
      description: {
        zh: "后缀元素（.s-statistic-content-suffix）",
        en: "Suffix wrapper (.s-statistic-content-suffix)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-color-text-secondary",
      description: { zh: "统计标题文字颜色", en: "Statistic title text color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.65)",
    },
    {
      name: "--s-color-text",
      description: { zh: "统计数值文字颜色", en: "Statistic value text color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.88)",
    },
    {
      name: "--s-font-size",
      description: { zh: "统计标题字号", en: "Statistic title font size" },
      type: "size",
      default: "14px",
    },
    {
      name: "--s-line-height",
      description: { zh: "统计标题行高", en: "Statistic title line height" },
      type: "number",
      default: "1.5714285714",
    },
    {
      name: "--s-font-sans",
      description: {
        zh: "统计数值字体族（配合 tabular-nums 等宽对齐）",
        en: "Statistic value font family (with tabular-nums)",
      },
      type: "string",
      default:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    },
  ],
  faq: [
    {
      question: {
        zh: "precision={2} 会对多余小数四舍五入吗？",
        en: "Does precision={2} round extra decimal digits?",
      },
      answer: {
        zh: '不会。内置格式化函数执行 padEnd(p, "0").slice(0, p) 截断与补零，避免浮点舍入误差；若需要银行家舍入或四舍五入，请在传入前处理或使用 formatter。',
        en: "No. Default numeric formatting pads with zeros and slices to precision characters. Round the number before passing or use formatter if rounding is required.",
      },
    },
    {
      question: {
        zh: "Statistic.Timer 的刷新频率是多少？",
        en: "How frequently does Statistic.Timer tick?",
      },
      answer: {
        zh: "format 包含 S（毫秒占位符）时按约 30fps（1000 / 30 ms）刷新；其余情况按 1000ms 刷新，组件卸载时自动清理定时器。",
        en: "When format contains S (milliseconds), it updates at ~30fps (1000 / 30 ms); otherwise it ticks every 1000ms and clears the interval on unmount.",
      },
    },
    {
      question: {
        zh: "为什么值在 RTL 布局下仍从左到右显示？",
        en: "Why does the numeric value remain left-to-right in RTL mode?",
      },
      answer: {
        zh: "样式对 .s-statistic-content-value 显式设置了 direction: ltr，防止负号和千分位在阿拉伯语等 RTL 环境中错位。",
        en: ".s-statistic-content-value sets direction: ltr explicitly so minus signs and decimal separators never reorder in RTL layouts.",
      },
    },
  ],
};
