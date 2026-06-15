import { getExampleNumber } from "libphonenumber-js/min";
import examples from "libphonenumber-js/examples.mobile.json";

import type { PhoneCountryCode } from "../core";

export function getPhoneNationalDigitsLimit(
  country: PhoneCountryCode,
): number | null {
  const exampleNumber = getExampleNumber(country, examples);

  if (!exampleNumber) {
    return null;
  }

  return String(exampleNumber.nationalNumber).length;
}
