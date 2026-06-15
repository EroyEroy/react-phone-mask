import { AsYouType } from "libphonenumber-js/min";

import { getPhoneCountryCallingCode } from "./countryCallingCode";
import { formatNationalSignificantInput } from "./formatNationalSignificantInput";
import { normalizePhoneDigits } from "./normalizePhoneDigits";
import { stripCountryCallingCode } from "./stripCountryCallingCode";
import type { FormatPhoneInputOptions } from "./types";

export function formatPhoneInput(
  value: string,
  options: FormatPhoneInputOptions,
): string {
  const { country, international = false } = options;

  if (international) {
    const digits = normalizePhoneDigits(value);
    const callingCode = getPhoneCountryCallingCode(country);
    const hasCallingCode = digits.startsWith(callingCode);

    const internationalValue = hasCallingCode
      ? `+${digits}`
      : `+${callingCode}${digits}`;

    return new AsYouType(country).input(internationalValue);
  }

  const nationalDigits = stripCountryCallingCode(value, country, {
    stripOnlyIfExplicit: true,
  });

  return formatNationalSignificantInput(nationalDigits, country);
}
