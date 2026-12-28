import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type CarouselSlots = "root" | "list" | "track" | "slide" | "dots" | "dot" | "arrow";
export type CarouselEffect = "scrollx" | "fade";
export type DotPlacement = "top" | "bottom" | "start" | "end";

export interface CarouselRef {
  nativeElement?: HTMLDivElement | null;
  goTo: (slide: number, dontAnimate?: boolean) => void;
  next: () => void;
  prev: () => void;
  autoPlay?: (playType?: "update" | "leave" | "blur") => void;
}

export interface CarouselProps extends SemanticProps<CarouselSlots, CarouselProps> {
  id?: string;
  effect?: CarouselEffect;
  autoplay?: boolean | { dotDuration?: boolean };
  autoplaySpeed?: number;
  dotPlacement?: DotPlacement;
  dotPosition?: "top" | "bottom" | "left" | "right";
  dots?: boolean | { class?: string; className?: string };
  vertical?: boolean;
  rtl?: boolean;
  slickGoTo?: number;
  arrows?: boolean;
  prevArrow?: JSX.Element;
  nextArrow?: JSX.Element;
  infinite?: boolean;
  speed?: number;
  draggable?: boolean;
  waitForAnimate?: boolean;
  adaptiveHeight?: boolean;
  initialSlide?: number;
  beforeChange?: (current: number, next: number) => void;
  afterChange?: (current: number) => void;
  ref?: (api: CarouselRef) => void;
  children?: JSX.Element;
}
