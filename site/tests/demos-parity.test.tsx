import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { ConfigProvider } from "@s-design/sui";
import { ALL_COMPONENT_DOCS } from "../demos";
import { ComponentPage } from "../pages/ComponentPage";
import { setLang } from "../state";
import type { ComponentDoc } from "../demos/types";

import { alertDoc } from "../demos/components/alert";
import { anchorDoc } from "../demos/components/anchor";
import { appDoc } from "../demos/components/app";
import { autoCompleteDoc } from "../demos/components/auto-complete";
import { avatarDoc } from "../demos/components/avatar";
import { badgeDoc } from "../demos/components/badge";
import { borderBeamDoc } from "../demos/components/border-beam";
import { calendarDoc } from "../demos/components/calendar";
import { cardDoc } from "../demos/components/card";
import { cascaderDoc } from "../demos/components/cascader";
import { checkboxDoc } from "../demos/components/checkbox";
import { colorPickerDoc } from "../demos/components/color-picker";
import { configProviderDoc } from "../demos/components/config-provider";
import { datePickerDoc } from "../demos/components/date-picker";
import { drawerDoc } from "../demos/components/drawer";
import { dropdownDoc } from "../demos/components/dropdown";
import { formDoc } from "../demos/components/form";
import { imageDoc } from "../demos/components/image";
import { inputDoc } from "../demos/components/input";
import { inputNumberDoc } from "../demos/components/input-number";
import { listyDoc } from "../demos/components/listy";
import { mentionsDoc } from "../demos/components/mentions";
import { menuDoc } from "../demos/components/menu";
import { messageDoc } from "../demos/components/message";
import { modalDoc } from "../demos/components/modal";
import { paginationDoc } from "../demos/components/pagination";
import { qrCodeDoc } from "../demos/components/qr-code";
import { radioDoc } from "../demos/components/radio";
import { selectDoc } from "../demos/components/select";
import { skeletonDoc } from "../demos/components/skeleton";
import { sliderDoc } from "../demos/components/slider";
import { spinDoc } from "../demos/components/spin";
import { stepsDoc } from "../demos/components/steps";
import { tableDoc } from "../demos/components/table";
import { tabsDoc } from "../demos/components/tabs";
import { tagDoc } from "../demos/components/tag";
import { timePickerDoc } from "../demos/components/time-picker";
import { timelineDoc } from "../demos/components/timeline";
import { tooltipDoc } from "../demos/components/tooltip";
import { tourDoc } from "../demos/components/tour";
import { treeDoc } from "../demos/components/tree";
import { treeSelectDoc } from "../demos/components/tree-select";
import { uploadDoc } from "../demos/components/upload";

const cleanups: Array<() => void> = [];

function mount(factory: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(() => <ConfigProvider>{factory() as never}</ConfigProvider>, container);
  flush();
  const cleanup = () => {
    dispose();
    container.remove();
  };
  cleanups.push(cleanup);
  return { container, cleanup };
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  document.body.querySelectorAll("[data-s-message-root]").forEach((el) => el.remove());
  document.body.querySelectorAll(".s-popup, .s-tooltip, dialog").forEach((el) => el.remove());
  vi.restoreAllMocks();
});

const REQUIRED_DEMOS: Array<{ doc: ComponentDoc; ids: string[] }> = [
  // nav & display
  { doc: avatarDoc, ids: ["fallback"] },
  { doc: badgeDoc, ids: ["title"] },
  { doc: borderBeamDoc, ids: ["non-uniform-radius", "component-token"] },
  { doc: cardDoc, ids: ["component-token"] },
  { doc: listyDoc, ids: ["scroll-to"] },
  { doc: menuDoc, ids: ["horizontal-dark"] },
  { doc: paginationDoc, ids: ["wireframe"] },
  { doc: tabsDoc, ids: ["card-top"] },
  // entry core
  { doc: autoCompleteDoc, ids: ["auto-complete-and-select"] },
  {
    doc: formDoc,
    ids: ["component-token", "custom-feedback-icons", "dynamic-form-items-no-style", "ref-item"],
  },
  { doc: inputNumberDoc, ids: ["addon"] },
  { doc: mentionsDoc, ids: ["component-token"] },
  // entry pickers
  { doc: cascaderDoc, ids: ["component-token"] },
  { doc: colorPickerDoc, ids: ["presets-line-gradient"] },
  { doc: selectDoc, ids: ["option-label-center"] },
  { doc: sliderDoc, ids: ["component-token"] },
  { doc: timePickerDoc, ids: ["colored-popup"] },
  { doc: uploadDoc, ids: ["file-type", "component-token"] },
  // display & feedback
  { doc: alertDoc, ids: ["component-token"] },
  { doc: appDoc, ids: ["myPage", "myPage2"] },
  { doc: configProviderDoc, ids: ["prefix-cls", "use-config-display", "warning"] },
  { doc: drawerDoc, ids: ["config-provider", "no-mask"] },
  { doc: modalDoc, ids: ["nested"] },
  { doc: qrCodeDoc, ids: ["style-class"] },
  { doc: skeletonDoc, ids: ["componentToken"] },
  { doc: tableDoc, ids: ["tree-table-ellipsis", "tree-table-preserveSelectedRowKeys"] },
  { doc: tagDoc, ids: ["borderless"] },
  { doc: timelineDoc, ids: ["component-token"] },
  { doc: tooltipDoc, ids: ["auto-adjust-overflow", "destroy-on-close"] },
];

const REQUIRED_SEMANTIC_SLOTS: Array<{ doc: ComponentDoc; slots: string[] }> = [
  // nav & display
  { doc: anchorDoc, slots: ["item", "itemTitle"] },
  { doc: badgeDoc, slots: ["content"] },
  { doc: dropdownDoc, slots: ["itemContent", "itemTitle"] },
  {
    doc: menuDoc,
    slots: [
      "root",
      "list",
      "itemContent",
      "itemTitle",
      "subMenu.list",
      "subMenu.item",
      "subMenu.itemIcon",
      "subMenu.itemContent",
      "subMenu.itemTitle",
    ],
  },
  {
    doc: stepsDoc,
    slots: [
      "itemContent",
      "itemHeader",
      "itemIcon",
      "itemRail",
      "itemSection",
      "itemSubtitle",
      "itemTitle",
    ],
  },
  // entry core
  {
    doc: autoCompleteDoc,
    slots: [
      "prefix",
      "content",
      "placeholder",
      "clear",
      "popup.root",
      "popup.list",
      "popup.listItem",
    ],
  },
  { doc: checkboxDoc, slots: ["item", "itemIcon", "itemLabel"] },
  { doc: formDoc, slots: ["extra", "help", "helpItem"] },
  {
    doc: inputDoc,
    slots: ["clear", "textarea", "separator", "button.root", "button.icon", "button.content"],
  },
  { doc: inputNumberDoc, slots: ["clear"] },
  { doc: mentionsDoc, slots: ["suffix"] },
  { doc: radioDoc, slots: ["item", "itemIcon", "itemLabel"] },
  // entry pickers
  { doc: cascaderDoc, slots: ["itemRemove"] },
  { doc: colorPickerDoc, slots: ["popup.container"] },
  {
    doc: datePickerDoc,
    slots: ["popup.header", "popup.body", "popup.content", "popup.item"],
  },
  { doc: selectDoc, slots: ["itemRemove"] },
  { doc: timePickerDoc, slots: ["popup.item"] },
  { doc: treeSelectDoc, slots: ["itemRemove", "popup.itemSwitcher", "popup.itemTitle"] },
  // display & feedback
  { doc: alertDoc, slots: ["section", "actions"] },
  { doc: calendarDoc, slots: ["content", "item", "itemContent"] },
  { doc: drawerDoc, slots: ["section", "dragger"] },
  {
    doc: imageDoc,
    slots: [
      "popup.root",
      "popup.mask",
      "popup.body",
      "popup.footer",
      "popup.actions",
      "popup.close",
    ],
  },
  { doc: messageDoc, slots: ["list", "listContent", "wrapper", "title"] },
  { doc: skeletonDoc, slots: ["content"] },
  { doc: spinDoc, slots: ["section", "description"] },
  {
    doc: tableDoc,
    slots: [
      "section",
      "content",
      "header.table",
      "header.wrapper",
      "header.row",
      "header.cell",
      "body.wrapper",
      "body.row",
      "body.cell",
      "pagination.root",
      "pagination.item",
    ],
  },
  { doc: tooltipDoc, slots: ["container"] },
  { doc: tourDoc, slots: ["close", "indicator"] },
  { doc: treeDoc, slots: ["itemSwitcher"] },
];

describe("All Component Docs Parity", () => {
  it("mounts every ComponentPage across all component docs without STRICT_READ_UNTRACKED warnings", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    setLang("zh");

    expect(ALL_COMPONENT_DOCS.length).toBeGreaterThanOrEqual(70);
    for (const doc of ALL_COMPONENT_DOCS) {
      const mounted = mount(() => <ComponentPage doc={doc} />);
      expect(mounted.container.textContent?.length ?? 0, doc.slug).toBeGreaterThan(0);
      expect(mounted.container.textContent, doc.slug).toContain(doc.name);
      mounted.cleanup();
    }

    const strictWarnings = [...warnSpy.mock.calls, ...errSpy.mock.calls].filter((args) =>
      args.some((a) => String(a).includes("STRICT_READ_UNTRACKED"))
    );
    expect(strictWarnings).toEqual([]);
  }, 30000);

  it("mounts all required demos cleanly with multi-line code and zero STRICT_READ_UNTRACKED warnings", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    for (const { doc, ids } of REQUIRED_DEMOS) {
      for (const id of ids) {
        const demo = doc.demos.find((entry) => entry.id === id);
        expect(demo, `${doc.slug} missing demo "${id}"`).toBeDefined();
        expect(demo!.code.trim().split("\n").length, `${doc.slug}#${id}`).toBeGreaterThan(1);
        const mounted = mount(() => demo!.render());
        expect(mounted.container.childNodes.length, `${doc.slug}#${id}`).toBeGreaterThan(0);
        mounted.cleanup();
      }
    }

    const strictWarnings = [...warnSpy.mock.calls, ...errSpy.mock.calls].filter((args) =>
      args.some((a) => String(a).includes("STRICT_READ_UNTRACKED"))
    );
    expect(strictWarnings).toEqual([]);
  }, 30000);

  it("enforces documentation hygiene rules across all docs", () => {
    for (const doc of ALL_COMPONENT_DOCS) {
      const seenIds = new Set<string>();
      for (const demo of doc.demos) {
        expect(seenIds.has(demo.id), `duplicate demo id ${demo.id} in ${doc.slug}`).toBe(false);
        seenIds.add(demo.id);
        expect(demo.code.trim().length, `${doc.slug}:${demo.id} empty code`).toBeGreaterThan(0);
      }
      for (const prop of doc.props) {
        expect(prop.name.includes(" / "), `merged prop "${prop.name}" in ${doc.slug}`).toBe(false);
        if (doc.slug !== "config-provider") {
          expect(prop.name, `component-level prefixCls in ${doc.slug}`).not.toBe("prefixCls");
        }
      }
    }

    const tsExtra = treeSelectDoc.extraTables?.find((tbl) => tbl.title.en === "TreeSelectNode");
    expect(tsExtra).toBeDefined();
    const fieldNames = tsExtra!.props.map((p) => p.name);
    for (const key of ["checkable", "disableCheckbox", "isLeaf", "selectable", "key", "title"]) {
      expect(fieldNames).toContain(key);
    }

    for (const { doc, slots } of REQUIRED_SEMANTIC_SLOTS) {
      const docSlots = new Set((doc.semanticSlots ?? []).map((s) => s.slot));
      for (const slot of slots) {
        expect(docSlots.has(slot), `${doc.slug} semanticSlots missing "${slot}"`).toBe(true);
      }
    }
  });
});
