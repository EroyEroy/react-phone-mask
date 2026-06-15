import { getPhoneCountryCallingCode, type PhoneCountryCode } from "../core";

import { getPhoneCountryFlag } from "./getPhoneCountryFlag";
import { getPhoneCountryName } from "./getPhoneCountryName";
import type { PhoneCountry } from "./types";

export function getPhoneCountry(
  country: PhoneCountryCode,
  locale = "en",
): PhoneCountry {
  return {
    code: country,
    name: getPhoneCountryName(country, locale),
    callingCode: getPhoneCountryCallingCode(country),
    flag: getPhoneCountryFlag(country),
  };
}
