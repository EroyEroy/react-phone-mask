import type {
  ChangeEventHandler,
  InputHTMLAttributes,
  RefObject,
} from "react";

import type { PhoneCountryCode, PhoneInputValueData } from "../core";

export type PhoneInputValueChangeData = PhoneInputValueData;

export type UsePhoneInputOptions = {
  value?: string;
  defaultValue?: string;

  country?: PhoneCountryCode;
  defaultCountry?: PhoneCountryCode;

  international?: boolean;
  limitMaxLength?: boolean;
  maxNationalDigits?: number;
  clearOnCountryChange?: boolean;

  disabled?: boolean;
  required?: boolean;
  name?: string;
  id?: string;

  onValueChange?: (data: PhoneInputValueChangeData) => void;
  onCountryChange?: (
    country: PhoneCountryCode,
    data: PhoneInputValueChangeData,
  ) => void;
};

export type UsePhoneInputReturn = {
  value: string;
  country: PhoneCountryCode;
  data: PhoneInputValueChangeData;

  setValue: (value: string) => PhoneInputValueChangeData;
  setCountry: (country: PhoneCountryCode) => PhoneInputValueChangeData;

  inputRef: RefObject<HTMLInputElement | null>;
  inputProps: Pick<
    InputHTMLAttributes<HTMLInputElement>,
    | "id"
    | "name"
    | "value"
    | "type"
    | "inputMode"
    | "autoComplete"
    | "disabled"
    | "required"
    | "onChange"
  > & {
    onChange: ChangeEventHandler<HTMLInputElement>;
  };
};
