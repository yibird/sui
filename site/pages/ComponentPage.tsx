import { For, Show } from "solid-js";
import { Breadcrumb, Tag } from "@sui";
import { DemoBox } from "../components/DemoBox";
import { PropsTable, SemanticSlotsTable } from "../components/PropsTable";
import { CATEGORY_LABELS } from "../components/SiteSidebar";
import { navigate, t } from "../state";
import type { ComponentDoc } from "../demos/types";

export function ComponentPage(props: { doc: ComponentDoc }) {
  const catLabel = () => CATEGORY_LABELS[props.doc.category];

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
        <div style={{ display: "flex", "align-items": "center", gap: "10px", "flex-wrap": "wrap" }}>
          <h1 class="site-page-title">
            {props.doc.name}{" "}
            <span style={{ "font-weight": 400, color: "var(--sui-fg-muted)", "font-size": "24px" }}>
              {t(props.doc.title.zh, "")}
            </span>
          </h1>
          <Tag color="default" variant="filled">
            {`import { ${props.doc.name} } from "sui/${props.doc.slug}"`}
          </Tag>
        </div>
        <p class="site-page-desc">{t(props.doc.description.zh, props.doc.description.en)}</p>
      </div>

      <For each={props.doc.demos}>{(demo) => <DemoBox demo={demo} />}</For>

      <h2 class="site-section-title" id="api">
        API
      </h2>
      <PropsTable rows={props.doc.props} />

      <Show when={props.doc.extraTables}>
        <For each={props.doc.extraTables}>
          {(tbl) => <PropsTable title={tbl.title} rows={tbl.props} />}
        </For>
      </Show>

      <h2 class="site-section-title" id="semantic-dom">
        {t("语义化 DOM (classes / styles)", "Semantic DOM (classes / styles)")}
      </h2>
      <SemanticSlotsTable slots={props.doc.semanticSlots} />
    </article>
  );
}
