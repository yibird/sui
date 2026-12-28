import { baseProps, type IconProps } from "./types";

export function SwapIcon(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="m16 3 4 4-4 4" />
      <path d="M20 7H4" />
      <path d="m8 21-4-4 4-4" />
      <path d="M4 17h16" />
    </svg>
  );
}
