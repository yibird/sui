import type { ParentProps } from "solid-js";
import type { SemanticProps } from "_utils/index";
import type { SizeType, VariantType } from "../config-provider/types";
import type {
  FieldData,
  FieldError,
  FormContextValue,
  FormInstance,
  FormItemInputContextValue,
  FormLayout,
  NamePath,
  NoFormStyleProps,
  RequiredMark,
  Rule,
  RuleObject,
  RuleType,
  ValidateErrorEntity,
  ValidateStatus,
} from "./context";
import type { FormItemColProps, FormItemProps } from "./FormItem";
import type { FormListFieldData, FormListOperation, FormListProps } from "./FormList";
import type { ErrorListProps } from "./FormErrorList";
import type { FormProviderProps } from "./FormProvider";
import type { InputStatus, UseFormItemOptions } from "./useFormItem";

export type FormSlots = "root" | "label" | "content" | "help" | "helpItem" | "extra";

export interface FormRef<Values = Record<string, unknown>> extends FormInstance<Values> {
  nativeElement: HTMLFormElement | undefined;
}

export interface FormProps<Values = Record<string, unknown>>
  extends ParentProps, SemanticProps<FormSlots, FormProps<Values>> {
  form?: FormInstance<Values>;
  name?: string;
  initialValues?: Partial<Values>;
  layout?: FormLayout;
  labelCol?: FormItemColProps;
  wrapperCol?: FormItemColProps;
  labelAlign?: "left" | "right" | "start" | "end";
  labelWrap?: boolean;
  colon?: boolean;
  requiredMark?: RequiredMark;
  size?: SizeType;
  disabled?: boolean;
  variant?: VariantType;
  validateTrigger?: string | string[] | false;
  validateMessages?: Record<string, string>;
  validateDebounce?: number;
  validateOnRuleChange?: boolean;
  clearOnDestroy?: boolean;
  scrollToFirstError?: boolean | (ScrollIntoViewOptions & { focus?: boolean });
  preserve?: boolean;
  autoComplete?: string;
  autocomplete?: string;
  feedbackIcons?: FormContextValue["feedbackIcons"];
  onFinish?: (values: Values) => void;
  onFinishFailed?: (errorInfo: ValidateErrorEntity<Values>) => void;
  onValuesChange?: (changedValues: Record<string, unknown>, allValues: Values) => void;
  onFieldsChange?: (changedFields: FieldData[], allFields: FieldData[]) => void;
  onValidate?: (name: NamePath, status: boolean, errors: string[] | null) => void;
  onReset?: (e: Event) => void;
  onSubmit?: (e: SubmitEvent) => void;
  ref?: (instance: FormRef<Values>) => void;
}

export type {
  ErrorListProps,
  FieldData,
  FieldError,
  FormContextValue,
  FormInstance,
  FormItemColProps,
  FormItemInputContextValue,
  FormItemProps,
  FormLayout,
  FormListFieldData,
  FormListOperation,
  FormListProps,
  FormProviderProps,
  InputStatus,
  NamePath,
  NoFormStyleProps,
  RequiredMark,
  Rule,
  RuleObject,
  RuleType,
  UseFormItemOptions,
  ValidateErrorEntity,
  ValidateStatus,
};
