import { createContext, isStatic, Show, useContext, type ParentProps } from "solid-js";
import { dynamic, type JSX } from "@solidjs/web";
import { cx, mergeStyle } from "_utils/index";
import { useConfig } from "_hooks/useConfig";
import { message, useMessage, type MessageConfigOptions, type MessageInstance } from "../message";
import { Modal, useModal, type ModalStaticFunctions } from "../modal";
import {
  notification,
  useNotification,
  type NotificationConfigOptions,
  type NotificationInstance,
} from "../notification";
import "./style/index.less";

export interface UseAppProps {
  message: MessageInstance;
  modal: ModalStaticFunctions;
  notification: NotificationInstance;
}

export interface AppProps extends ParentProps {
  prefixCls?: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  message?: MessageConfigOptions;
  notification?: NotificationConfigOptions;
  component?: keyof JSX.IntrinsicElements | false;
}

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

export function useApp(): UseAppProps {
  return useContext(AppContext);
}

function AppBase(props: AppProps) {
  const config = useConfig();
  const prefix = () => config().getPrefixCls("app", props.prefixCls);

  const [messageApi, messageHolder] = useMessage(props.message);
  const [notificationApi, NotificationHolder] = useNotification(props.notification);
  const [modalApi, ModalHolder] = useModal();

  const contextValue: UseAppProps = {
    message: messageApi,
    modal: modalApi,
    notification: notificationApi,
  };

  const Tag = dynamic(() => (props.component === false ? "div" : (props.component ?? "div")), {
    static: isStatic(props, "component"),
  });

  return (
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
          class={cx(prefix(), config().direction === "rtl" && `${prefix()}-rtl`, props.class)}
          style={mergeStyle(props.style)}
        >
          {messageHolder}
          <NotificationHolder />
          <ModalHolder />
          {props.children}
        </Tag>
      </Show>
    </AppContext>
  );
}

export const App = Object.assign(AppBase, {
  useApp,
});

export default App;
