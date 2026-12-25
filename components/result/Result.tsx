import { Show, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  CheckCircleFilled,
  CloseCircleFilled,
  ExclamationCircleFilled,
  InfoCircleFilled,
  resolveSemantic,
  type ComponentStyleConfig,
  type SemanticProps,
} from "_utils/index";
import { useConfig } from "_hooks/useConfig";
import "./style/index.less";

export type ResultSlots = "root" | "icon" | "title" | "subTitle" | "extra" | "body";
export type ResultIconStatus = "success" | "error" | "info" | "warning";
export type ResultExceptionStatus = "403" | "404" | "500";
export type ResultStatusType = ResultIconStatus | ResultExceptionStatus;

export interface ResultProps extends ParentProps, SemanticProps<ResultSlots> {
  prefixCls?: string;
  status?: ResultStatusType;
  title?: JSX.Element;
  subTitle?: JSX.Element;
  icon?: JSX.Element | null;
  extra?: JSX.Element;
}

function Illustration403() {
  return (
    <svg width="250" height="220" viewBox="0 0 250 220" fill="none" aria-hidden="true">
      <ellipse cx="125" cy="186" rx="92" ry="14" fill="var(--s-color-fill-tertiary)" />
      <path
        d="M52 132c0-28 24-50 56-50 6-22 28-36 53-32 22 4 38 22 39 44 16 4 28 18 28 35 0 20-16 36-37 36H78c-15 0-26-14-26-33Z"
        fill="var(--s-primary-bg)"
      />
      <rect
        x="78"
        y="76"
        width="94"
        height="98"
        rx="10"
        fill="var(--s-color-bg-container)"
        stroke="var(--s-primary-border)"
        stroke-width="2"
      />
      <rect x="94" y="96" width="62" height="8" rx="4" fill="var(--s-color-fill-secondary)" />
      <rect x="94" y="114" width="46" height="8" rx="4" fill="var(--s-color-fill-tertiary)" />
      <circle
        cx="125"
        cy="138"
        r="24"
        fill="var(--s-primary-bg)"
        stroke="var(--s-primary)"
        stroke-width="2"
      />
      <path
        d="M116 138v-6a9 9 0 0 1 18 0v6"
        stroke="var(--s-primary)"
        stroke-width="2.5"
        stroke-linecap="round"
      />
      <rect x="112" y="137" width="26" height="19" rx="4" fill="var(--s-primary)" />
      <circle cx="125" cy="145" r="2.5" fill="var(--s-color-bg-container)" />
      <path
        d="M125 147.5v3.5"
        stroke="var(--s-color-bg-container)"
        stroke-width="2"
        stroke-linecap="round"
      />
      <circle cx="56" cy="70" r="6" fill="var(--s-primary-border)" opacity="0.6" />
      <circle cx="196" cy="62" r="4" fill="var(--s-primary)" opacity="0.35" />
      <path
        d="M188 156l6 6m0-6l-6 6"
        stroke="var(--s-primary-border)"
        stroke-width="2"
        stroke-linecap="round"
      />
    </svg>
  );
}

function Illustration404() {
  return (
    <svg width="250" height="220" viewBox="0 0 250 220" fill="none" aria-hidden="true">
      <ellipse cx="125" cy="186" rx="94" ry="14" fill="var(--s-color-fill-tertiary)" />
      <path
        d="M46 130c0-26 22-48 52-49 10-22 33-34 57-29 21 5 36 22 38 43 17 5 29 19 29 36 0 19-16 35-36 35H74c-16 0-28-16-28-36Z"
        fill="var(--s-primary-bg)"
      />
      <rect
        x="68"
        y="68"
        width="92"
        height="104"
        rx="10"
        fill="var(--s-color-bg-container)"
        stroke="var(--s-primary-border)"
        stroke-width="2"
      />
      <rect x="68" y="68" width="92" height="20" rx="10" fill="var(--s-primary-bg)" />
      <circle cx="82" cy="78" r="3" fill="var(--s-primary-border)" />
      <circle cx="94" cy="78" r="3" fill="var(--s-primary-border)" />
      <rect x="84" y="102" width="54" height="8" rx="4" fill="var(--s-color-fill-secondary)" />
      <rect x="84" y="118" width="38" height="8" rx="4" fill="var(--s-color-fill-tertiary)" />
      <rect x="84" y="138" width="28" height="16" rx="4" fill="var(--s-primary-bg)" />
      <circle
        cx="154"
        cy="126"
        r="28"
        fill="var(--s-color-bg-container)"
        stroke="var(--s-primary)"
        stroke-width="3.5"
      />
      <path d="M174 146l20 20" stroke="var(--s-primary)" stroke-width="6" stroke-linecap="round" />
      <path
        d="M148 119c0-4 3-7 7-7s7 3 7 6.5c0 4.5-6 5.5-6 10.5"
        stroke="var(--s-primary)"
        stroke-width="2.5"
        stroke-linecap="round"
      />
      <circle cx="156" cy="136" r="2" fill="var(--s-primary)" />
      <circle cx="52" cy="78" r="5" fill="var(--s-primary)" opacity="0.3" />
      <circle cx="198" cy="72" r="4" fill="var(--s-primary-border)" opacity="0.7" />
    </svg>
  );
}

function Illustration500() {
  return (
    <svg width="250" height="220" viewBox="0 0 250 220" fill="none" aria-hidden="true">
      <ellipse cx="125" cy="186" rx="94" ry="14" fill="var(--s-color-fill-tertiary)" />
      <path
        d="M48 134c0-28 24-50 56-50 8-22 31-35 55-31 22 4 38 22 40 44 16 4 27 18 27 35 0 19-15 35-35 35H76c-16 0-28-15-28-33Z"
        fill="var(--s-primary-bg)"
      />
      <rect
        x="72"
        y="66"
        width="106"
        height="34"
        rx="6"
        fill="var(--s-color-bg-container)"
        stroke="var(--s-primary-border)"
        stroke-width="2"
      />
      <circle cx="90" cy="83" r="4" fill="var(--s-primary)" />
      <rect x="102" y="79" width="60" height="8" rx="4" fill="var(--s-color-fill-secondary)" />
      <rect
        x="72"
        y="108"
        width="106"
        height="34"
        rx="6"
        fill="var(--s-color-bg-container)"
        stroke="var(--s-primary-border)"
        stroke-width="2"
      />
      <circle cx="90" cy="125" r="4" fill="var(--s-warning)" />
      <rect x="102" y="121" width="46" height="8" rx="4" fill="var(--s-color-fill-secondary)" />
      <path
        d="M125 142v26"
        stroke="var(--s-primary-border)"
        stroke-width="2.5"
        stroke-dasharray="4 4"
      />
      <circle
        cx="170"
        cy="144"
        r="22"
        fill="var(--s-error-bg)"
        stroke="var(--s-error)"
        stroke-width="2"
      />
      <path d="M170 133v12" stroke="var(--s-error)" stroke-width="3" stroke-linecap="round" />
      <circle cx="170" cy="153" r="2.2" fill="var(--s-error)" />
      <circle cx="56" cy="84" r="4" fill="var(--s-primary-border)" opacity="0.7" />
      <circle cx="196" cy="68" r="5" fill="var(--s-primary)" opacity="0.3" />
    </svg>
  );
}

const EXCEPTION_MAP: Record<ResultExceptionStatus, () => JSX.Element> = {
  "403": () => <Illustration403 />,
  "404": () => <Illustration404 />,
  "500": () => <Illustration500 />,
};

const ICON_MAP: Record<ResultIconStatus, () => JSX.Element> = {
  success: () => <CheckCircleFilled size="1em" />,
  error: () => <CloseCircleFilled size="1em" />,
  info: () => <InfoCircleFilled size="1em" />,
  warning: () => <ExclamationCircleFilled size="1em" />,
};

function isExceptionStatus(status: ResultStatusType): status is ResultExceptionStatus {
  return status === "403" || status === "404" || status === "500";
}

export function Result(props: ResultProps) {
  const config = useConfig();
  const cfgPart = () =>
    (config().components as Record<string, ComponentStyleConfig<ResultSlots> | undefined>).result;
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("result", props.prefixCls);

  const status = (): ResultStatusType => props.status ?? "info";
  const isException = () => isExceptionStatus(status());
  const hasChildren = () =>
    props.children !== undefined && props.children !== null && props.children !== false;

  const renderIcon = () => {
    if (props.icon !== undefined) return props.icon;
    const s = status();
    if (isExceptionStatus(s)) return EXCEPTION_MAP[s]();
    return ICON_MAP[s]();
  };

  return (
    <div
      class={semantic.cls(
        "root",
        prefix(),
        `${prefix()}-${status()}`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root")}
    >
      <Show when={props.icon !== null}>
        <div
          class={semantic.cls(
            "icon",
            `${prefix()}-icon`,
            isException() && props.icon === undefined && `${prefix()}-image`
          )}
          style={semantic.sty("icon")}
        >
          {renderIcon()}
        </div>
      </Show>
      <Show when={props.title !== undefined && props.title !== null}>
        <div class={semantic.cls("title", `${prefix()}-title`)} style={semantic.sty("title")}>
          {props.title}
        </div>
      </Show>
      <Show when={props.subTitle !== undefined && props.subTitle !== null}>
        <div
          class={semantic.cls("subTitle", `${prefix()}-subtitle`)}
          style={semantic.sty("subTitle")}
        >
          {props.subTitle}
        </div>
      </Show>
      <Show when={props.extra !== undefined && props.extra !== null}>
        <div class={semantic.cls("extra", `${prefix()}-extra`)} style={semantic.sty("extra")}>
          {props.extra}
        </div>
      </Show>
      <Show when={hasChildren()}>
        <div class={semantic.cls("body", `${prefix()}-content`)} style={semantic.sty("body")}>
          {props.children}
        </div>
      </Show>
    </div>
  );
}

export default Result;
