import { For, Show } from "solid-js";
import { t } from "../state";
import type { PropDoc, SemanticSlotDoc } from "../demos/types";

export function PropsTable(props: {
  title?: { zh: string; en: string };
  rows: PropDoc[];
}) {
  return (
    <div>
      <Show when={props.title}>
        <h3 style={{ margin: "20px 0 8px", "font-size": "15px", "font-weight": 600 }}>
          {t(props.title!.zh, props.title!.en)}
        </h3>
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
