import { For, Show } from "solid-js";
import { t } from "../state";
import type { DesignTokenDoc, PropDoc, SemanticSlotDoc } from "../demos/types";

export function PropsTable(props: {
  id?: string;
  title?: { zh: string; en: string };
  description?: { zh: string; en: string };
  rows: PropDoc[];
}) {
  return (
    <div>
      <Show when={props.title}>
        <h3 id={props.id} class="site-sub-section-title">
          {t(props.title!.zh, props.title!.en)}
        </h3>
      </Show>
      <Show when={props.description}>
        <p class="site-sub-section-desc">{t(props.description!.zh, props.description!.en)}</p>
      </Show>
      <div class="site-table-wrap">
        <table class="site-table">
          <thead>
            <tr>
              <th>{t("属性", "Prop")}</th>
              <th>{t("说明", "Description")}</th>
              <th>{t("类型", "Type")}</th>
              <th>{t("默认值", "Default")}</th>
            </tr>
          </thead>
          <tbody>
            <For each={props.rows}>
              {(row) => (
                <tr>
                  <td class="site-prop-name">{row.name}</td>
                  <td>{t(row.description.zh, row.description.en)}</td>
                  <td class="site-prop-type">{row.type}</td>
                  <td>
                    <code>{row.default ?? "-"}</code>
                  </td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SemanticSlotsTable(props: { slots: SemanticSlotDoc[] }) {
  return (
    <div class="site-table-wrap">
      <table class="site-table">
        <thead>
          <tr>
            <th>{t("插槽名称", "Slot")}</th>
            <th>{t("对应 DOM 区域", "Target element")}</th>
            <th>{t("用法", "Usage")}</th>
          </tr>
        </thead>
        <tbody>
          <For each={props.slots}>
            {(item) => (
              <tr>
                <td class="site-prop-name">{item.slot}</td>
                <td>{t(item.description.zh, item.description.en)}</td>
                <td>
                  <code>{`classes={{ ${item.slot}: "..." }} styles={{ ${item.slot}: { ... } }}`}</code>
                </td>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </div>
  );
}

export function DesignTokensTable(props: { tokens: DesignTokenDoc[] }) {
  return (
    <div class="site-table-wrap">
      <table class="site-table">
        <thead>
          <tr>
            <th>{t("Token 名称", "Token Name")}</th>
            <th>{t("描述", "Description")}</th>
            <th>{t("类型", "Type")}</th>
            <th>{t("默认值", "Default")}</th>
          </tr>
        </thead>
        <tbody>
          <For each={props.tokens}>
            {(tok) => (
              <tr>
                <td class="site-prop-name">{tok.name}</td>
                <td>{t(tok.description.zh, tok.description.en)}</td>
                <td class="site-prop-type">{tok.type}</td>
                <td>
                  <code>{tok.default}</code>
                </td>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </div>
  );
}
