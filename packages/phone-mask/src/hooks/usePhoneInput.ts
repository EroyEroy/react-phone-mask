import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { ChangeEvent } from "react";

import type { PhoneCountryCode } from "../core";
import { getCaretPositionByDigitIndex, getDigitsBeforeCaret } from "./caret";
import { createPhoneInputValueChangeData } from "./createPhoneInputValueChangeData";
import { limitPhoneInputValue } from "./limitPhoneInputValue";
import type { UsePhoneInputOptions, UsePhoneInputReturn } from "./types";

const DEFAULT_COUNTRY: PhoneCountryCode = "US";

const useSafeLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export function usePhoneInput(
  options: UsePhoneInputOptions = {},
): UsePhoneInputReturn {
  const {
    value,
    defaultValue = "",

    country,
    defaultCountry = DEFAULT_COUNTRY,

    international = false,
    limitMaxLength = true,
    maxNationalDigits,
    clearOnCountryChange = true,

    disabled,
    required,
    name,
    id,

    onValueChange,
    onCountryChange,
  } = options;

  const inputRef = useRef<HTMLInputElement | null>(null);
  const pendingCaretPositionRef = useRef<number | null>(null);

  const isValueControlled = value !== undefined;
  const isCountryControlled = country !== undefined;

  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const [uncontrolledCountry, setUncontrolledCountry] =
    useState<PhoneCountryCode>(defaultCountry);

  const currentCountry = country ?? uncontrolledCountry;
  const currentSourceValue = value ?? uncontrolledValue;

  const data = useMemo(() => {
    const limitedValue = limitPhoneInputValue({
      value: currentSourceValue,
      country: currentCountry,
      enabled: limitMaxLength,
      maxNationalDigits,
    });

    return createPhoneInputValueChangeData({
      value: limitedValue,
      country: currentCountry,
      international,
    });
  }, [
    currentSourceValue,
    currentCountry,
    international,
    limitMaxLength,
    maxNationalDigits,
  ]);

  const setValue = useCallback(
    (nextValue: string) => {
      const limitedValue = limitPhoneInputValue({
        value: nextValue,
        country: currentCountry,
        enabled: limitMaxLength,
        maxNationalDigits,
      });

      const nextData = createPhoneInputValueChangeData({
        value: limitedValue,
        country: currentCountry,
        international,
      });

      if (!isValueControlled) {
        setUncontrolledValue(nextData.formattedValue);
      }

      onValueChange?.(nextData);

      return nextData;
    },
    [
      currentCountry,
      international,
      isValueControlled,
      limitMaxLength,
      maxNationalDigits,
      onValueChange,
    ],
  );

  const setCountry = useCallback(
    (nextCountry: PhoneCountryCode) => {
      const nextSourceValue = clearOnCountryChange ? "" : data.formattedValue;

      const limitedValue = limitPhoneInputValue({
        value: nextSourceValue,
        country: nextCountry,
        enabled: limitMaxLength,
        maxNationalDigits,
      });

      const nextData = createPhoneInputValueChangeData({
        value: limitedValue,
        country: nextCountry,
        international,
      });

      if (!isCountryControlled) {
        setUncontrolledCountry(nextCountry);
      }

      if (!isValueControlled) {
        setUncontrolledValue(nextData.formattedValue);
      }

      onCountryChange?.(nextCountry, nextData);
      onValueChange?.(nextData);

      return nextData;
    },
    [
      clearOnCountryChange,
      data.formattedValue,
      international,
      isCountryControlled,
      isValueControlled,
      limitMaxLength,
      maxNationalDigits,
      onCountryChange,
      onValueChange,
    ],
  );

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const nextRawValue = event.currentTarget.value;
      const currentCaretPosition =
        event.currentTarget.selectionStart ?? nextRawValue.length;

      const digitsBeforeCaret = getDigitsBeforeCaret(
        nextRawValue,
        currentCaretPosition,
      );

      const nextData = setValue(nextRawValue);

      pendingCaretPositionRef.current = getCaretPositionByDigitIndex(
        nextData.formattedValue,
        digitsBeforeCaret,
      );
    },
    [setValue],
  );

  useSafeLayoutEffect(() => {
    const inputElement = inputRef.current;
    const caretPosition = pendingCaretPositionRef.current;

    if (!inputElement || caretPosition === null) {
      return;
    }

    pendingCaretPositionRef.current = null;

    if (typeof document !== "undefined" && document.activeElement !== inputElement) {
      return;
    }

    inputElement.setSelectionRange(caretPosition, caretPosition);
  }, [data.formattedValue]);

  const inputProps = useMemo(() => {
    return {
      id,
      name,
      value: data.formattedValue,
      type: "tel" as const,
      inputMode: "tel" as const,
      autoComplete: "tel" as const,
      disabled,
      required,
      onChange: handleInputChange,
    };
  }, [id, name, data.formattedValue, disabled, required, handleInputChange]);

  return {
    value: data.formattedValue,
    country: currentCountry,
    data,
    setValue,
    setCountry,
    inputRef,
    inputProps,
  };
}
