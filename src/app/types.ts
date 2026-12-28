import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { ComponentBaseProps } from "_utils/index";
import type { MessageConfigOptions, MessageInstance } from "../message/types";
import type { ModalStaticFunctions } from "../modal/types";
import type { NotificationConfigOptions, NotificationInstance } from "../notification/types";

export interface UseAppProps {
  message: MessageInstance;
  modal: ModalStaticFunctions;
  notification: NotificationInstance;
}

export type AppRef = UseAppProps;

export interface AppConfig {
  message?: MessageConfigOptions;
  notification?: NotificationConfigOptions;
}

export interface AppProps
  extends
    ParentProps,
    ComponentBaseProps,
    AppConfig,
    Omit<JSX.HTMLAttributes<HTMLElement>, "ref" | "style" | "class" | "children"> {
  class?: string;
  style?: JSX.CSSProperties | string;
  component?: keyof JSX.IntrinsicElements | false;
  ref?: (api: AppRef) => void;
}
