import { type ParentProps } from "solid-js";
import {
  FormProviderContext,
  type FieldData,
  type FormInstance,
  type FormProviderContextValue,
} from "./context";

export interface FormProviderProps extends ParentProps {
  validateMessages?: Record<string, string>;
  onFormChange?: (
    name: string,
    info: { changedFields: FieldData[]; forms: Record<string, FormInstance> }
  ) => void;
  onFormFinish?: (
    name: string,
    info: { values: Record<string, unknown>; forms: Record<string, FormInstance> }
  ) => void;
}

export function FormProvider(props: FormProviderProps) {
  const forms: Record<string, FormInstance> = {};

  const ctx: FormProviderContextValue = {
    validateMessages: () => props.validateMessages,
    registerForm: (name, form) => {
      forms[name] = form;
      return () => {
        if (forms[name] === form) delete forms[name];
      };
    },
    triggerFormChange: (name, info) => {
      props.onFormChange?.(name, { ...info, forms });
    },
    triggerFormFinish: (name, info) => {
      props.onFormFinish?.(name, { ...info, forms });
    },
  };

  return <FormProviderContext value={ctx}>{props.children}</FormProviderContext>;
}

export default FormProvider;
