import { normalizePhoneDigits } from "../core";

export function getDigitsBeforeCaret(
  value: string,
  caretPosition: number,
): number {
  return normalizePhoneDigits(value.slice(0, caretPosition)).length;
}

export function getCaretPositionByDigitIndex(
  value: string,
  digitIndex: number,
): number {
  if (digitIndex <= 0) {
    return 0;
  }

  let currentDigitIndex = 0;

  for (let index = 0; index < value.length; index += 1) {
    if (/\d/.test(value[index] ?? "")) {
      currentDigitIndex += 1;
    }

    if (currentDigitIndex >= digitIndex) {
      return index + 1;
    }
  }

  return value.length;
}
