export const isBrowser = typeof window !== "undefined" && typeof document !== "undefined";

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!isBrowser) return false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    textarea.focus();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

export const THEME_PRESETS = [
  {
    name: "blue",
    label: { zh: "拂晓蓝", en: "Daybreak Blue" },
    color: "#1677ff",
    darkColor: "#1668dc",
  },
  { name: "cyan", label: { zh: "明青", en: "Cyan" }, color: "#13c2c2", darkColor: "#13a8a8" },
  {
    name: "green",
    label: { zh: "极光绿", en: "Polar Green" },
    color: "#52c41a",
    darkColor: "#49aa19",
  },
  {
    name: "purple",
    label: { zh: "酱紫", en: "Golden Purple" },
    color: "#722ed1",
    darkColor: "#642ab5",
  },
  { name: "magenta", label: { zh: "洋红", en: "Magenta" }, color: "#eb2f96", darkColor: "#cb2b83" },
  {
    name: "orange",
    label: { zh: "日暮橙", en: "Sunset Orange" },
    color: "#fa8c16",
    darkColor: "#d87a16",
  },
  { name: "red", label: { zh: "薄暮红", en: "Dust Red" }, color: "#f5222d", darkColor: "#d32029" },
] as const;
