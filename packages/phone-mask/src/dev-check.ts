import {
  formatPhoneInput,
  getPhoneCountries,
  getPhoneCountry,
  parsePhoneInput,
} from "./index";

console.log("Formatted RU:");
console.log(formatPhoneInput("9991234567", { country: "RU" }));

console.log("Parsed RU:");
console.log(parsePhoneInput("9991234567", "RU"));

console.log("Single country:");
console.log(getPhoneCountry("RU", "ru"));

console.log("Limited countries:");
console.log(
  getPhoneCountries({
    locale: "ru",
    countries: ["RU", "US", "DE", "FR"],
  }),
);
