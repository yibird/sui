import type { JSX } from "@solidjs/web";

export type ComponentCategory =
  | "general"
  | "layout"
  | "navigation"
  | "data-entry"
  | "display"
  | "feedback"
  | "other";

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

export interface DesignTokenDoc {
  name: string;
  description: { zh: string; en: string };
  type: string;
  default: string;
}

export interface FaqDoc {
  question: { zh: string; en: string };
  answer: { zh: string; en: string };
}

export interface ExtraApiTable {
  id?: string;
  title: { zh: string; en: string };
  description?: { zh: string; en: string };
  props: PropDoc[];
}

export interface ComponentDoc {
  name: string;
  slug: string;
  category: ComponentCategory;
  importName?: string;
  subComponents?: string[];
  title: { zh: string; en: string };
  description: { zh: string; en: string };
  whenToUse?: { zh: string[]; en: string[] };
  howToUse?: {
    description: { zh: string; en: string };
    code: string;
  };
  demos: DemoItem[];
  props: PropDoc[];
  semanticSlots: SemanticSlotDoc[];
  extraTables?: ExtraApiTable[];
  designTokens?: DesignTokenDoc[];
  faq?: FaqDoc[];
}
