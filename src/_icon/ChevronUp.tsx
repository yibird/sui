import { baseProps, type IconProps } from "./types";

export function ChevronUp(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="m18 15-6-6-6 6" />
    </svg>
  );
}
