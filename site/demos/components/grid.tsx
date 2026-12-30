import { createSignal } from "solid-js";
import { Col, Divider, Flex, Row, Segmented, Slider, Tag, useBreakpoint } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const gridBox = (alt = false) => ({
  padding: "10px 6px",
  "text-align": "center" as const,
  "border-radius": "var(--s-radius-sm)",
  background: alt ? "var(--s-primary)" : "var(--s-primary-bg)",
  color: alt ? "var(--s-primary-fg)" : "var(--s-primary)",
  "font-size": "12.5px",
  "font-weight": 500,
});

export const gridDoc: ComponentDoc = {
  name: "Grid",
  slug: "grid",
  category: "layout",
  importName: "Row",
  subComponents: ["Row", "Col"],
  title: { zh: "栅格", en: "Grid" },
  description: {
    zh: "基于 24 列 Flexbox 的响应式栅格系统，支持间隔、偏移、推拉排序、flex 排版、xxxl 超大屏断点与 useBreakpoint Hook。",
    en: "24-column responsive Flexbox grid supporting gutters, offsets, push/pull/order, flex sizing, xxxl breakpoint, and useBreakpoint.",
  },
  whenToUse: {
    zh: [
      "需要构建规整的多列页面、表单或仪表盘布局时。",
      "需要针对不同视口断点（xs–xxxl）动态调整列宽与间距时。",
    ],
    en: [
      "When structuring multi-column pages, forms, or dashboards.",
      "When columns and gutters should adapt across xs–xxxl breakpoints.",
    ],
  },
  howToUse: {
    description: {
      zh: "通过 Row 包裹 Col 使用 24 等分栅格；通过 gutter 控制列间距与行间距。",
      en: "Wrap Col elements in Row to build 24-column layouts with responsive gutter support.",
    },
    code: `import { Col, Row } from "@s-design/sui";

export function App() {
  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} md={12} lg={8}>Col 1</Col>
      <Col xs={24} md={12} lg={8}>Col 2</Col>
      <Col xs={24} md={24} lg={8}>Col 3</Col>
    </Row>
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基础栅格", en: "Basic Grid" },
      description: {
        zh: "从堆叠到水平的单一一组栅格。",
        en: "Create basic 24-column horizontal grid rows.",
      },
      code: `import { Col, Flex, Row } from "@s-design/sui";

export function BasicGridDemo() {
  return (
    <Flex vertical gap="small">
      <Row><Col span={24}>col</Col></Row>
      <Row><Col span={12}>col-12</Col><Col span={12}>col-12</Col></Row>
      <Row><Col span={8}>col-8</Col><Col span={8}>col-8</Col><Col span={8}>col-8</Col></Row>
      <Row><Col span={6}>col-6</Col><Col span={6}>col-6</Col><Col span={6}>col-6</Col><Col span={6}>col-6</Col></Row>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Row>
            <Col span={24}>
              <div style={gridBox(true)}>col</div>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <div style={gridBox(false)}>col-12</div>
            </Col>
            <Col span={12}>
              <div style={gridBox(true)}>col-12</div>
            </Col>
          </Row>
          <Row>
            <Col span={8}>
              <div style={gridBox(true)}>col-8</div>
            </Col>
            <Col span={8}>
              <div style={gridBox(false)}>col-8</div>
            </Col>
            <Col span={8}>
              <div style={gridBox(true)}>col-8</div>
            </Col>
          </Row>
          <Row>
            <Col span={6}>
              <div style={gridBox(false)}>col-6</div>
            </Col>
            <Col span={6}>
              <div style={gridBox(true)}>col-6</div>
            </Col>
            <Col span={6}>
              <div style={gridBox(false)}>col-6</div>
            </Col>
            <Col span={6}>
              <div style={gridBox(true)}>col-6</div>
            </Col>
          </Row>
        </Flex>
      ),
    },
    {
      id: "gutter",
      title: { zh: "区块间隔", en: "Grid Gutter" },
      description: {
        zh: "gutter 支持数字、CSS 单位字符串、响应式对象或 [水平, 垂直] 数组。",
        en: "Use gutter with numbers, CSS strings, breakpoint objects, or [horizontal, vertical] tuples.",
      },
      code: `import { Col, Row } from "@s-design/sui";

export function GutterGridDemo() {
  return (
    <Row gutter={[16, 16]}>
      <Col span={6}>col-6</Col>
      <Col span={6}>col-6</Col>
      <Col span={6}>col-6</Col>
      <Col span={6}>col-6</Col>
      <Col span={6}>col-6</Col>
      <Col span={6}>col-6</Col>
      <Col span={6}>col-6</Col>
      <Col span={6}>col-6</Col>
    </Row>
  );
}`,
      render: () => (
        <Row gutter={[16, 16]}>
          {Array.from({ length: 8 }, (_, i) => (
            <Col span={6}>
              <div style={gridBox(i % 2 === 0)}>col-6</div>
            </Col>
          ))}
        </Row>
      ),
    },
    {
      id: "offset",
      title: { zh: "左右偏移", en: "Column offset" },
      description: {
        zh: "使用 offset 将列向右侧偏置指定栅格数。",
        en: "Shift columns to the right using offset.",
      },
      code: `import { Col, Flex, Row } from "@s-design/sui";

export function OffsetGridDemo() {
  return (
    <Flex vertical gap="small">
      <Row><Col span={8}>col-8</Col><Col span={8} offset={8}>col-8 offset-8</Col></Row>
      <Row><Col span={6} offset={6}>col-6 offset-6</Col><Col span={6} offset={6}>col-6 offset-6</Col></Row>
      <Row><Col span={12} offset={6}>col-12 offset-6</Col></Row>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Row>
            <Col span={8}>
              <div style={gridBox(true)}>col-8</div>
            </Col>
            <Col span={8} offset={8}>
              <div style={gridBox(false)}>col-8 offset-8</div>
            </Col>
          </Row>
          <Row>
            <Col span={6} offset={6}>
              <div style={gridBox(true)}>col-6 offset-6</div>
            </Col>
            <Col span={6} offset={6}>
              <div style={gridBox(false)}>col-6 offset-6</div>
            </Col>
          </Row>
          <Row>
            <Col span={12} offset={6}>
              <div style={gridBox(true)}>col-12 offset-6</div>
            </Col>
          </Row>
        </Flex>
      ),
    },
    {
      id: "sort",
      title: { zh: "栅格排序", en: "Grid sort" },
      description: {
        zh: "通过 push 和 pull 改变列的视觉排列顺序。",
        en: "Reorder columns visually using push and pull.",
      },
      code: `import { Col, Row } from "@s-design/sui";

export function SortGridDemo() {
  return (
    <Row>
      <Col span={18} push={6}>col-18 col-push-6</Col>
      <Col span={6} pull={18}>col-6 col-pull-18</Col>
    </Row>
  );
}`,
      render: () => (
        <Row>
          <Col span={18} push={6}>
            <div style={gridBox(true)}>col-18 col-push-6</div>
          </Col>
          <Col span={6} pull={18}>
            <div style={gridBox(false)}>col-6 col-pull-18</div>
          </Col>
        </Row>
      ),
    },
    {
      id: "flex",
      title: { zh: "排版", en: "Typesetting" },
      description: {
        zh: "通过 Row 的 justify 属性控制子元素水平分布。",
        en: "Distribute columns horizontally with Row justify.",
      },
      code: `import { Col, Divider, Row } from "@s-design/sui";

export function FlexGridDemo() {
  return (
    <div>
      <Divider titlePlacement="start">sub-element align center</Divider>
      <Row justify="center" gutter={8}>
        <Col span={4}>col-4</Col><Col span={4}>col-4</Col><Col span={4}>col-4</Col>
      </Row>
      <Divider titlePlacement="start">sub-element space-between</Divider>
      <Row justify="space-between" gutter={8}>
        <Col span={4}>col-4</Col><Col span={4}>col-4</Col><Col span={4}>col-4</Col>
      </Row>
    </div>
  );
}`,
      render: () => (
        <div>
          <Divider titlePlacement="start" size="small" plain>
            center
          </Divider>
          <Row justify="center" gutter={8}>
            <Col span={4}>
              <div style={gridBox(true)}>col-4</div>
            </Col>
            <Col span={4}>
              <div style={gridBox(false)}>col-4</div>
            </Col>
            <Col span={4}>
              <div style={gridBox(true)}>col-4</div>
            </Col>
          </Row>
          <Divider titlePlacement="start" size="small" plain>
            space-between
          </Divider>
          <Row justify="space-between" gutter={8}>
            <Col span={4}>
              <div style={gridBox(true)}>col-4</div>
            </Col>
            <Col span={4}>
              <div style={gridBox(false)}>col-4</div>
            </Col>
            <Col span={4}>
              <div style={gridBox(true)}>col-4</div>
            </Col>
          </Row>
          <Divider titlePlacement="start" size="small" plain>
            space-evenly
          </Divider>
          <Row justify="space-evenly" gutter={8}>
            <Col span={4}>
              <div style={gridBox(true)}>col-4</div>
            </Col>
            <Col span={4}>
              <div style={gridBox(false)}>col-4</div>
            </Col>
            <Col span={4}>
              <div style={gridBox(true)}>col-4</div>
            </Col>
          </Row>
        </div>
      ),
    },
    {
      id: "flex-align",
      title: { zh: "对齐", en: "Alignment" },
      description: {
        zh: "通过 Row 的 align（top / middle / bottom / stretch）控制垂直对齐。",
        en: "Align columns vertically with Row align.",
      },
      code: `import { Col, Flex, Row } from "@s-design/sui";

export function FlexAlignGridDemo() {
  return (
    <Flex vertical gap="middle">
      {(["top", "middle", "bottom"] as const).map((align) => (
        <Row justify="space-around" align={align} gutter={8} style={{ background: "var(--s-color-fill-tertiary)", padding: "8px" }}>
          <Col span={4}><div style={{ height: "64px" }}>{align}</div></Col>
          <Col span={4}><div style={{ height: "36px" }}>36px</div></Col>
          <Col span={4}><div style={{ height: "80px" }}>80px</div></Col>
        </Row>
      ))}
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          {(["top", "middle", "bottom"] as const).map((align) => (
            <Row
              justify="space-around"
              align={align}
              gutter={8}
              style={{
                background: "var(--s-color-fill-tertiary)",
                padding: "8px",
                "border-radius": "6px",
              }}
            >
              <Col span={4}>
                <div
                  style={{
                    ...gridBox(true),
                    height: "60px",
                    display: "flex",
                    "align-items": "center",
                    "justify-content": "center",
                  }}
                >
                  {align}
                </div>
              </Col>
              <Col span={4}>
                <div style={{ ...gridBox(false), height: "36px" }}>36px</div>
              </Col>
              <Col span={4}>
                <div style={{ ...gridBox(true), height: "76px" }}>76px</div>
              </Col>
            </Row>
          ))}
        </Flex>
      ),
    },
    {
      id: "flex-order",
      title: { zh: "排序", en: "Order" },
      description: {
        zh: "通过 order 来改变元素的排序。",
        en: "Change column display order with order.",
      },
      code: `import { Col, Row } from "@s-design/sui";

export function FlexOrderGridDemo() {
  return (
    <Row gutter={8}>
      <Col span={6} order={4}>1 col-order-4</Col>
      <Col span={6} order={3}>2 col-order-3</Col>
      <Col span={6} order={2}>3 col-order-2</Col>
      <Col span={6} order={1}>4 col-order-1</Col>
    </Row>
  );
}`,
      render: () => (
        <Row gutter={8}>
          <Col span={6} order={4}>
            <div style={gridBox(false)}>1 (order 4)</div>
          </Col>
          <Col span={6} order={3}>
            <div style={gridBox(true)}>2 (order 3)</div>
          </Col>
          <Col span={6} order={2}>
            <div style={gridBox(false)}>3 (order 2)</div>
          </Col>
          <Col span={6} order={1}>
            <div style={gridBox(true)}>4 (order 1)</div>
          </Col>
        </Row>
      ),
    },
    {
      id: "flex-stretch",
      title: { zh: "Flex 填充", en: "Flex Stretch" },
      description: {
        zh: "Col 提供 flex 属性以支持填充排版（数字、百分比或 CSS 值）。",
        en: "Use Col flex for flexible column proportions and fixed pixel columns.",
      },
      code: `import { Col, Flex, Row } from "@s-design/sui";

export function FlexStretchDemo() {
  return (
    <Flex vertical gap="small">
      <Row gutter={8}><Col flex={2}>2 / 5</Col><Col flex={3}>3 / 5</Col></Row>
      <Row gutter={8}><Col flex="100px">100px</Col><Col flex="auto">Fill Rest</Col></Row>
      <Row gutter={8}><Col flex="1 1 200px">1 1 200px</Col><Col flex="0 1 180px">0 1 180px</Col></Row>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Row gutter={8}>
            <Col flex={2}>
              <div style={gridBox(true)}>2 / 5</div>
            </Col>
            <Col flex={3}>
              <div style={gridBox(false)}>3 / 5</div>
            </Col>
          </Row>
          <Row gutter={8}>
            <Col flex="100px">
              <div style={gridBox(false)}>100px</div>
            </Col>
            <Col flex="auto">
              <div style={gridBox(true)}>Fill Rest</div>
            </Col>
          </Row>
          <Row gutter={8}>
            <Col flex="1 1 200px">
              <div style={gridBox(true)}>1 1 200px</div>
            </Col>
            <Col flex="0 1 180px">
              <div style={gridBox(false)}>0 1 180px</div>
            </Col>
          </Row>
        </Flex>
      ),
    },
    {
      id: "responsive",
      title: { zh: "响应式布局", en: "Responsive" },
      description: {
        zh: "预设 xs / sm / md / lg / xl / xxl / xxxl 七个响应尺寸。",
        en: "Preset xs, sm, md, lg, xl, xxl, and xxxl responsive breakpoints.",
      },
      code: `import { Col, Row } from "@s-design/sui";

export function ResponsiveGridDemo() {
  return (
    <Row gutter={[12, 12]}>
      <Col xs={24} sm={12} md={8} lg={6}>Col</Col>
      <Col xs={24} sm={12} md={8} lg={6}>Col</Col>
      <Col xs={24} sm={12} md={8} lg={6}>Col</Col>
      <Col xs={24} sm={12} md={8} lg={6}>Col</Col>
    </Row>
  );
}`,
      render: () => (
        <Row gutter={[12, 12]}>
          <Col xs={24} sm={12} md={8} lg={6}>
            <div style={gridBox(true)}>Col</div>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <div style={gridBox(false)}>Col</div>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <div style={gridBox(true)}>Col</div>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <div style={gridBox(false)}>Col</div>
          </Col>
        </Row>
      ),
    },
    {
      id: "responsive-flex",
      title: { zh: "Flex 响应式布局", en: "Responsive Flex" },
      description: {
        zh: "在断点对象内配置 flex 百分比实现自适应列数。",
        en: "Pass responsive flex values inside Col breakpoint objects.",
      },
      code: `import { Col, Row } from "@s-design/sui";

export function ResponsiveFlexDemo() {
  return (
    <Row gutter={[8, 8]}>
      {Array.from({ length: 10 }, (_, i) => (
        <Col xs={{ flex: "100%" }} sm={{ flex: "50%" }} md={{ flex: "40%" }} lg={{ flex: "20%" }}>
          Col {i + 1}
        </Col>
      ))}
    </Row>
  );
}`,
      render: () => (
        <Row gutter={[8, 8]}>
          {Array.from({ length: 10 }, (_, i) => (
            <Col
              xs={{ flex: "100%" }}
              sm={{ flex: "50%" }}
              md={{ flex: "40%" }}
              lg={{ flex: "20%" }}
            >
              <div style={gridBox(i % 2 === 0)}>Col {i + 1}</div>
            </Col>
          ))}
        </Row>
      ),
    },
    {
      id: "responsive-more",
      title: { zh: "其他属性的响应式", en: "More responsive" },
      description: {
        zh: "span / pull / push / offset / order 均可通过断点对象分别定义。",
        en: "Customize span, offset, order, pull, and push per breakpoint object.",
      },
      code: `import { Col, Row } from "@s-design/sui";

export function ResponsiveMoreDemo() {
  return (
    <Row gutter={[12, 12]}>
      <Col xs={{ span: 5, offset: 1 }} lg={{ span: 6, offset: 2 }}>Col 1</Col>
      <Col xs={{ span: 11, offset: 1 }} lg={{ span: 6, offset: 2 }}>Col 2</Col>
      <Col xs={{ span: 5, offset: 1 }} lg={{ span: 6, offset: 2 }}>Col 3</Col>
    </Row>
  );
}`,
      render: () => (
        <Row gutter={[12, 12]}>
          <Col xs={{ span: 5, offset: 1 }} lg={{ span: 6, offset: 2 }}>
            <div style={gridBox(true)}>Col 1</div>
          </Col>
          <Col xs={{ span: 11, offset: 1 }} lg={{ span: 6, offset: 2 }}>
            <div style={gridBox(false)}>Col 2</div>
          </Col>
          <Col xs={{ span: 5, offset: 1 }} lg={{ span: 6, offset: 2 }}>
            <div style={gridBox(true)}>Col 3</div>
          </Col>
        </Row>
      ),
    },
    {
      id: "playground",
      title: { zh: "栅格配置器", en: "Playground" },
      description: {
        zh: "实时调节水平/垂直间距与列数预览栅格效果。",
        en: "Interactively adjust horizontal/vertical gutters and column count.",
      },
      code: `import { createSignal } from "solid-js";
import { Col, Flex, Row, Segmented, Slider } from "@s-design/sui";

export function PlaygroundGridDemo() {
  const [gx, setGx] = createSignal(16);
  const [cols, setCols] = createSignal(4);
  return (
    <Flex vertical gap="middle">
      <Slider min={0} max={48} step={8} value={gx()} onChange={(v) => setGx(v as number)} />
      <Segmented value={String(cols())} onChange={(v) => setCols(Number(v))} options={["2", "3", "4", "6"]} />
      <Row gutter={[gx(), gx()]}>
        {Array.from({ length: cols() * 2 }, (_, i) => (
          <Col span={24 / cols()}>Column {i + 1}</Col>
        ))}
      </Row>
    </Flex>
  );
}`,
      render: () => {
        const [gx, setGx] = createSignal(16);
        const [cols, setCols] = createSignal(4);
        return (
          <Flex vertical gap="middle">
            <Flex gap="large" align="center" wrap>
              <div style={{ width: "200px" }}>
                <div style={{ "font-size": "12px", "margin-bottom": "4px" }}>Gutter: {gx()}px</div>
                <Slider
                  min={0}
                  max={48}
                  step={8}
                  value={gx()}
                  onChange={(v) => setGx(v as number)}
                />
              </div>
              <div>
                <div style={{ "font-size": "12px", "margin-bottom": "4px" }}>Columns:</div>
                <Segmented
                  value={String(cols())}
                  onChange={(v) => setCols(Number(v))}
                  options={["2", "3", "4", "6"]}
                />
              </div>
            </Flex>
            <Row gutter={[gx(), 12]}>
              {Array.from({ length: cols() * 2 }, (_, i) => (
                <Col span={24 / cols()}>
                  <div style={gridBox(i % 2 === 0)}>Column {i + 1}</div>
                </Col>
              ))}
            </Row>
          </Flex>
        );
      },
    },
    {
      id: "useBreakpoint",
      title: { zh: "useBreakpoint Hook", en: "useBreakpoint Hook" },
      description: {
        zh: "调用 useBreakpoint() 响应式获取当前窗口命中的断点映射。",
        en: "Use useBreakpoint() to reactively inspect matched viewport breakpoints.",
      },
      code: `import { Flex, Tag, useBreakpoint } from "@s-design/sui";

export function BreakpointHookDemo() {
  const screens = useBreakpoint();
  return (
    <Flex gap="small" wrap>
      {Object.entries(screens()).map(([bp, active]) => (
        <Tag color={active ? "blue" : "default"}>
          {bp}: {active ? "true" : "false"}
        </Tag>
      ))}
    </Flex>
  );
}`,
      render: () => {
        const screens = useBreakpoint();
        return (
          <Flex vertical gap="small">
            <div style={{ "font-size": "13px", color: "var(--s-color-text-secondary)" }}>
              {t("当前窗口断点状态：", "Current active breakpoints:")}
            </div>
            <Flex gap="small" wrap>
              {Object.entries(screens()).map(([bp, active]) => (
                <Tag color={active ? "blue" : "default"}>
                  {bp}: {String(Boolean(active))}
                </Tag>
              ))}
            </Flex>
          </Flex>
        );
      },
    },
  ],
  props: [
    {
      name: "gutter",
      description: {
        zh: "栅格间隔（数字、CSS 单位字符串、断点对象或 [水平, 垂直] 数组）",
        en: "Grid spacing (number, CSS string, breakpoint map, or [h, v] tuple)",
      },
      type: "Gutter | [Gutter, Gutter]",
      default: "0",
    },
    {
      name: "align",
      description: {
        zh: "垂直对齐方式（支持响应式对象）",
        en: "Vertical alignment (supports responsive map)",
      },
      type: "RowAlign | Partial<Record<Breakpoint, RowAlign>>",
      default: "'stretch'",
    },
    {
      name: "justify",
      description: {
        zh: "水平排列方式（支持响应式对象）",
        en: "Horizontal arrangement (supports responsive map)",
      },
      type: "RowJustify | Partial<Record<Breakpoint, RowJustify>>",
      default: "'start'",
    },
    {
      name: "wrap",
      description: { zh: "是否自动换行", en: "Allow columns to wrap" },
      type: "boolean",
      default: "true",
    },
  ],
  extraTables: [
    {
      id: "col-props",
      title: { zh: "Col 属性", en: "Col Props" },
      props: [
        {
          name: "span",
          description: {
            zh: "栅格占位格数（0 时隐藏）",
            en: "Number of cells to occupy (0 hides)",
          },
          type: "number",
        },
        {
          name: "offset",
          description: { zh: "栅格左侧间隔格数", en: "Cells to offset from the left" },
          type: "number",
          default: "0",
        },
        {
          name: "order",
          description: { zh: "栅格顺序", en: "Raster order" },
          type: "number",
          default: "0",
        },
        {
          name: "push",
          description: { zh: "栅格向右移动格数", en: "Cells to push right" },
          type: "number",
          default: "0",
        },
        {
          name: "pull",
          description: { zh: "栅格向左移动格数", en: "Cells to pull left" },
          type: "number",
          default: "0",
        },
        {
          name: "flex",
          description: { zh: "CSS flex 布局属性", en: "Flex layout value" },
          type: "string | number",
        },
        {
          name: "xs",
          description: { zh: "屏幕 < 576px 响应式栅格", en: "Responsive config for < 576px" },
          type: "number | ColSize",
        },
        {
          name: "sm",
          description: { zh: "屏幕 ≥ 576px 响应式栅格", en: "Responsive config for ≥ 576px" },
          type: "number | ColSize",
        },
        {
          name: "md",
          description: { zh: "屏幕 ≥ 768px 响应式栅格", en: "Responsive config for ≥ 768px" },
          type: "number | ColSize",
        },
        {
          name: "lg",
          description: { zh: "屏幕 ≥ 992px 响应式栅格", en: "Responsive config for ≥ 992px" },
          type: "number | ColSize",
        },
        {
          name: "xl",
          description: { zh: "屏幕 ≥ 1200px 响应式栅格", en: "Responsive config for ≥ 1200px" },
          type: "number | ColSize",
        },
        {
          name: "xxl",
          description: { zh: "屏幕 ≥ 1600px 响应式栅格", en: "Responsive config for ≥ 1600px" },
          type: "number | ColSize",
        },
        {
          name: "xxxl",
          description: { zh: "屏幕 ≥ 1920px 响应式栅格", en: "Responsive config for ≥ 1920px" },
          type: "number | ColSize",
        },
      ],
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "Row / Col 根容器", en: "Root Row/Col container" } },
  ],
  faq: [
    {
      question: {
        zh: "gutter 支持 CSS 字符串单位吗？",
        en: "Does gutter support CSS string units?",
      },
      answer: {
        zh: "支持，可以直接传 '1rem' 或 '16px'，内部通过 calc() 自动计算负边距与列内边距。",
        en: "Yes. Pass values like '1rem' or '16px' and Row/Col compute half-gutters using calc().",
      },
    },
  ],
};
