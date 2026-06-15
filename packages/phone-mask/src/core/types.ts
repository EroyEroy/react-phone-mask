import type { CountryCode } from "libphonenumber-js";

export type PhoneCountryCode = CountryCode;

export type PhoneParseResult = {
  country: PhoneCountryCode;
  callingCode: string;
  rawValue: string;
  digits: string;
  nationalNumber: string;
  e164: string | null;
  international: string;
  isPossible: boolean;
  isValid: boolean;
};


export type PhoneInputValueData = PhoneParseResult & {
  formattedValue: string;
};

export type FormatPhoneInputOptions = {
  country: PhoneCountryCode;
  international?: boolean;
};
