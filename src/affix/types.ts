import type { ParentProps } from "solid-js";
import type { SemanticProps } from "_utils/index";

export interface AffixRef {
  updatePosition: () => void;
}

export interface AffixProps extends ParentProps, SemanticProps<"root", AffixProps> {
  offsetTop?: number;
  offsetBottom?: number;
  target?: () => HTMLElement | Window | null;
  onChange?: (affixed: boolean) => void;
  ref?: (api: AffixRef) => void;
}
