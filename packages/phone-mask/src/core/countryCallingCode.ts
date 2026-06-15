import { getCountryCallingCode } from "libphonenumber-js/min";

import type { PhoneCountryCode } from "./types";

export function getPhoneCountryCallingCode(country: PhoneCountryCode): string {
  return getCountryCallingCode(country);
}
