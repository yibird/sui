import { baseProps, type IconProps } from "./types";

export function DoubleRight(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="m6 17 5-5-5-5" />
      <path d="m13 17 5-5-5-5" />
    </svg>
  );
}
