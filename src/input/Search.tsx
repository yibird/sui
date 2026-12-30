import { createSignal, omit, untrack } from "solid-js";
import { isBool, resolveSemantic } from "_utils/index";
import { Search as SearchIcon } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useFormItemControl } from "../form/useFormItem";
import { normalizeSize } from "../config-provider/context";
import { Button } from "../button";
import { SpaceCompact } from "../space";
import { InputBase } from "./InputBase";
import type { InputProps, SearchProps } from "./types";

export function Search(props: SearchProps) {
  const config = useConfig();
  const isZh = () => Boolean(config().locale?.locale?.toLowerCase().startsWith("zh"));
  const searchCfg = useComponentConfig("inputSearch");
  const semantic = resolveSemantic(searchCfg, () => props as never);
  const formItem = useFormItemControl({ size: () => props.size, disabled: () => props.disabled });
  const [innerVal, setInnerVal] = createSignal(
    untrack(() => props.value ?? props.defaultValue ?? "")
  );
  const rest = omit(
    props,
    "enterButton",
    "loading",
    "searchIcon",
    "onSearch",
    "classes",
    "styles",
    "class",
    "style",
    "rootClass"
  );

  const currentVal = () => {
    if (props.value !== undefined) return props.value;
    if (formItem.isBound()) return formItem.getValue<string>(undefined) ?? "";
    return innerVal();
  };

  return (
    <SpaceCompact
      class={semantic.cls(
        "root",
        `${config().getPrefixCls("input")}-search`,
        config().direction === "rtl" && `${config().getPrefixCls("input")}-search-rtl`
      )}
      style={semantic.sty("root")}
      size={normalizeSize(formItem.size())}
    >
      <InputBase
        {...(rest as InputProps)}
        variant={props.variant ?? searchCfg()?.variant}
        allowClear={props.allowClear ?? searchCfg()?.allowClear}
        autoComplete={
          props.autoComplete ??
          props.autocomplete ??
          searchCfg()?.autoComplete ??
          searchCfg()?.autocomplete
        }
        classes={{
          input: semantic.cls("input"),
          prefix: semantic.cls("prefix"),
          suffix: semantic.cls("suffix"),
          clear: semantic.cls("clear"),
          count: semantic.cls("count"),
        }}
        styles={{
          input: semantic.sty("input"),
          prefix: semantic.sty("prefix"),
          suffix: semantic.sty("suffix"),
          clear: semantic.sty("clear"),
          count: semantic.sty("count"),
        }}
        onInput={(e) => {
          setInnerVal(e.currentTarget.value);
          props.onInput?.(e);
        }}
        onClear={() => {
          setInnerVal("");
          props.onClear?.();
          props.onSearch?.("", undefined, { source: "clear" });
        }}
        onPressEnter={(e) => {
          props.onPressEnter?.(e);
          if (props.loading) return;
          props.onSearch?.(e.currentTarget.value, e, { source: "input" });
        }}
      />
      <Button
        type={props.enterButton ? "primary" : "default"}
        size={normalizeSize(formItem.size())}
        loading={props.loading}
        disabled={formItem.disabled()}
        class={semantic.cls("button.root")}
        style={semantic.sty("button.root")}
        classes={{
          icon: semantic.cls("button.icon"),
          content: semantic.cls("button.content"),
        }}
        styles={{
          icon: semantic.sty("button.icon"),
          content: semantic.sty("button.content"),
        }}
        icon={
          props.enterButton && !isBool(props.enterButton)
            ? undefined
            : (props.searchIcon ?? searchCfg()?.searchIcon ?? <SearchIcon size={15} />)
        }
        aria-label={isZh() ? "搜索" : "Search"}
        onClick={(e) => props.onSearch?.(currentVal(), e, { source: "input" })}
      >
        {props.enterButton && !isBool(props.enterButton) ? props.enterButton : undefined}
      </Button>
    </SpaceCompact>
  );
}
