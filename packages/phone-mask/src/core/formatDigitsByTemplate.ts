import { normalizePhoneDigits } from "./normalizePhoneDigits";

function isDigit(character: string): boolean {
  return /\d/.test(character);
}

export function formatDigitsByTemplate(
  value: string,
  template: string,
): string {
  const digits = normalizePhoneDigits(value);

  if (!digits) {
    return "";
  }

  let result = "";
  let digitIndex = 0;

  for (const templateCharacter of template) {
    const currentDigit = digits[digitIndex];

    if (isDigit(templateCharacter)) {
      if (currentDigit === undefined) {
        break;
      }

      result += currentDigit;
      digitIndex += 1;
      continue;
    }

    const shouldRenderLeadingSeparator = digitIndex === 0 && digits.length > 0;
    const shouldRenderInnerSeparator =
      digitIndex > 0 && digitIndex < digits.length;

    if (shouldRenderLeadingSeparator || shouldRenderInnerSeparator) {
      result += templateCharacter;
    }
  }

  if (digitIndex < digits.length) {
    result += digits.slice(digitIndex);
  }

  return result;
}
