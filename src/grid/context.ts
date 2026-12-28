import { createContext, type Accessor } from "solid-js";
import type { GridContextValue } from "./types";

export const GridContext = createContext<Accessor<GridContextValue>>(() => ({
  gutter: [0, 0],
}));
