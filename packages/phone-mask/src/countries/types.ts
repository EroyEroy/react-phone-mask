import type { PhoneCountryCode } from "../core";

export type PhoneCountry = {
  code: PhoneCountryCode;
  name: string;
  callingCode: string;
  flag: string;
};

export type PhoneCountriesLocale = string;

export type GetPhoneCountriesOptions = {
  locale?: PhoneCountriesLocale;
  countries?: PhoneCountryCode[];
};
