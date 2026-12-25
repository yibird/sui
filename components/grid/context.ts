import { createContext, type Accessor } from "solid-js";

export interface GridContextValue {
  gutter: [number, number];
}

export const GridContext = createContext<Accessor<GridContextValue>>(() => ({
  gutter: [0, 0],
}));
