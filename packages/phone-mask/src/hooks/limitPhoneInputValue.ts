import { getPhoneNationalDigitsLimit } from "../countries";
import { stripCountryCallingCode, type PhoneCountryCode } from "../core";

type LimitPhoneInputValueOptions = {
  value: string;
  country: PhoneCountryCode;
  enabled: boolean;
  maxNationalDigits?: number;
};

export function limitPhoneInputValue({
  value,
  country,
  enabled,
  maxNationalDigits,
}: LimitPhoneInputValueOptions): string {
  if (!enabled) {
    return value;
  }

  const digitsLimit = maxNationalDigits ?? getPhoneNationalDigitsLimit(country);

  if (!digitsLimit || digitsLimit <= 0) {
    return value;
  }

  const nationalDigits = stripCountryCallingCode(value, country, {
    stripOnlyIfExplicit: true,
    stripIfDigitsLongerThan: digitsLimit,
  });

  return nationalDigits.slice(0, digitsLimit);
}
