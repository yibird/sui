import {
  children as resolveChildren,
  createContext,
  createEffect,
  createMemo,
  createSignal,
  omit,
  Show,
  untrack,
  useContext,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import { resolveSemantic, toPx } from "_utils/index";
import { ChevronLeft, ChevronRight, Menu } from "_icon";
import { useBreakpoint } from "_hooks/useBreakpoint";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import type { BasicLayoutProps, SiderContextValue, SiderProps } from "./types";
import "./style/index.less";

interface LayoutContextValue {
  addSider: (id: string) => void;
  removeSider: (id: string) => void;
}

const LayoutContext = createContext<LayoutContextValue>({
  addSider: () => {},
  removeSider: () => {},
});

const SiderContext = createContext<SiderContextValue>({
  siderCollapsed: () => false,
});

export function useLayoutSider(): SiderContextValue {
  return useContext(SiderContext);
}

let siderSeq = 0;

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
  const rest = omit(
    props,
    "hasSider",
    "class",
    "rootClass",
    "prefixCls",
    "style",
    "classes",
    "styles",
    "children"
  );

  return (
    <LayoutContext value={ctx}>
      <section
        {...(rest as JSX.HTMLAttributes<HTMLElement>)}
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
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("layout-header", props.prefixCls);
  const rest = omit(
    props,
    "hasSider",
    "class",
    "rootClass",
    "prefixCls",
    "style",
    "classes",
    "styles",
    "children"
  );
  return (
    <header
      {...(rest as JSX.HTMLAttributes<HTMLElement>)}
      class={semantic.cls("root", prefix())}
      style={semantic.sty("root")}
    >
      {props.children}
    </header>
  );
}

function Footer(props: BasicLayoutProps) {
  const config = useConfig();
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("layout-footer", props.prefixCls);
  const rest = omit(
    props,
    "hasSider",
    "class",
    "rootClass",
    "prefixCls",
    "style",
    "classes",
    "styles",
    "children"
  );
  return (
    <footer
      {...(rest as JSX.HTMLAttributes<HTMLElement>)}
      class={semantic.cls("root", prefix())}
      style={semantic.sty("root")}
    >
      {props.children}
    </footer>
  );
}

function Content(props: BasicLayoutProps) {
  const config = useConfig();
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("layout-content", props.prefixCls);
  const rest = omit(
    props,
    "hasSider",
    "class",
    "rootClass",
    "prefixCls",
    "style",
    "classes",
    "styles",
    "children"
  );
  return (
    <main
      {...(rest as JSX.HTMLAttributes<HTMLElement>)}
      class={semantic.cls("root", prefix())}
      style={semantic.sty("root")}
    >
      {props.children}
    </main>
  );
}

function Sider(props: SiderProps) {
  const config = useConfig();
  const layoutCtx = useContext(LayoutContext);
  const screens = useBreakpoint(() => Boolean(props.breakpoint));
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
      if (broken !== untrack(collapsed)) {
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

  const isZeroWidth = () => {
    const cw = props.collapsedWidth;
    return (
      cw === 0 || cw === "0" || cw === "0px" || (cw !== undefined && parseFloat(String(cw)) === 0)
    );
  };
  const resolvedTrigger = resolveChildren(() => props.trigger);
  const showTrigger = () =>
    Boolean(props.collapsible && props.trigger !== null && resolvedTrigger() !== null);
  const isZh = () => config().locale?.locale?.toLowerCase().startsWith("zh");
  const triggerAriaLabel = () =>
    collapsed()
      ? isZh()
        ? "展开侧边栏"
        : "Expand sidebar"
      : isZh()
        ? "收起侧边栏"
        : "Collapse sidebar";
  const isRtl = () => config().direction === "rtl";
  const showRightChevron = () => {
    const base = props.reverseArrow ? !collapsed() : collapsed();
    return isRtl() ? !base : base;
  };
  // Antd default Sider theme is "dark" (#001529)
  const theme = () => props.theme ?? "dark";

  const siderCtxValue: SiderContextValue = { siderCollapsed: collapsed };
  const rest = omit(
    props,
    "collapsible",
    "collapsed",
    "defaultCollapsed",
    "onCollapse",
    "width",
    "collapsedWidth",
    "breakpoint",
    "onBreakpoint",
    "reverseArrow",
    "trigger",
    "zeroWidthTriggerStyle",
    "theme",
    "class",
    "rootClass",
    "prefixCls",
    "style",
    "classes",
    "styles",
    "children"
  );

  return (
    <SiderContext value={siderCtxValue}>
      <aside
        {...(rest as JSX.HTMLAttributes<HTMLElement>)}
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${theme()}`,
          collapsed() && `${prefix()}-collapsed`,
          showTrigger() && !isZeroWidth() && `${prefix()}-has-trigger`,
          isZeroWidth() && `${prefix()}-zero-width`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root", {
          flex: `0 0 ${widthPx()}`,
          "max-width": widthPx(),
          "min-width": widthPx(),
          width: widthPx(),
        })}
      >
        <div
          class={semantic.cls("body", semantic.cls("children", `${prefix()}-children`))}
          style={semantic.sty("body", semantic.sty("children"))}
        >
          {props.children}
        </div>
        <Show when={isZeroWidth() && props.trigger !== null && resolvedTrigger() !== null}>
          <button
            type="button"
            class={semantic.cls(
              "trigger",
              `${prefix()}-zero-width-trigger`,
              props.reverseArrow && `${prefix()}-zero-width-trigger-right`
            )}
            style={semantic.sty("trigger", props.zeroWidthTriggerStyle)}
            aria-expanded={!collapsed() ? "true" : "false"}
            aria-label={triggerAriaLabel()}
            onClick={handleToggle}
          >
            {resolvedTrigger() ?? <Menu size={16} />}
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
              fallback={showRightChevron() ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
            >
              {resolvedTrigger()}
            </Show>
          </button>
        </Show>
      </aside>
    </SiderContext>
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
