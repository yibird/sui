import { createSignal, For, Show } from "solid-js";
import { Breadcrumb, Button } from "@s-design/sui";
import { CodeBlock } from "../components/CodeBlock";
import { DemoBox } from "../components/DemoBox";
import { DesignTokensTable, PropsTable, SemanticSlotsTable } from "../components/PropsTable";
import { CATEGORY_LABELS } from "../components/SiteSidebar";
import { navigate, t } from "../state";
import type { ComponentDoc } from "../demos/types";

export function ComponentPage(props: { doc: ComponentDoc }) {
  const catLabel = () => CATEGORY_LABELS[props.doc.category];
  const [expandAll, setExpandAll] = createSignal(false);
  const [expandVer, setExpandVer] = createSignal(0);

  const toggleExpandAll = () => {
    setExpandAll((prev) => !prev);
    setExpandVer((v) => v + 1);
  };

  return (
    <article>
      <div class="site-page-header">
        <Breadcrumb
          items={[
            {
              title: t("组件", "Components"),
              onClick: () => navigate({ kind: "component", name: "button" }),
            },
            { title: t(catLabel().zh, catLabel().en) },
            { title: props.doc.name },
          ]}
        />
        <h1 class="site-page-title">
          {props.doc.name}{" "}
          <span style={{ "font-weight": 400, color: "var(--s-fg-muted)", "font-size": "24px" }}>
            {t(props.doc.title.zh, "")}
          </span>
        </h1>
        <p class="site-page-desc">{t(props.doc.description.zh, props.doc.description.en)}</p>
      </div>

      <Show when={props.doc.whenToUse}>
        <section>
          <h2 class="site-section-title" id="when-to-use">
            {t("何时使用", "When To Use")}
          </h2>
          <ul class="site-when-to-use">
            <For
              each={t(props.doc.whenToUse!.zh.join("\n"), props.doc.whenToUse!.en.join("\n")).split(
                "\n"
              )}
            >
              {(item) => <li>{item}</li>}
            </For>
          </ul>
        </section>
      </Show>

      <Show when={props.doc.howToUse}>
        <section>
          <h2 class="site-section-title" id="how-to-use">
            {t("如何使用", "How To Use")}
          </h2>
          <p class="site-prose-p">
            {t(props.doc.howToUse!.description.zh, props.doc.howToUse!.description.en)}
          </p>
          <CodeBlock code={props.doc.howToUse!.code} />
        </section>
      </Show>

      <div class="site-examples-header">
        <h2 class="site-section-title" id="examples">
          {t("代码演示", "Examples")}
        </h2>
        <Button size="small" onClick={toggleExpandAll}>
          {expandAll()
            ? t("收起全部代码", "Collapse All Code")
            : t("展开全部代码", "Expand All Code")}
        </Button>
      </div>

      <For each={props.doc.demos}>
        {(demo) => (
          <DemoBox demo={demo} forceShowCode={expandAll()} expandSignalVersion={expandVer()} />
        )}
      </For>

      <h2 class="site-section-title" id="api">
        API
      </h2>
      <PropsTable rows={props.doc.props} />

      <Show when={props.doc.extraTables}>
        <For each={props.doc.extraTables}>
          {(tbl, i) => (
            <PropsTable
              id={tbl.id ?? `api-sub-${i()}`}
              title={tbl.title}
              description={tbl.description}
              rows={tbl.props}
            />
          )}
        </For>
      </Show>

      <h2 class="site-section-title" id="semantic-dom">
        {t("语义化 DOM (classes / styles)", "Semantic DOM (classes / styles)")}
      </h2>
      <SemanticSlotsTable slots={props.doc.semanticSlots} />

      <Show when={props.doc.designTokens && props.doc.designTokens.length > 0}>
        <h2 class="site-section-title" id="design-token">
          {t("主题变量（Design Token）", "Design Token")}
        </h2>
        <DesignTokensTable tokens={props.doc.designTokens!} />
      </Show>

      <Show when={props.doc.faq && props.doc.faq.length > 0}>
        <h2 class="site-section-title" id="faq">
          FAQ
        </h2>
        <div class="site-faq-list">
          <For each={props.doc.faq}>
            {(item) => (
              <div class="site-faq-item">
                <h3>{t(item.question.zh, item.question.en)}</h3>
                <p>{t(item.answer.zh, item.answer.en)}</p>
              </div>
            )}
          </For>
        </div>
      </Show>
    </article>
  );
}
