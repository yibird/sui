import { useConfig } from "./useConfig";
import type { Locale } from "../components/locale/types";

export function useLocale<K extends Exclude<keyof Locale, "locale">>(
  componentName: K,
  defaultLocale?: Partial<Locale[K]>
): () => Locale[K] {
  const config = useConfig();
  return () => {
    const ctxLocale = config().locale[componentName];
    if (!defaultLocale) return ctxLocale;
    return { ...ctxLocale, ...defaultLocale };
  };
}
