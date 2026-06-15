import { useId } from "react";

import type { ComponentPropsWithoutRef, ReactNode } from "react";

import { getPhoneExample } from "../countries";
import type { PhoneCountryCode } from "../core";
import { usePhoneInput, type PhoneInputValueChangeData } from "../hooks";

import {
  CountrySelect,
  type CountryFlagRender,
  type CountrySelectClassNames,
} from "./CountrySelect";

import "../styles/styles.css";

export type PhoneInputClassNames = {
  root?: string;
  label?: string;
  control?: string;
  countrySelect?: CountrySelectClassNames;
  input?: string;
  helperText?: string;
  errorText?: string;
};

export type PhoneInputProps = Omit<
  ComponentPropsWithoutRef<"input">,
  | "id"
  | "name"
  | "value"
  | "defaultValue"
  | "onChange"
  | "type"
  | "inputMode"
  | "autoComplete"
  | "disabled"
  | "required"
> & {
  id?: string;
  name?: string;

  value?: string;
  defaultValue?: string;

  country?: PhoneCountryCode;
  defaultCountry?: PhoneCountryCode;
  countries?: PhoneCountryCode[];

  international?: boolean;
  autoPlaceholder?: boolean;
  limitMaxLength?: boolean;
  maxNationalDigits?: number;
  clearOnCountryChange?: boolean;

  label?: ReactNode;
  helperText?: ReactNode;
  error?: ReactNode;

  locale?: string;
  withCountrySelect?: boolean;
  virtualizeCountryList?: boolean;
  renderFlag?: CountryFlagRender;

  disabled?: boolean;
  required?: boolean;

  className?: string;
  classNames?: PhoneInputClassNames;

  onValueChange?: (data: PhoneInputValueChangeData) => void;
  onCountryChange?: (
    country: PhoneCountryCode,
    data: PhoneInputValueChangeData,
  ) => void;
};

const FALLBACK_COUNTRY: PhoneCountryCode = "US";

function joinClassNames(
  ...classNames: Array<string | false | null | undefined>
): string {
  return classNames.filter(Boolean).join(" ");
}

export function PhoneInput(props: PhoneInputProps) {
  const {
    id,
    name,

    value,
    defaultValue,

    country,
    defaultCountry,
    countries,

    placeholder,

    international = false,
    autoPlaceholder = true,
    limitMaxLength = true,
    maxNationalDigits,
    clearOnCountryChange = true,

    label,
    helperText,
    error,

    locale = "en",
    withCountrySelect = true,
    virtualizeCountryList = false,
    renderFlag,

    disabled,
    required,

    className,
    classNames,

    onValueChange,
    onCountryChange,

    ...inputProps
  } = props;

  const generatedId = useId();

  const inputId = id ?? `${generatedId}-phone-input`;
  const helperTextId = `${inputId}-helper`;
  const errorTextId = `${inputId}-error`;

  const resolvedDefaultCountry =
    defaultCountry ?? country ?? countries?.[0] ?? FALLBACK_COUNTRY;

  const phoneInput = usePhoneInput({
    id: inputId,
    name,
    value,
    defaultValue,
    country,
    defaultCountry: resolvedDefaultCountry,
    international,
    limitMaxLength,
    maxNationalDigits,
    clearOnCountryChange,
    disabled,
    required,
    onValueChange,
    onCountryChange,
  });

  const generatedPlaceholder = autoPlaceholder
    ? getPhoneExample(phoneInput.country, {
        format: international ? "international" : "national-significant",
      })
    : "";

  const resolvedPlaceholder = placeholder ?? generatedPlaceholder;

  const describedBy = [
    helperText ? helperTextId : null,
    error ? errorTextId : null,
    inputProps["aria-describedby"],
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={joinClassNames("rpm-root", className, classNames?.root)}
      data-disabled={disabled ? "true" : undefined}
      data-invalid={error ? "true" : undefined}
    >
      {label ? (
        <label
          className={joinClassNames("rpm-label", classNames?.label)}
          htmlFor={inputId}
        >
          {label}
          {required ? <span className="rpm-requiredMark">*</span> : null}
        </label>
      ) : null}

      <div className={joinClassNames("rpm-control", classNames?.control)}>
        {withCountrySelect ? (
          <CountrySelect
            classNames={classNames?.countrySelect}
            countries={countries}
            disabled={disabled}
            locale={locale}
            renderFlag={renderFlag}
            virtualizeCountryList={virtualizeCountryList}
            value={phoneInput.country}
            onChange={phoneInput.setCountry}
          />
        ) : (
          <div className="rpm-countryStatic" aria-hidden="true">
            <span className="rpm-countryStaticCode">
              +{phoneInput.data.callingCode}
            </span>
          </div>
        )}

        <input
          {...inputProps}
          {...phoneInput.inputProps}
          ref={phoneInput.inputRef}
          aria-describedby={describedBy || undefined}
          aria-invalid={error ? true : inputProps["aria-invalid"]}
          className={joinClassNames("rpm-input", classNames?.input)}
          placeholder={resolvedPlaceholder || undefined}
        />
      </div>

      {helperText ? (
        <div
          className={joinClassNames("rpm-helperText", classNames?.helperText)}
          id={helperTextId}
        >
          {helperText}
        </div>
      ) : null}

      {error ? (
        <div
          className={joinClassNames("rpm-errorText", classNames?.errorText)}
          id={errorTextId}
          role="alert"
        >
          {error}
        </div>
      ) : null}
    </div>
  );
}
