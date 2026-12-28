import { baseProps, type IconProps } from "./types";

export function DoubleLeftIcon(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="m11 17-5-5 5-5" />
      <path d="m18 17-5-5 5-5" />
    </svg>
  );
}
