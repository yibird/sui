import {
  children as resolveChildren,
  createContext,
  createEffect,
  createMemo,
  createSignal,
  Show,
  untrack,
  useContext,
  type ParentProps,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  cx,
  MenuIcon,
  mergeStyle,
  resolveSemantic,
  toPx,
  type SemanticProps,
} from "_utils/index";
import { useBreakpoint, type Breakpoint } from "_hooks/useBreakpoint";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import "./style/index.less";

interface LayoutContextValue {
  addSider: (id: string) => void;
  removeSider: (id: string) => void;
}

const LayoutContext = createContext<LayoutContextValue>({
  addSider: () => {},
  removeSider: () => {},
});

let siderSeq = 0;

export interface BasicLayoutProps extends ParentProps, SemanticProps<"root"> {
  prefixCls?: string;
  hasSider?: boolean;
}

export interface SiderProps extends ParentProps, SemanticProps<"root" | "children" | "trigger"> {
  prefixCls?: string;
  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapse?: (collapsed: boolean, type: "clickTrigger" | "responsive") => void;
  width?: number | string;
  collapsedWidth?: number | string;
  breakpoint?: Breakpoint;
  onBreakpoint?: (broken: boolean) => void;
  reverseArrow?: boolean;
  trigger?: JSX.Element | null;
  zeroWidthTriggerStyle?: JSX.CSSProperties;
  theme?: "light" | "dark";
}

function LayoutBase(props: BasicLayoutProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("layout");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("layout", props.prefixCls);

  const [siders, setSiders] = createSignal<string[]>([]);

  const ctx: LayoutContextValue = {
    addSider: (id) => setSiders((prev) => (prev.includes(id) ? prev : [...prev, id])),
    removeSider: (id) => setSiders((prev) => prev.filter((item) => item !== id)),
  };

  const hasSider = () => props.hasSider ?? siders().length > 0;

  return (
    <LayoutContext value={ctx}>
      <section
        class={semantic.cls(
          "root",
          prefix(),
          hasSider() && `${prefix()}-has-sider`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root")}
      >
        {props.children}
      </section>
    </LayoutContext>
  );
}

function Header(props: BasicLayoutProps) {
  const config = useConfig();
  const prefix = () => config().getPrefixCls("layout-header", props.prefixCls);
  return (
    <header
      class={cx(prefix(), props.class, props.classes?.root)}
      style={mergeStyle(props.style, props.styles?.root)}
    >
      {props.children}
    </header>
  );
}

function Footer(props: BasicLayoutProps) {
  const config = useConfig();
  const prefix = () => config().getPrefixCls("layout-footer", props.prefixCls);
  return (
    <footer
      class={cx(prefix(), props.class, props.classes?.root)}
      style={mergeStyle(props.style, props.styles?.root)}
    >
      {props.children}
    </footer>
  );
}

function Content(props: BasicLayoutProps) {
  const config = useConfig();
  const prefix = () => config().getPrefixCls("layout-content", props.prefixCls);
  return (
    <main
      class={cx(prefix(), props.class, props.classes?.root)}
      style={mergeStyle(props.style, props.styles?.root)}
    >
      {props.children}
    </main>
  );
}

function Sider(props: SiderProps) {
  const config = useConfig();
  const layoutCtx = useContext(LayoutContext);
  const screens = useBreakpoint();
  const prefix = () => config().getPrefixCls("layout-sider", props.prefixCls);
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );

  const siderId = `s-sider-${++siderSeq}`;
  createEffect(
    () => siderId,
    (id) => {
      layoutCtx.addSider(id);
      return () => layoutCtx.removeSider(id);
    }
  );

  const [collapsed, setCollapsed] = useControlledState<boolean>({
    value: () => props.collapsed,
    defaultValue: untrack(() => props.defaultCollapsed ?? false),
  });

  createEffect(
    () => {
      const bp = props.breakpoint;
      if (!bp) return undefined;
      const sc = screens();
      // xs is max-width:575px (true on mobile), while sm..xxl are min-width queries
      return bp === "xs" ? Boolean(sc.xs) : !sc[bp];
    },
    (broken, prev) => {
      if (broken === undefined || broken === prev) return;
      // Do not override defaultCollapsed={true} on initial desktop mount when not broken
      if (prev === undefined && !broken) {
        props.onBreakpoint?.(false);
        return;
      }
      props.onBreakpoint?.(broken);
      if (broken !== collapsed()) {
        setCollapsed(broken);
        props.onCollapse?.(broken, "responsive");
      }
    }
  );

  const widthPx = createMemo(() =>
    toPx(collapsed() ? (props.collapsedWidth ?? 80) : (props.width ?? 200))
  );

  const handleToggle = () => {
    const next = !collapsed();
    setCollapsed(next);
    props.onCollapse?.(next, "clickTrigger");
  };

  const isZeroWidth = () => props.collapsedWidth === 0 || props.collapsedWidth === "0px";
  const resolvedTrigger = resolveChildren(() => props.trigger);
  const showTrigger = () => Boolean(props.collapsible && resolvedTrigger() !== null);
  const isZh = () => config().locale?.locale?.toLowerCase().startsWith("zh");
  const triggerAriaLabel = () =>
    collapsed()
      ? isZh()
        ? "展开侧边栏"
        : "Expand sidebar"
      : isZh()
        ? "收起侧边栏"
        : "Collapse sidebar";
  // Antd default Sider theme is "dark" (#001529)
  const theme = () => props.theme ?? "dark";

  return (
    <aside
      class={semantic.cls(
        "root",
        prefix(),
        `${prefix()}-${theme()}`,
        collapsed() && `${prefix()}-collapsed`,
        showTrigger() && !isZeroWidth() && `${prefix()}-has-trigger`,
        isZeroWidth() && `${prefix()}-zero-width`
      )}
      style={semantic.sty("root", {
        flex: `0 0 ${widthPx()}`,
        "max-width": widthPx(),
        "min-width": widthPx(),
        width: widthPx(),
      })}
    >
      <div
        class={semantic.cls("children", `${prefix()}-children`)}
        style={semantic.sty("children")}
      >
        {props.children}
      </div>
      <Show when={showTrigger() && isZeroWidth()}>
        <button
          type="button"
          class={semantic.cls("trigger", `${prefix()}-zero-width-trigger`)}
          style={semantic.sty("trigger", props.zeroWidthTriggerStyle)}
          aria-expanded={!collapsed() ? "true" : "false"}
          aria-label={triggerAriaLabel()}
          onClick={handleToggle}
        >
          {resolvedTrigger() ?? <MenuIcon size={16} />}
        </button>
      </Show>
      <Show when={showTrigger() && !isZeroWidth()}>
        <button
          type="button"
          class={semantic.cls("trigger", `${prefix()}-trigger`)}
          style={semantic.sty("trigger")}
          aria-expanded={!collapsed() ? "true" : "false"}
          aria-label={triggerAriaLabel()}
          onClick={handleToggle}
        >
          <Show
            when={resolvedTrigger() !== undefined}
            fallback={
              (props.reverseArrow ? !collapsed() : collapsed()) ? (
                <ChevronRightIcon size={15} />
              ) : (
                <ChevronLeftIcon size={15} />
              )
            }
          >
            {resolvedTrigger()}
          </Show>
        </button>
      </Show>
    </aside>
  );
}

export const Layout = Object.assign(LayoutBase, { Header, Footer, Content, Sider });
export {
  Header as LayoutHeader,
  Footer as LayoutFooter,
  Content as LayoutContent,
  Sider as LayoutSider,
};
export default Layout;
