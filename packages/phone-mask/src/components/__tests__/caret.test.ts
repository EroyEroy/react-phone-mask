import { describe, expect, it } from "vitest";

import { getCaretPositionByDigitIndex, getDigitsBeforeCaret } from "../caret";

describe("caret helpers", () => {
  it("counts digits before caret", () => {
    expect(getDigitsBeforeCaret("+7 (999) 123", 8)).toBe(4);
  });

  it("returns zero position for zero digit index", () => {
    expect(getCaretPositionByDigitIndex("999 123-45-67", 0)).toBe(0);
  });

  it("finds caret position by digit index", () => {
    expect(getCaretPositionByDigitIndex("999 123-45-67", 6)).toBe(7);
  });

  it("returns end of string for digit index outside value", () => {
    expect(getCaretPositionByDigitIndex("999", 10)).toBe(3);
  });
});
