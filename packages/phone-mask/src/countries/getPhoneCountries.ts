import { getCountries } from "libphonenumber-js/min";

import type { PhoneCountryCode } from "../core";

import { getPhoneCountry } from "./getPhoneCountry";
import type { GetPhoneCountriesOptions, PhoneCountry } from "./types";

export function getPhoneCountries(
  options: GetPhoneCountriesOptions = {},
): PhoneCountry[] {
  const { locale = "en", countries } = options;

  const allowedCountries = countries
    ? new Set<PhoneCountryCode>(countries)
    : null;

  return getCountries()
    .filter((country) => {
      return allowedCountries ? allowedCountries.has(country) : true;
    })
    .map((country) => {
      return getPhoneCountry(country, locale);
    })
    .sort((firstCountry, secondCountry) => {
      return firstCountry.name.localeCompare(secondCountry.name, locale);
    });
}
