import { formatPhoneInput } from "./formatPhoneInput";
import { parsePhoneInput } from "./parsePhoneInput";
import type { FormatPhoneInputOptions, PhoneInputValueData } from "./types";

export function getPhoneInputValueData(
  value: string,
  options: FormatPhoneInputOptions,
): PhoneInputValueData {
  const formattedValue = formatPhoneInput(value, options);
  const parsedValue = parsePhoneInput(formattedValue, options.country);

  return {
    ...parsedValue,
    formattedValue,
  };
}
