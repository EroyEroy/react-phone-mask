import { AsYouType, getExampleNumber } from "libphonenumber-js/min";
import examples from "libphonenumber-js/examples.mobile.json";

import type { PhoneCountryCode } from "./types";
import { formatDigitsByTemplate } from "./formatDigitsByTemplate";

function getNationalSignificantTemplate(country: PhoneCountryCode): string {
  const exampleNumber = getExampleNumber(country, examples);

  if (!exampleNumber) {
    return "";
  }

  return new AsYouType(country).input(exampleNumber.nationalNumber);
}

export function formatNationalSignificantInput(
  value: string,
  country: PhoneCountryCode,
): string {
  const template = getNationalSignificantTemplate(country);

  if (!template) {
    return new AsYouType(country).input(value);
  }

  return formatDigitsByTemplate(value, template);
}
