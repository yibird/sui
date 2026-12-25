import { createMemo, Repeat, Show, type ParentProps } from "solid-js";
import { cx, resolveSemantic, toPx, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import "./style/index.less";

export type SkeletonSlots = "root" | "header" | "section" | "avatar" | "title" | "paragraph";

export interface SkeletonAvatarProps extends SemanticProps<"root"> {
  active?: boolean;
  shape?: "circle" | "square";
  size?: "small" | "default" | "large" | number;
}

export interface SkeletonTitleProps {
  width?: number | string;
}

export interface SkeletonParagraphProps {
  rows?: number;
  width?: number | string | Array<number | string>;
}

export interface SkeletonProps extends ParentProps, SemanticProps<SkeletonSlots> {
  prefixCls?: string;
  active?: boolean;
  loading?: boolean;
  round?: boolean;
  avatar?: boolean | SkeletonAvatarProps;
  title?: boolean | SkeletonTitleProps;
  paragraph?: boolean | SkeletonParagraphProps;
}

export interface SkeletonButtonProps extends SemanticProps<"root"> {
  prefixCls?: string;
  active?: boolean;
  block?: boolean;
  size?: "small" | "default" | "large";
  shape?: "default" | "circle" | "round" | "square";
}

export interface SkeletonInputProps extends SemanticProps<"root"> {
  prefixCls?: string;
  active?: boolean;
  block?: boolean;
  size?: "small" | "default" | "large";
}

export interface SkeletonImageProps extends SemanticProps<"root"> {
  prefixCls?: string;
  active?: boolean;
}

export interface SkeletonNodeProps extends ParentProps, SemanticProps<"root"> {
  prefixCls?: string;
  active?: boolean;
  fullSize?: boolean;
}

function SkeletonAvatar(props: SkeletonAvatarProps & { prefixCls?: string }) {
  const config = useConfig();
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("skeleton", props.prefixCls);
  const sizeVal = () => props.size ?? "default";
  const shapeVal = () => props.shape ?? "circle";
  const customStyle = createMemo(() => {
    const s = sizeVal();
    if (typeof s === "number") return { width: `${s}px`, height: `${s}px` };
    return undefined;
  });
  return (
    <span
      class={semantic.cls("root", `${prefix()}-element`, props.active && `${prefix()}-active`)}
      style={semantic.sty("root")}
    >
      <span
        class={cx(
          `${prefix()}-avatar`,
          `${prefix()}-avatar-${shapeVal()}`,
          typeof sizeVal() === "string" &&
            sizeVal() !== "default" &&
            `${prefix()}-avatar-${sizeVal()}`
        )}
        style={customStyle()}
      />
    </span>
  );
}

function SkeletonButton(props: SkeletonButtonProps) {
  const config = useConfig();
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("skeleton", props.prefixCls);
  const size = () => props.size ?? "default";
  const shape = () => props.shape ?? "default";
  return (
    <span
      class={semantic.cls(
        "root",
        `${prefix()}-element`,
        props.active && `${prefix()}-active`,
        props.block && `${prefix()}-block`
      )}
      style={semantic.sty("root")}
    >
      <span
        class={cx(
          `${prefix()}-button`,
          size() !== "default" && `${prefix()}-button-${size()}`,
          shape() !== "default" && `${prefix()}-button-${shape()}`,
          props.block && `${prefix()}-button-block`
        )}
      />
    </span>
  );
}

function SkeletonInput(props: SkeletonInputProps) {
  const config = useConfig();
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("skeleton", props.prefixCls);
  const size = () => props.size ?? "default";
  return (
    <span
      class={semantic.cls(
        "root",
        `${prefix()}-element`,
        props.active && `${prefix()}-active`,
        props.block && `${prefix()}-block`
      )}
      style={semantic.sty("root")}
    >
      <span
        class={cx(
          `${prefix()}-input`,
          size() !== "default" && `${prefix()}-input-${size()}`,
          props.block && `${prefix()}-input-block`
        )}
      />
    </span>
  );
}

function SkeletonImage(props: SkeletonImageProps) {
  const config = useConfig();
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("skeleton", props.prefixCls);
  return (
    <span
      class={semantic.cls("root", `${prefix()}-element`, props.active && `${prefix()}-active`)}
      style={semantic.sty("root")}
    >
      <span class={`${prefix()}-image`}>
        <svg width="40" height="40" viewBox="0 0 1098 1024" fill="currentColor" aria-hidden="true">
          <path d="M365.714286 329.142857q0 45.714286-32.036571 77.677714t-77.677714 32.036571-77.677714-32.036571-32.036571-77.677714 32.036571-77.677714 77.677714-32.036571 77.677714 32.036571 32.036571 77.677714zM950.857143 548.571429l0 256-804.571429 0 0-109.714286 182.857143-182.857143 91.428571 91.428571 292.571429-292.571429zM1005.714286 146.285714l-914.285714 0q-7.460571 0-12.873143 5.412571t-5.412571 12.873143l0 694.857143q0 7.460571 5.412571 12.873143t12.873143 5.412571l914.285714 0q7.460571 0 12.873143-5.412571t5.412571-12.873143l0-694.857143q0-7.460571-5.412571-12.873143t-12.873143-5.412571z" />
        </svg>
      </span>
    </span>
  );
}

function SkeletonNode(props: SkeletonNodeProps) {
  const config = useConfig();
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("skeleton", props.prefixCls);
  return (
    <span
      class={semantic.cls(
        "root",
        `${prefix()}-element`,
        props.active && `${prefix()}-active`,
        props.fullSize && `${prefix()}-block`
      )}
      style={semantic.sty("root")}
    >
      <span
        class={cx(
          `${prefix()}-node`,
          `${prefix()}-image`,
          props.fullSize && `${prefix()}-node-full`
        )}
      >
        {props.children}
      </span>
    </span>
  );
}

function SkeletonBase(props: SkeletonProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("skeleton");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("skeleton", props.prefixCls);

  const isLoading = () => props.loading !== false;
  const hasAvatar = () => Boolean(props.avatar);
  const hasTitle = () => props.title !== false;
  const hasParagraph = () => props.paragraph !== false;

  const avatarProps = createMemo<SkeletonAvatarProps>(() =>
    typeof props.avatar === "object" ? props.avatar : {}
  );
  const titleWidth = createMemo(() => {
    if (typeof props.title === "object" && props.title.width !== undefined) {
      return toPx(props.title.width);
    }
    return hasAvatar() ? "50%" : "38%";
  });
  const paragraphRows = createMemo(() => {
    if (typeof props.paragraph === "object" && props.paragraph.rows !== undefined) {
      return props.paragraph.rows;
    }
    return hasAvatar() ? 2 : 3;
  });
  const getRowWidth = (idx: number): string | undefined => {
    if (typeof props.paragraph === "object" && props.paragraph.width !== undefined) {
      const w = props.paragraph.width;
      if (Array.isArray(w)) return toPx(w[idx]);
      if (idx === paragraphRows() - 1) return toPx(w);
    }
    return undefined;
  };

  return (
    <Show when={isLoading()} fallback={props.children}>
      <div
        class={semantic.cls(
          "root",
          prefix(),
          props.active && `${prefix()}-active`,
          props.round && `${prefix()}-round`,
          hasAvatar() && `${prefix()}-with-avatar`
        )}
        style={semantic.sty("root")}
        aria-busy="true"
      >
        <Show when={hasAvatar()}>
          <div class={semantic.cls("header", `${prefix()}-header`)} style={semantic.sty("header")}>
            <span
              class={semantic.cls(
                "avatar",
                `${prefix()}-avatar`,
                `${prefix()}-avatar-${avatarProps().shape ?? "circle"}`,
                typeof avatarProps().size === "string" &&
                  avatarProps().size !== "default" &&
                  `${prefix()}-avatar-${avatarProps().size}`
              )}
              style={semantic.sty(
                "avatar",
                typeof avatarProps().size === "number"
                  ? { width: `${avatarProps().size}px`, height: `${avatarProps().size}px` }
                  : undefined
              )}
            />
          </div>
        </Show>

        <Show when={hasTitle() || hasParagraph()}>
          <div
            class={semantic.cls("section", `${prefix()}-content`)}
            style={semantic.sty("section")}
          >
            <Show when={hasTitle()}>
              <h3
                class={semantic.cls("title", `${prefix()}-title`)}
                style={semantic.sty("title", { width: titleWidth() })}
              />
            </Show>
            <Show when={hasParagraph()}>
              <ul
                class={semantic.cls("paragraph", `${prefix()}-paragraph`)}
                style={semantic.sty("paragraph")}
              >
                <Repeat count={paragraphRows()}>
                  {(i) => (
                    <li
                      class={paragraphRows() === 1 ? `${prefix()}-paragraph-single` : undefined}
                      style={{ width: getRowWidth(i) }}
                    />
                  )}
                </Repeat>
              </ul>
            </Show>
          </div>
        </Show>
      </div>
    </Show>
  );
}

export const Skeleton = Object.assign(SkeletonBase, {
  Button: SkeletonButton,
  Avatar: SkeletonAvatar,
  Input: SkeletonInput,
  Image: SkeletonImage,
  Node: SkeletonNode,
});
export { SkeletonButton, SkeletonAvatar, SkeletonInput, SkeletonImage, SkeletonNode };
export default Skeleton;
