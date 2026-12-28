import { createContext, createMemo, isStatic, omit, Show, useContext } from "solid-js";
import { dynamic } from "@solidjs/web";
import { cx, mergeStyle } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { message, useMessage } from "../message";
import { Modal, useModal, type ModalStaticFunctions } from "../modal";
import { notification, useNotification } from "../notification";
import type { AppConfig, AppProps, UseAppProps } from "./types";
import "./style/index.less";

const staticModalFunctions: ModalStaticFunctions = {
  info: (props) => Modal.info(props),
  success: (props) => Modal.success(props),
  error: (props) => Modal.error(props),
  warning: (props) => Modal.warning(props),
  warn: (props) => Modal.warn(props),
  confirm: (props) => Modal.confirm(props),
};

const defaultAppContext: UseAppProps = {
  message,
  modal: staticModalFunctions,
  notification,
};

export const AppContext = createContext<UseAppProps>(defaultAppContext);
export const AppConfigContext = createContext<() => AppConfig>(() => ({}));

export function useApp(): UseAppProps {
  return useContext(AppContext);
}

function AppBase(props: AppProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("app");
  const parentAppConfig = useContext(AppConfigContext);
  const prefix = () => config().getPrefixCls("app", props.prefixCls);

  const mergedAppConfig = createMemo<AppConfig>(() => {
    const parent = parentAppConfig();
    return {
      message:
        parent.message || props.message ? { ...parent.message, ...props.message } : undefined,
      notification:
        parent.notification || props.notification
          ? { ...parent.notification, ...props.notification }
          : undefined,
    };
  });

  const [messageApi, messageHolder] = useMessage(() => mergedAppConfig().message);
  const [notificationApi, NotificationHolder] = useNotification(
    () => mergedAppConfig().notification
  );
  const [modalApi, ModalHolder] = useModal();

  const contextValue: UseAppProps = {
    message: messageApi,
    modal: modalApi,
    notification: notificationApi,
  };

  props.ref?.(contextValue);

  const Tag = dynamic(() => (props.component === false ? "div" : (props.component ?? "div")), {
    static: isStatic(props, "component"),
  });

  const restProps = omit(
    props,
    "children",
    "prefixCls",
    "rootClass",
    "class",
    "style",
    "component",
    "message",
    "notification",
    "ref"
  );

  return (
    <AppConfigContext value={mergedAppConfig}>
      <AppContext value={contextValue}>
        <Show
          when={props.component !== false}
          fallback={
            <>
              {messageHolder}
              <NotificationHolder />
              <ModalHolder />
              {props.children}
            </>
          }
        >
          <Tag
            {...restProps}
            class={cx(
              prefix(),
              config().direction === "rtl" && `${prefix()}-rtl`,
              cfgPart()?.class,
              props.class,
              props.rootClass
            )}
            style={mergeStyle(cfgPart()?.style, props.style)}
          >
            {messageHolder}
            <NotificationHolder />
            <ModalHolder />
            {props.children}
          </Tag>
        </Show>
      </AppContext>
    </AppConfigContext>
  );
}

export const App = Object.assign(AppBase, {
  useApp,
});

export default App;
