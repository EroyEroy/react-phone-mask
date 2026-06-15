import type { PhoneCountryCode } from "../core";

const REGIONAL_INDICATOR_OFFSET = 127397;

export function getPhoneCountryFlag(country: PhoneCountryCode): string {
  return country
    .toUpperCase()
    .split("")
    .map((letter) => {
      return String.fromCodePoint(
        letter.charCodeAt(0) + REGIONAL_INDICATOR_OFFSET,
      );
    })
    .join("");
}
