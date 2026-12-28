import { createContext, type Accessor } from "solid-js";
import type { SizeType } from "../config-provider/context";

export interface SpaceCompactContextValue {
  compactSize?: SizeType;
  compactDirection?: "horizontal" | "vertical";
  isCompact: boolean;
}

export const SpaceCompactContext = createContext<Accessor<SpaceCompactContextValue>>(() => ({
  isCompact: false,
}));
