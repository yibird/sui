import { useContext, type Accessor } from "solid-js";
import {
  ConfigContext,
  type ComponentConfigMap,
  type ConfigContextValue,
} from "../components/config-provider/context";

export function useConfig(): Accessor<ConfigContextValue> {
  return useContext(ConfigContext);
}

export function usePrefixCls(suffixCls?: string, customPrefixCls?: string) {
  const config = useConfig();
  return () => config().getPrefixCls(suffixCls, customPrefixCls);
}

export function useComponentConfig<K extends keyof ComponentConfigMap>(name: K) {
  const config = useConfig();
  return () => config().components[name];
}
