import { generalDocs } from "./general";
import { layoutDocs } from "./layout";
import { navigationDocs } from "./navigation";
import { dataEntryDocs } from "./dataEntry";
import { displayDocs } from "./display";
import { feedbackDocs } from "./feedback";
import { otherDocs } from "./other";
import type { ComponentDoc } from "./types";

export const ALL_COMPONENT_DOCS: ComponentDoc[] = [
  ...generalDocs,
  ...layoutDocs,
  ...navigationDocs,
  ...dataEntryDocs,
  ...displayDocs,
  ...feedbackDocs,
  ...otherDocs,
];

export function findComponentDoc(slug: string): ComponentDoc | undefined {
  return ALL_COMPONENT_DOCS.find((d) => d.slug === slug);
}
