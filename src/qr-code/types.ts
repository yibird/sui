import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { Locale } from "../locale/types";
import type { QRErrorLevel } from "./encoder";

export type QRCodeSlots = "root" | "cover";
export type QRCodeStatus = "active" | "expired" | "loading" | "scanned";
export type QRCodeType = "canvas" | "svg";

export interface QRCodeStatusRenderInfo {
  status: Exclude<QRCodeStatus, "active">;
  locale: Locale["QRCode"];
  onRefresh?: () => void;
}

export interface QRCodeProps extends SemanticProps<QRCodeSlots, QRCodeProps> {
  value: string | string[];
  type?: QRCodeType;
  size?: number;
  icon?: string;
  iconSize?: number | { width: number; height: number };
  color?: string;
  bgColor?: string;
  marginSize?: number;
  bordered?: boolean;
  errorLevel?: QRErrorLevel;
  boostLevel?: boolean;
  status?: QRCodeStatus;
  statusRender?: (info: QRCodeStatusRenderInfo) => JSX.Element;
  onRefresh?: () => void;
}

export type { QRErrorLevel };
