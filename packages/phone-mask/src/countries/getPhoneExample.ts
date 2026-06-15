import { AsYouType, getExampleNumber } from "libphonenumber-js/min";
import examples from "libphonenumber-js/examples.mobile.json";

import type { PhoneCountryCode } from "../core";

export type PhoneExampleFormat =
  | "national"
  | "international"
  | "national-significant";

export type GetPhoneExampleOptions = {
  format?: PhoneExampleFormat;
};

function formatNationalSignificantNumber(
  country: PhoneCountryCode,
  nationalNumber: string,
): string {
  return new AsYouType(country).input(nationalNumber);
}

export function getPhoneExample(
  country: PhoneCountryCode,
  options: GetPhoneExampleOptions = {},
): string {
  const { format = "national-significant" } = options;

  const exampleNumber = getExampleNumber(country, examples);

  if (!exampleNumber) {
    return "";
  }

  if (format === "international") {
    return exampleNumber.formatInternational();
  }

  if (format === "national") {
    return exampleNumber.formatNational();
  }

  return formatNationalSignificantNumber(country, exampleNumber.nationalNumber);
}
