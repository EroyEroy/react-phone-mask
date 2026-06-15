import { parsePhoneNumberFromString } from "libphonenumber-js/min";

import { getPhoneCountryCallingCode } from "./countryCallingCode";
import { normalizePhoneDigits } from "./normalizePhoneDigits";
import { stripCountryCallingCode } from "./stripCountryCallingCode";
import type { PhoneCountryCode, PhoneParseResult } from "./types";

export function parsePhoneInput(
  value: string,
  country: PhoneCountryCode,
): PhoneParseResult {
  const rawValue = value;
  const callingCode = getPhoneCountryCallingCode(country);
  const digits = normalizePhoneDigits(value);

  const nationalNumber = stripCountryCallingCode(value, country, {
    stripOnlyIfExplicit: true,
  });

  const phoneNumberSource = value.trim().startsWith("+")
    ? value.trim()
    : `+${callingCode}${nationalNumber}`;

  const phoneNumber = parsePhoneNumberFromString(phoneNumberSource, country);

  return {
    country,
    callingCode,
    rawValue,
    digits,
    nationalNumber,
    e164: phoneNumber?.number ?? null,
    international: phoneNumber?.formatInternational() ?? "",
    isPossible: phoneNumber?.isPossible() ?? false,
    isValid: phoneNumber?.isValid() ?? false,
  };
}
