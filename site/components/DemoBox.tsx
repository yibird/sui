import { createSignal } from "solid-js";
import { Button, message, Segmented } from "@sui";
import { copyToClipboard, CopyIcon, CheckIcon } from "_utils/index";
import { t } from "../state";
import type { DemoItem } from "../demos/types";

export function DemoBox(props: { demo: DemoItem }) {
  const [tab, setTab] = createSignal<"preview" | "code">("preview");
  const [copied, setCopied] = createSignal(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(props.demo.code);
    if (ok) {
      setCopied(true);
      message.success(t("代码已复制", "Code copied"));
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <section class="site-demo" id={props.demo.id}>
      <div class="site-demo-head">
        <div>
          <h3 class="site-demo-title">{t(props.demo.title.zh, props.demo.title.en)}</h3>
          <p class="site-demo-desc">{t(props.demo.description.zh, props.demo.description.en)}</p>
        </div>
      </div>

      <div class="site-demo-frame">
        <div class="site-demo-toolbar">
          <Segmented
            size="small"
            value={tab()}
            onChange={(val) => setTab(val as "preview" | "code")}
            options={[
              { label: t("预览", "Preview"), value: "preview" },
              { label: t("代码", "Code"), value: "code" },
            ]}
          />
          <Button
            type="text"
            size="small"
            icon={copied() ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
            onClick={handleCopy}
          >
            {copied() ? t("已复制", "Copied") : t("复制", "Copy")}
          </Button>
        </div>

        {tab() === "preview" ? (
          <div class="site-demo-canvas">{props.demo.render()}</div>
        ) : (
          <div class="site-demo-code">
            <pre>
              <code>{props.demo.code}</code>
            </pre>
          </div>
        )}
      </div>
    </section>
  );
}
