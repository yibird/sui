import { createEffect, createSignal, Show } from "solid-js";
import { Button, message } from "@s-design/sui";
import { copyToClipboard } from "../utils";
import { CheckIcon, CopyIcon } from "@icons";
import { t } from "../state";
import type { DemoItem } from "../demos/types";
import { HighlightedCode } from "./CodeBlock";

export interface DemoBoxProps {
  demo: DemoItem;
  forceShowCode?: boolean;
  expandSignalVersion?: number;
}

export function DemoBox(props: DemoBoxProps) {
  const [showCode, setShowCode] = createSignal(false);
  const [copied, setCopied] = createSignal(false);

  createEffect(
    () => ({ ver: props.expandSignalVersion, force: props.forceShowCode }),
    ({ ver, force }) => {
      if (ver && force !== undefined) {
        setShowCode(force);
      }
    }
  );

  const handleCopy = async () => {
    const ok = await copyToClipboard(props.demo.code);
    if (ok) {
      setCopied(true);
      message.success(t("代码已复制", "Code copied"));
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const scrollToDemo = (e: MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById(props.demo.id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section class="site-demo" id={props.demo.id}>
      <div class="site-demo-frame">
        <div class="site-demo-canvas">{props.demo.render()}</div>

        <div class="site-demo-meta">
          <div class="site-demo-title-row">
            <a class="site-demo-title" href={`#${props.demo.id}`} onClick={scrollToDemo}>
              {t(props.demo.title.zh, props.demo.title.en)}
            </a>
          </div>
          <p class="site-demo-desc">{t(props.demo.description.zh, props.demo.description.en)}</p>
        </div>

        <div class="site-demo-actions">
          <Button
            type="text"
            size="small"
            icon={copied() ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
            onClick={handleCopy}
          >
            {copied() ? t("已复制", "Copied") : t("复制代码", "Copy Code")}
          </Button>
          <Button
            type="text"
            size="small"
            aria-expanded={showCode() ? "true" : "false"}
            icon={
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
              </svg>
            }
            onClick={() => setShowCode((v) => !v)}
          >
            {showCode() ? t("收起代码", "Hide Code") : t("查看代码", "Show Code")}
          </Button>
        </div>

        <Show when={showCode()}>
          <div class="site-demo-code">
            <pre>
              <HighlightedCode code={props.demo.code} />
            </pre>
          </div>
        </Show>
      </div>
    </section>
  );
}
