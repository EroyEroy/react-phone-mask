import { getPhoneCountryCallingCode } from "./countryCallingCode";
import { normalizePhoneDigits } from "./normalizePhoneDigits";
import type { PhoneCountryCode } from "./types";

export type StripCountryCallingCodeOptions = {
  stripOnlyIfExplicit?: boolean;
  stripIfDigitsLongerThan?: number | null;
};

export function stripCountryCallingCode(
  value: string,
  country: PhoneCountryCode,
  options: StripCountryCallingCodeOptions = {},
): string {
  const { stripOnlyIfExplicit = false, stripIfDigitsLongerThan = null } =
    options;

  const rawValue = value.trim();
  const digits = normalizePhoneDigits(value);
  const callingCode = getPhoneCountryCallingCode(country);

  if (!digits.startsWith(callingCode)) {
    return digits;
  }

  const hasExplicitPlus = rawValue.startsWith("+");
  const isLongerThanNationalLimit =
    stripIfDigitsLongerThan !== null && digits.length > stripIfDigitsLongerThan;

  if (hasExplicitPlus || isLongerThanNationalLimit) {
    return digits.slice(callingCode.length);
  }

  if (stripOnlyIfExplicit) {
    return digits;
  }

  return digits.slice(callingCode.length);
}
