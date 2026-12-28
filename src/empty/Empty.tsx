import { Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { isNullish, isString, resolveSemantic } from "_utils/index";
import { EmptyDefaultIllustration, EmptySimpleIllustration } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import type { EmptyProps } from "./types";
import "./style/index.less";

const PRESENTED_IMAGE_DEFAULT = Symbol("s-empty-default");
const PRESENTED_IMAGE_SIMPLE = Symbol("s-empty-simple");

function EmptyBase(props: EmptyProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("empty");
  const locale = useLocale("Empty");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("empty", props.prefixCls);

  const effectiveImage = () => (props.image !== undefined ? props.image : cfgPart()?.image);
  const isSimple = () => (effectiveImage() as unknown) === PRESENTED_IMAGE_SIMPLE;
  const desc = () => (props.description === undefined ? locale().description : props.description);
  const hasDescription = () => desc() !== false && desc() !== null;
  const hasFooter = () => !isNullish(props.children) && props.children !== false;

  const renderImage = () => {
    const img = effectiveImage() as unknown;
    if (img === undefined || img === PRESENTED_IMAGE_DEFAULT) {
      return <EmptyDefaultIllustration />;
    }
    if (img === PRESENTED_IMAGE_SIMPLE) {
      return <EmptySimpleIllustration />;
    }
    if (isString(img)) {
      return (
        <img src={img} draggable="false" alt={isString(desc()) ? (desc() as string) : "empty"} />
      );
    }
    return effectiveImage();
  };

  return (
    <div
      class={semantic.cls(
        "root",
        prefix(),
        isSimple() && `${prefix()}-simple`,
        isSimple() && `${prefix()}-normal`,
        config().direction === "rtl" && `${prefix()}-rtl`,
        !hasDescription() && !hasFooter() && `${prefix()}-image-only`,
        props.rootClass
      )}
      style={semantic.sty("root")}
    >
      <div
        class={semantic.cls("image", `${prefix()}-image`)}
        style={semantic.sty("image", props.imageStyle)}
      >
        {renderImage()}
      </div>
      <Show when={hasDescription()}>
        <p
          class={semantic.cls("description", `${prefix()}-description`)}
          style={semantic.sty("description")}
        >
          {desc()}
        </p>
      </Show>
      <Show when={hasFooter()}>
        <div class={semantic.cls("footer", `${prefix()}-footer`)} style={semantic.sty("footer")}>
          {props.children}
        </div>
      </Show>
    </div>
  );
}

export const Empty = Object.assign(EmptyBase, {
  PRESENTED_IMAGE_DEFAULT: PRESENTED_IMAGE_DEFAULT as unknown as JSX.Element,
  PRESENTED_IMAGE_SIMPLE: PRESENTED_IMAGE_SIMPLE as unknown as JSX.Element,
});
export default Empty;
