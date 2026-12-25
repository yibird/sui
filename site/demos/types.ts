import type { JSX } from "@solidjs/web";

export type ComponentCategory = "general" | "layout" | "navigation" | "display" | "feedback";

export interface DemoItem {
  id: string;
  title: { zh: string; en: string };
  description: { zh: string; en: string };
  code: string;
  render: () => JSX.Element;
}

export interface PropDoc {
  name: string;
  description: { zh: string; en: string };
  type: string;
  default?: string;
}

export interface SemanticSlotDoc {
  slot: string;
  description: { zh: string; en: string };
}

export interface ComponentDoc {
  name: string;
  slug: string;
  category: ComponentCategory;
  title: { zh: string; en: string };
  description: { zh: string; en: string };
  demos: DemoItem[];
  props: PropDoc[];
  semanticSlots: SemanticSlotDoc[];
  extraTables?: Array<{
    title: { zh: string; en: string };
    props: PropDoc[];
  }>;
}
