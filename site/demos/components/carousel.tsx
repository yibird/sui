import { createSignal } from "solid-js";
import {
  Button,
  Carousel,
  Flex,
  Segmented,
  Space,
  Switch,
  Tag,
  Typography,
  type CarouselRef,
  type DotPlacement,
} from "@s-design/sui";
import { ArrowLeftIcon, ArrowRightIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const SLIDE_STYLE = (bg: string, height = 160) => ({
  margin: "0",
  height: `${height}px`,
  color: "#ffffff",
  "line-height": `${height}px`,
  "text-align": "center" as const,
  background: bg,
  "font-size": "20px",
  "font-weight": 600,
  "border-radius": "8px",
});

export const carouselDoc: ComponentDoc = {
  name: "Carousel",
  slug: "carousel",
  category: "display",
  importName: "Carousel",
  title: { zh: "走马灯", en: "Carousel" },
  description: {
    zh: "一组轮播的内容区域，支持横向滚动与渐隐切换、自动播放进度条、箭头控制、拖拽滑动、自适应高度及命令式 ref 跳转。",
    en: "Rotating content showcase supporting scrollx/fade transitions, autoplay progress dots, arrow controls, pointer dragging, adaptive height, and imperative ref control.",
  },
  whenToUse: {
    zh: [
      "需要在有限视口空间内轮流展示多张海报、公告卡片或推荐内容时。",
      "需要支持用户手动拖拽、箭头翻页或自动轮播（悬停自动暂停）时。",
      "需要不同高度卡片平滑过渡（adaptiveHeight）或通过 ref 精确跳转至指定页时。",
    ],
    en: [
      "When rotating banners, announcements, or featured cards within a compact viewport.",
      "When offering swipe/drag gestures, arrow buttons, or hover-pausable autoplay.",
      "When slides vary in height (adaptiveHeight) or require programmatic navigation via ref.",
    ],
  },
  howToUse: {
    description: {
      zh: "将每一屏内容作为 Carousel 的直接子元素传入，自动生成指示点并支持键盘左右方向键切换。",
      en: "Pass each slide as a direct child of Carousel; pagination dots and arrow-key navigation are generated automatically.",
    },
    code: `import { createSignal } from "solid-js";
import { Carousel, Flex, Tag } from "@s-design/sui";

const slideStyle = {
  height: "160px",
  color: "#ffffff",
  "line-height": "160px",
  "text-align": "center" as const,
  background: "#1677ff",
};

export function App() {
  const [active, setActive] = createSignal(0);

  return (
    <Flex vertical gap="small">
      <Tag color="blue">Slide {active() + 1}</Tag>
      <Carousel afterChange={(idx) => setActive(idx)}>
        <div><h3 style={slideStyle}>Slide 1</h3></div>
        <div><h3 style={slideStyle}>Slide 2</h3></div>
        <div><h3 style={slideStyle}>Slide 3</h3></div>
      </Carousel>
    </Flex>
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基础用法", en: "Basic Usage" },
      description: {
        zh: "最简单的轮播容器，支持点击底部指示点或聚焦后按左右方向键切换，并可通过 afterChange 读取当前索引。",
        en: "Simple slide deck with clickable dots and keyboard Left/Right navigation; read the current slide index via afterChange.",
      },
      code: `import { createSignal } from "solid-js";
import { Carousel, Flex, Tag } from "@s-design/sui";

const colors = ["#364d79", "#2f54eb", "#0958d9", "#1d39c4"];

export function BasicCarouselDemo() {
  const [current, setCurrent] = createSignal(0);

  return (
    <Flex vertical gap="small">
      <div>Current slide: <Tag color="blue">{current() + 1}</Tag></div>
      <Carousel afterChange={(idx) => setCurrent(idx)}>
        {colors.map((bg, i) => (
          <div>
            <div
              style={{
                height: "160px",
                color: "#ffffff",
                "line-height": "160px",
                "text-align": "center",
                background: bg,
                "font-size": "20px",
                "font-weight": 600,
                "border-radius": "8px",
              }}
            >
              Slide {i + 1}
            </div>
          </div>
        ))}
      </Carousel>
    </Flex>
  );
}`,
      render: () => {
        const [current, setCurrent] = createSignal(0);
        return (
          <Flex vertical gap="small">
            <div>
              {t("当前幻灯片：", "Current slide: ")}
              <Tag color="blue">{`${current() + 1} / 4`}</Tag>
            </div>
            <Carousel afterChange={(idx) => setCurrent(idx)}>
              <div style={SLIDE_STYLE("#364d79")}>1</div>
              <div style={SLIDE_STYLE("#2f54eb")}>2</div>
              <div style={SLIDE_STYLE("#0958d9")}>3</div>
              <div style={SLIDE_STYLE("#1d39c4")}>4</div>
            </Carousel>
          </Flex>
        );
      },
    },
    {
      id: "placement",
      title: { zh: "指示点位置与显隐", en: "Dot Placement & Visibility" },
      description: {
        zh: "dotPlacement 支持 top / bottom / start / end（优先于 dotPosition 别名）；start 与 end 将指示点改为竖向排布，幻灯片仍为横向切换。",
        en: "dotPlacement supports top, bottom, start, and end (overrides dotPosition). start/end orient dots vertically while slide motion remains horizontal.",
      },
      code: `import { createSignal } from "solid-js";
import { Carousel, Flex, Segmented, Space, Switch, type DotPlacement } from "@s-design/sui";

export function DotPlacementCarouselDemo() {
  const [placement, setPlacement] = createSignal<DotPlacement>("bottom");
  const [showDots, setShowDots] = createSignal(true);

  return (
    <Flex vertical gap="middle">
      <Space wrap align="center">
        <Segmented
          options={[
            { label: "top", value: "top" },
            { label: "bottom", value: "bottom" },
            { label: "start", value: "start" },
            { label: "end", value: "end" },
          ]}
          value={placement()}
          onChange={(v) => setPlacement(v as DotPlacement)}
        />
        <span>dots:</span>
        <Switch checked={showDots()} onChange={(v) => setShowDots(v)} />
      </Space>
      <Carousel dotPlacement={placement()} dots={showDots()}>
        <div style={{ height: "160px", background: "#1677ff", color: "#fff", "line-height": "160px", "text-align": "center", "border-radius": "8px" }}>Slide 1</div>
        <div style={{ height: "160px", background: "#0958d9", color: "#fff", "line-height": "160px", "text-align": "center", "border-radius": "8px" }}>Slide 2</div>
        <div style={{ height: "160px", background: "#003eb3", color: "#fff", "line-height": "160px", "text-align": "center", "border-radius": "8px" }}>Slide 3</div>
      </Carousel>
    </Flex>
  );
}`,
      render: () => {
        const [placement, setPlacement] = createSignal<DotPlacement>("bottom");
        const [showDots, setShowDots] = createSignal(true);
        return (
          <Flex vertical gap="middle">
            <Space wrap align="center">
              <Segmented
                options={[
                  { label: "top", value: "top" },
                  { label: "bottom", value: "bottom" },
                  { label: "start", value: "start" },
                  { label: "end", value: "end" },
                ]}
                value={placement()}
                onChange={(v) => setPlacement(v as DotPlacement)}
              />
              <span>dots:</span>
              <Switch checked={showDots()} onChange={(v) => setShowDots(v)} />
            </Space>
            <Carousel dotPlacement={placement()} dots={showDots()}>
              <div style={SLIDE_STYLE("#1677ff")}>1</div>
              <div style={SLIDE_STYLE("#0958d9")}>2</div>
              <div style={SLIDE_STYLE("#003eb3")}>3</div>
            </Carousel>
          </Flex>
        );
      },
    },
    {
      id: "dot-duration",
      title: { zh: "自动播放与进度指示条", en: "Autoplay & Progress Dot" },
      description: {
        zh: "传入 autoplay={{ dotDuration: true }} 可在当前指示点内渲染线性倒计时进度条，鼠标悬停或拖拽时自动暂停。",
        en: "Pass autoplay={{ dotDuration: true }} to display a linear progress bar inside the active dot; hovering or dragging automatically pauses playback.",
      },
      code: `import { createSignal } from "solid-js";
import { Carousel, Flex, Segmented, Space, Typography } from "@s-design/sui";

export function AutoplayProgressDemo() {
  const [speed, setSpeed] = createSignal(3000);

  return (
    <Flex vertical gap="middle">
      <Space wrap align="center">
        <span>autoplaySpeed:</span>
        <Segmented
          options={[
            { label: "2000ms", value: 2000 },
            { label: "3000ms", value: 3000 },
            { label: "5000ms", value: 5000 },
          ]}
          value={speed()}
          onChange={(v) => setSpeed(Number(v))}
        />
      </Space>
      <Carousel autoplay={{ dotDuration: true }} autoplaySpeed={speed()}>
        <div style={{ height: "160px", background: "#13c2c2", color: "#fff", "line-height": "160px", "text-align": "center", "border-radius": "8px" }}>Auto 1</div>
        <div style={{ height: "160px", background: "#08979c", color: "#fff", "line-height": "160px", "text-align": "center", "border-radius": "8px" }}>Auto 2</div>
        <div style={{ height: "160px", background: "#006d75", color: "#fff", "line-height": "160px", "text-align": "center", "border-radius": "8px" }}>Auto 3</div>
      </Carousel>
      <Typography.Text type="secondary">Hover over the carousel to pause progress.</Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [speed, setSpeed] = createSignal(3000);
        return (
          <Flex vertical gap="middle">
            <Space wrap align="center">
              <span>autoplaySpeed:</span>
              <Segmented
                options={[
                  { label: "2000ms", value: 2000 },
                  { label: "3000ms", value: 3000 },
                  { label: "5000ms", value: 5000 },
                ]}
                value={speed()}
                onChange={(v) => setSpeed(Number(v))}
              />
            </Space>
            <Carousel autoplay={{ dotDuration: true }} autoplaySpeed={speed()}>
              <div style={SLIDE_STYLE("#13c2c2")}>Auto 1</div>
              <div style={SLIDE_STYLE("#08979c")}>Auto 2</div>
              <div style={SLIDE_STYLE("#006d75")}>Auto 3</div>
            </Carousel>
            <Typography.Text type="secondary" style={{ "font-size": "12px" }}>
              {t(
                "将鼠标移入轮播区域可暂停播放与指示点进度条动画。",
                "Hover over the carousel to pause playback and dot progress."
              )}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "autoplay",
      title: { zh: "自动切换", en: "Scroll automatically" },
      description: {
        zh: "定时切换下一张。",
        en: "Timing of scrolling to the next card/picture.",
      },
      code: `import { Carousel } from "@s-design/sui";

export function AutoplayCarouselDemo() {
  return (
    <Carousel autoplay>
      <div style={{ height: "160px", background: "#364d79", color: "#fff", "line-height": "160px", "text-align": "center", "border-radius": "8px" }}>1</div>
      <div style={{ height: "160px", background: "#2f54eb", color: "#fff", "line-height": "160px", "text-align": "center", "border-radius": "8px" }}>2</div>
      <div style={{ height: "160px", background: "#0958d9", color: "#fff", "line-height": "160px", "text-align": "center", "border-radius": "8px" }}>3</div>
      <div style={{ height: "160px", background: "#1d39c4", color: "#fff", "line-height": "160px", "text-align": "center", "border-radius": "8px" }}>4</div>
    </Carousel>
  );
}`,
      render: () => (
        <Carousel autoplay>
          <div style={SLIDE_STYLE("#364d79")}>1</div>
          <div style={SLIDE_STYLE("#2f54eb")}>2</div>
          <div style={SLIDE_STYLE("#0958d9")}>3</div>
          <div style={SLIDE_STYLE("#1d39c4")}>4</div>
        </Carousel>
      ),
    },
    {
      id: "arrows",
      title: { zh: "箭头控制与非循环边界", en: "Arrows & Non-infinite Bounds" },
      description: {
        zh: "开启 arrows 显示左右切换按钮，支持 prevArrow / nextArrow 自定义图标；关闭 infinite 后到达首尾页时按钮自动禁用。",
        en: "Show previous/next arrows with arrows, customize them via prevArrow / nextArrow, and disable infinite to auto-disable boundary arrows.",
      },
      code: `import { createSignal } from "solid-js";
import { Carousel, Flex, Space, Switch } from "@s-design/sui";

export function ArrowsCarouselDemo() {
  const [infinite, setInfinite] = createSignal(false);

  return (
    <Flex vertical gap="middle">
      <Space align="center">
        <span>infinite:</span>
        <Switch checked={infinite()} onChange={(v) => setInfinite(v)} />
      </Space>
      <Carousel arrows infinite={infinite()}>
        <div style={{ height: "160px", background: "#722ed1", color: "#fff", "line-height": "160px", "text-align": "center", "border-radius": "8px" }}>First</div>
        <div style={{ height: "160px", background: "#531dab", color: "#fff", "line-height": "160px", "text-align": "center", "border-radius": "8px" }}>Middle</div>
        <div style={{ height: "160px", background: "#391085", color: "#fff", "line-height": "160px", "text-align": "center", "border-radius": "8px" }}>Last</div>
      </Carousel>
    </Flex>
  );
}`,
      render: () => {
        const [infinite, setInfinite] = createSignal(false);
        const [customArrow, setCustomArrow] = createSignal(false);
        return (
          <Flex vertical gap="middle">
            <Space wrap align="center">
              <span>infinite:</span>
              <Switch checked={infinite()} onChange={(v) => setInfinite(v)} />
              <span>{t("自定义箭头：", "Custom arrows:")}</span>
              <Switch checked={customArrow()} onChange={(v) => setCustomArrow(v)} />
            </Space>
            <Carousel
              arrows
              infinite={infinite()}
              prevArrow={customArrow() ? <ArrowLeftIcon size={16} /> : undefined}
              nextArrow={customArrow() ? <ArrowRightIcon size={16} /> : undefined}
            >
              <div style={SLIDE_STYLE("#722ed1")}>{t("第一屏", "First")}</div>
              <div style={SLIDE_STYLE("#531dab")}>{t("中间屏", "Middle")}</div>
              <div style={SLIDE_STYLE("#391085")}>{t("最后一屏", "Last")}</div>
            </Carousel>
          </Flex>
        );
      },
    },
    {
      id: "fade",
      title: { zh: "渐显切换效果", en: "Fade Transition" },
      description: {
        zh: '设置 effect="fade" 切换为交叉淡入淡出过渡，通过 speed 调整过渡耗时（ms）。',
        en: 'Set effect="fade" for crossfade transitions and tune duration in milliseconds with speed.',
      },
      code: `import { createSignal } from "solid-js";
import { Carousel, Flex, Segmented, Space } from "@s-design/sui";

export function FadeCarouselDemo() {
  const [speed, setSpeed] = createSignal(500);

  return (
    <Flex vertical gap="middle">
      <Space wrap align="center">
        <span>speed:</span>
        <Segmented
          options={[
            { label: "250ms", value: 250 },
            { label: "500ms", value: 500 },
            { label: "1000ms", value: 1000 },
          ]}
          value={speed()}
          onChange={(v) => setSpeed(Number(v))}
        />
      </Space>
      <Carousel effect="fade" speed={speed()} arrows>
        <div style={{ height: "160px", background: "#eb2f96", color: "#fff", "line-height": "160px", "text-align": "center", "border-radius": "8px" }}>Fade A</div>
        <div style={{ height: "160px", background: "#c41d7f", color: "#fff", "line-height": "160px", "text-align": "center", "border-radius": "8px" }}>Fade B</div>
        <div style={{ height: "160px", background: "#9e1068", color: "#fff", "line-height": "160px", "text-align": "center", "border-radius": "8px" }}>Fade C</div>
      </Carousel>
    </Flex>
  );
}`,
      render: () => {
        const [speed, setSpeed] = createSignal(500);
        return (
          <Flex vertical gap="middle">
            <Space wrap align="center">
              <span>speed:</span>
              <Segmented
                options={[
                  { label: "250ms", value: 250 },
                  { label: "500ms", value: 500 },
                  { label: "1000ms", value: 1000 },
                ]}
                value={speed()}
                onChange={(v) => setSpeed(Number(v))}
              />
            </Space>
            <Carousel effect="fade" speed={speed()} arrows>
              <div style={SLIDE_STYLE("#eb2f96")}>Fade A</div>
              <div style={SLIDE_STYLE("#c41d7f")}>Fade B</div>
              <div style={SLIDE_STYLE("#9e1068")}>Fade C</div>
            </Carousel>
          </Flex>
        );
      },
    },
    {
      id: "draggable-and-adaptive",
      title: { zh: "拖拽滑动与自适应高度", en: "Draggable & Adaptive Height" },
      description: {
        zh: "开启 draggable 允许鼠标/触控横向拖动翻页（内部按钮与链接自动豁免）；adaptiveHeight 借助 ResizeObserver 动态过渡容器高度。",
        en: "Enable draggable for pointer swipe navigation (interactive child elements are excluded) and adaptiveHeight to animate container height via ResizeObserver.",
      },
      code: `import { Carousel } from "@s-design/sui";

export function DraggableAdaptiveDemo() {
  return (
    <Carousel draggable adaptiveHeight arrows>
      <div style={{ height: "110px", background: "#389e0d", color: "#fff", "line-height": "110px", "text-align": "center", "border-radius": "8px" }}>
        Short Slide (110px)
      </div>
      <div style={{ height: "180px", background: "#237804", color: "#fff", "line-height": "180px", "text-align": "center", "border-radius": "8px" }}>
        Medium Slide (180px)
      </div>
      <div style={{ height: "240px", background: "#135200", color: "#fff", "line-height": "240px", "text-align": "center", "border-radius": "8px" }}>
        Tall Slide (240px)
      </div>
    </Carousel>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Typography.Text type="secondary" style={{ "font-size": "12px" }}>
            {t(
              "在卡片上按住并左右拖动即可翻页，容器高度会平滑跟随当前幻灯片。",
              "Drag horizontally on the slides; the container height smoothly adjusts to match each active slide."
            )}
          </Typography.Text>
          <Carousel draggable adaptiveHeight arrows>
            <div style={SLIDE_STYLE("#389e0d", 110)}>
              {t("矮卡片 (110px)", "Short Slide (110px)")}
            </div>
            <div style={SLIDE_STYLE("#237804", 180)}>
              {t("中卡片 (180px)", "Medium Slide (180px)")}
            </div>
            <div style={SLIDE_STYLE("#135200", 240)}>
              {t("高卡片 (240px)", "Tall Slide (240px)")}
            </div>
          </Carousel>
        </Flex>
      ),
    },
    {
      id: "imperative-ref",
      title: { zh: "命令式 ref 控制与切换事件", en: "Imperative Ref & Change Hooks" },
      description: {
        zh: "通过 ref 回调获取 { goTo, next, prev } API，可传递 dontAnimate 立即跳转；同时监听 beforeChange 与 afterChange。",
        en: "Capture the { goTo, next, prev } API via ref callback (pass dontAnimate for instant jumps) and observe beforeChange / afterChange.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Carousel, Flex, Space, Switch, Tag, type CarouselRef } from "@s-design/sui";

export function ImperativeCarouselDemo() {
  let carouselApi: CarouselRef | undefined;
  const [dontAnimate, setDontAnimate] = createSignal(false);
  const [log, setLog] = createSignal("Ready");

  return (
    <Flex vertical gap="middle">
      <Space wrap align="center">
        <Button size="small" onClick={() => carouselApi?.prev()}>Prev</Button>
        <Button size="small" onClick={() => carouselApi?.next()}>Next</Button>
        <Button size="small" type="primary" onClick={() => carouselApi?.goTo(0, dontAnimate())}>
          goTo(0)
        </Button>
        <Button size="small" type="primary" onClick={() => carouselApi?.goTo(2, dontAnimate())}>
          goTo(2)
        </Button>
        <span>dontAnimate:</span>
        <Switch checked={dontAnimate()} onChange={(v) => setDontAnimate(v)} />
        <Tag>{log()}</Tag>
      </Space>
      <Carousel
        ref={(api) => {
          carouselApi = api;
        }}
        initialSlide={1}
        beforeChange={(from, to) => setLog(from + " -> " + to)}
        afterChange={(cur) => setLog("settled at " + cur)}
      >
        <div style={{ height: "140px", background: "#d46b08", color: "#fff", "line-height": "140px", "text-align": "center", "border-radius": "8px" }}>Slide 0</div>
        <div style={{ height: "140px", background: "#ad4e00", color: "#fff", "line-height": "140px", "text-align": "center", "border-radius": "8px" }}>Slide 1 (initial)</div>
        <div style={{ height: "140px", background: "#873800", color: "#fff", "line-height": "140px", "text-align": "center", "border-radius": "8px" }}>Slide 2</div>
      </Carousel>
    </Flex>
  );
}`,
      render: () => {
        let carouselApi: CarouselRef | undefined;
        const [dontAnimate, setDontAnimate] = createSignal(false);
        const [log, setLog] = createSignal(t("初始索引：1", "Initial: 1"));
        return (
          <Flex vertical gap="middle">
            <Space wrap align="center">
              <Button size="small" onClick={() => carouselApi?.prev()}>
                {t("上一屏", "Prev")}
              </Button>
              <Button size="small" onClick={() => carouselApi?.next()}>
                {t("下一屏", "Next")}
              </Button>
              <Button
                size="small"
                type="primary"
                onClick={() => carouselApi?.goTo(0, dontAnimate())}
              >
                goTo(0)
              </Button>
              <Button
                size="small"
                type="primary"
                onClick={() => carouselApi?.goTo(2, dontAnimate())}
              >
                goTo(2)
              </Button>
              <span>dontAnimate:</span>
              <Switch checked={dontAnimate()} onChange={(v) => setDontAnimate(v)} />
              <Tag color="blue">{log()}</Tag>
            </Space>
            <Carousel
              ref={(api) => {
                carouselApi = api;
              }}
              initialSlide={1}
              beforeChange={(from, to) => setLog(`${t("切换中 ", "moving ")}${from} → ${to}`)}
              afterChange={(cur) => setLog(`${t("已停在 ", "settled at ")}${cur}`)}
            >
              <div style={SLIDE_STYLE("#d46b08", 140)}>Slide 0</div>
              <div style={SLIDE_STYLE("#ad4e00", 140)}>Slide 1 (initialSlide)</div>
              <div style={SLIDE_STYLE("#873800", 140)}>Slide 2</div>
            </Carousel>
          </Flex>
        );
      },
    },
  ],
  props: [
    {
      name: "effect",
      description: { zh: "动画效果函数", en: "Transition effect between slides" },
      type: '"scrollx" | "fade"',
      default: '"scrollx"',
    },
    {
      name: "autoplay",
      description: {
        zh: "是否自动切换；传入 { dotDuration: true } 可在指示点内展示进度动画",
        en: "Enable autoplay; pass { dotDuration: true } to show linear dot progress",
      },
      type: "boolean | { dotDuration?: boolean }",
      default: "false",
    },
    {
      name: "autoplaySpeed",
      description: {
        zh: "自动切换间隔（ms，内部最小限制 100ms）",
        en: "Autoplay interval in ms (clamped to minimum 100ms)",
      },
      type: "number",
      default: "3000",
    },
    {
      name: "dotPlacement",
      description: {
        zh: "指示点位置（优先于 dotPosition 别名）",
        en: "Placement of indicator dots (overrides dotPosition)",
      },
      type: '"top" | "bottom" | "start" | "end"',
      default: '"bottom"',
    },
    {
      name: "dotPosition",
      description: {
        zh: "指示点位置别名（left→start，right→end）",
        en: "Alias for dotPlacement (left maps to start, right to end)",
      },
      type: '"top" | "bottom" | "left" | "right"',
    },
    {
      name: "dots",
      description: {
        zh: "是否显示面板指示点，或传对象追加类名",
        en: "Show pagination dots or pass { className } to extend them",
      },
      type: "boolean | { className?: string }",
      default: "true",
    },
    {
      name: "arrows",
      description: {
        zh: "是否显示左右箭头（仅在多于 1 屏时显示）",
        en: "Show prev/next arrows when slideCount > 1",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "prevArrow",
      description: {
        zh: "自定义上一屏箭头内容",
        en: "Custom previous arrow element",
      },
      type: "JSX.Element",
    },
    {
      name: "nextArrow",
      description: {
        zh: "自定义下一屏箭头内容",
        en: "Custom next arrow element",
      },
      type: "JSX.Element",
    },
    {
      name: "infinite",
      description: { zh: "是否无限循环切换", en: "Whether slides wrap infinitely" },
      type: "boolean",
      default: "true",
    },
    {
      name: "speed",
      description: { zh: "切换动效时长（ms）", en: "Transition duration in ms" },
      type: "number",
      default: "500",
    },
    {
      name: "draggable",
      description: {
        zh: "是否允许指针拖拽横向切屏",
        en: "Allow horizontal pointer drag gestures to change slides",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "waitForAnimate",
      description: {
        zh: "切换动画进行中是否忽略新的跳转请求",
        en: "Ignore navigation calls while a slide transition is animating",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "adaptiveHeight",
      description: {
        zh: "是否随当前激活幻灯片高度自适应过渡",
        en: "Animate viewport height to match the active slide via ResizeObserver",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "initialSlide",
      description: {
        zh: "初始展示的幻灯片下标（从 0 开始）",
        en: "Initial slide index (0-based, clamped)",
      },
      type: "number",
      default: "0",
    },
    {
      name: "beforeChange",
      description: { zh: "切换面板前的回调", en: "Callback invoked before slide transition" },
      type: "(current: number, next: number) => void",
    },
    {
      name: "afterChange",
      description: {
        zh: "切换面板动画结束后的回调",
        en: "Callback invoked after slide transition settles",
      },
      type: "(current: number) => void",
    },
    {
      name: "ref",
      description: { zh: "命令式方法回调 ref", en: "Ref callback exposing CarouselRef" },
      type: "(api: CarouselRef) => void",
    },
    {
      name: "class",
      description: { zh: "根节点类名", en: "Root wrapper class name" },
      type: "string",
    },
    {
      name: "style",
      description: { zh: "根节点行内样式", en: "Root wrapper inline style" },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name map" },
      type: "SemanticClassNames<CarouselSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style map" },
      type: "SemanticStyles<CarouselSlots>",
    },
  ],
  extraTables: [
    {
      id: "carousel-ref",
      title: { zh: "CarouselRef", en: "CarouselRef" },
      description: {
        zh: "通过 ref={(api) => { apiRef = api; }} 回调获取的命令式控制对象。",
        en: "Imperative navigation handle passed to the ref callback.",
      },
      props: [
        {
          name: "goTo(slide, dontAnimate?)",
          description: {
            zh: "跳转到指定下标；dontAnimate 为 true 时跳过过渡动画",
            en: "Navigate to target index; skip animation when dontAnimate is true",
          },
          type: "(slide: number, dontAnimate?: boolean) => void",
        },
        {
          name: "next()",
          description: { zh: "切换到下一屏", en: "Advance to the next slide" },
          type: "() => void",
        },
        {
          name: "prev()",
          description: { zh: "切换到上一屏", en: "Return to the previous slide" },
          type: "() => void",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "最外层 region 容器", en: "Outer carousel region element" },
    },
    {
      slot: "list",
      description: {
        zh: "裁剪视口容器（s-carousel-list）",
        en: "Clipping viewport container (s-carousel-list)",
      },
    },
    {
      slot: "track",
      description: {
        zh: "滑动轨道容器（s-carousel-track）",
        en: "Sliding track element (s-carousel-track)",
      },
    },
    {
      slot: "slide",
      description: {
        zh: "单个幻灯片包装节点（s-carousel-slide）",
        en: "Individual slide wrapper (s-carousel-slide)",
      },
    },
    { slot: "dots", description: { zh: "指示点列表 <ul>", en: "Indicator dots <ul> container" } },
    { slot: "dot", description: { zh: "单个指示点 <li>", en: "Individual indicator dot <li>" } },
    {
      slot: "arrow",
      description: { zh: "上一屏 / 下一屏箭头按钮", en: "Previous and next arrow buttons" },
    },
  ],
  designTokens: [
    {
      name: "--s-carousel-dot-duration",
      description: {
        zh: "指示点进度条动画时长（由 autoplaySpeed 动态写入）",
        en: "Active dot progress animation duration (set dynamically from autoplaySpeed)",
      },
      type: "time",
      default: "3000ms",
    },
    {
      name: "--s-primary-fg",
      description: {
        zh: "箭头图标与指示点默认前景色",
        en: "Default foreground color for arrows and dots",
      },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-radius-full",
      description: { zh: "箭头按钮与指示点圆角", en: "Border radius for arrow buttons and dots" },
      type: "dimension",
      default: "9999px",
    },
    {
      name: "--s-motion-ease-out",
      description: {
        zh: "横向切换与高度自适应缓动函数",
        en: "Easing curve for track slide and height transition",
      },
      type: "easing",
      default: "cubic-bezier(0.215, 0.61, 0.355, 1)",
    },
  ],
  faq: [
    {
      question: {
        zh: "dotPlacement 设为 start 或 end 时会变成垂直滑动吗？",
        en: "Does setting dotPlacement to start or end switch sliding to vertical?",
      },
      answer: {
        zh: "不会。当前实现仅将指示点列表切换为竖直排布（s-carousel-vertical），轨道切换仍使用横向 scrollx 或 fade 效果。",
        en: "No. Setting start or end orients the dot indicators vertically (s-carousel-vertical) while slide transitions remain horizontal scrollx or fade.",
      },
    },
    {
      question: {
        zh: "启用 draggable 后，幻灯片内部按钮点击会误触拖动吗？",
        en: "Will clicking buttons or inputs inside a slide trigger dragging?",
      },
      answer: {
        zh: "不会。pointerdown 会检测目标是否位于 button、a、input、textarea、select 或 contenteditable 元素内，若命中则跳过拖拽，且滑动阈值还需超过 4px。",
        en: "No. pointerdown ignores targets inside button, a, input, textarea, select, or contenteditable elements, and drag activation requires moving more than 4px.",
      },
    },
  ],
};
