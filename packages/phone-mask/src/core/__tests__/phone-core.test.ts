import { describe, expect, it } from "vitest";

import { getPhoneExample } from "../../countries";
import {
  formatDigitsByTemplate,
  formatNationalSignificantInput,
  formatPhoneInput,
  getPhoneInputValueData,
  getPhoneCountryCallingCode,
  normalizePhoneDigits,
  parsePhoneInput,
  stripCountryCallingCode,
} from "../index";

describe("normalizePhoneDigits", () => {
  it("removes all non-digit characters", () => {
    expect(normalizePhoneDigits("+7 (999) 123-45-67")).toBe("79991234567");
  });

  it("keeps empty string as empty string", () => {
    expect(normalizePhoneDigits("")).toBe("");
  });

  it("normalizes mixed pasted text", () => {
    expect(normalizePhoneDigits(" phone: +1-201-555-0123 ")).toBe(
      "12015550123",
    );
  });
});

describe("getPhoneCountryCallingCode", () => {
  it("returns country calling code", () => {
    expect(getPhoneCountryCallingCode("RU")).toBe("7");
    expect(getPhoneCountryCallingCode("US")).toBe("1");
  });
});

describe("formatDigitsByTemplate", () => {
  it("formats digits by template", () => {
    expect(formatDigitsByTemplate("9991234567", "000 000-00-00")).toBe(
      "999 123-45-67",
    );
  });

  it("does not render trailing separators", () => {
    expect(formatDigitsByTemplate("999", "000 000-00-00")).toBe("999");
  });

  it("appends overflow digits when template is shorter", () => {
    expect(formatDigitsByTemplate("12345", "00-00")).toBe("12-345");
  });
});

describe("stripCountryCallingCode", () => {
  it("strips calling code when value starts with explicit plus", () => {
    expect(
      stripCountryCallingCode("+79991234567", "RU", {
        stripOnlyIfExplicit: true,
      }),
    ).toBe("9991234567");
  });

  it("does not strip calling code from a regular first digit", () => {
    expect(
      stripCountryCallingCode("7", "RU", {
        stripOnlyIfExplicit: true,
      }),
    ).toBe("7");
  });

  it("strips calling code when pasted digits are longer than national limit", () => {
    expect(
      stripCountryCallingCode("79991234567", "RU", {
        stripOnlyIfExplicit: true,
        stripIfDigitsLongerThan: 10,
      }),
    ).toBe("9991234567");
  });

  it("does not strip unrelated calling code", () => {
    expect(
      stripCountryCallingCode("19991234567", "RU", {
        stripOnlyIfExplicit: true,
      }),
    ).toBe("19991234567");
  });
});

describe("formatNationalSignificantInput", () => {
  it("formats RU significant national digits without trunk prefix", () => {
    expect(formatNationalSignificantInput("8888888888", "RU")).toBe(
      "888 888-88-88",
    );
  });

  it("formats US significant national digits", () => {
    expect(formatNationalSignificantInput("2015550123", "US")).toBe(
      "(201) 555-0123",
    );
  });
});

describe("formatPhoneInput", () => {
  it("formats RU national number", () => {
    expect(formatPhoneInput("9991234567", { country: "RU" })).toBe(
      "999 123-45-67",
    );
  });

  it("formats RU number when user enters explicit +7", () => {
    expect(formatPhoneInput("+79991234567", { country: "RU" })).toBe(
      "999 123-45-67",
    );
  });

  it("formats RU number starting with 8 as national significant digits", () => {
    expect(formatPhoneInput("8888888888", { country: "RU" })).toBe(
      "888 888-88-88",
    );
  });

  it("does not remove a single first digit that equals calling code", () => {
    expect(formatPhoneInput("7", { country: "RU" })).toBe("7");
  });

  it("formats US national number", () => {
    expect(formatPhoneInput("2015550123", { country: "US" })).toBe(
      "(201) 555-0123",
    );
  });

  it("formats international number when international mode is enabled", () => {
    expect(
      formatPhoneInput("9991234567", { country: "RU", international: true }),
    ).toContain("+7");
  });
});

describe("getPhoneInputValueData", () => {
  it("returns formatted value together with parse metadata", () => {
    const result = getPhoneInputValueData("9991234567", { country: "RU" });

    expect(result).toMatchObject({
      country: "RU",
      callingCode: "7",
      formattedValue: "999 123-45-67",
      e164: "+79991234567",
      isPossible: true,
    });
  });
});

describe("parsePhoneInput", () => {
  it("parses RU number to E.164", () => {
    const result = parsePhoneInput("9991234567", "RU");

    expect(result.country).toBe("RU");
    expect(result.callingCode).toBe("7");
    expect(result.nationalNumber).toBe("9991234567");
    expect(result.e164).toBe("+79991234567");
    expect(result.isPossible).toBe(true);
  });

  it("parses explicit +7 number without duplicating country code", () => {
    const result = parsePhoneInput("+79991234567", "RU");

    expect(result.nationalNumber).toBe("9991234567");
    expect(result.e164).toBe("+79991234567");
  });

  it("returns null E.164 for empty input", () => {
    const result = parsePhoneInput("", "RU");

    expect(result.e164).toBeNull();
    expect(result.isPossible).toBe(false);
    expect(result.isValid).toBe(false);
  });

  it("keeps raw value", () => {
    const result = parsePhoneInput("+7 (999) 123-45-67", "RU");

    expect(result.rawValue).toBe("+7 (999) 123-45-67");
  });
});

describe("getPhoneExample", () => {
  it("returns RU national significant placeholder without trunk prefix 8", () => {
    const example = getPhoneExample("RU");

    expect(example).not.toMatch(/^8/);
    expect(normalizePhoneDigits(example)).toHaveLength(10);
  });

  it("returns international placeholder when requested", () => {
    const example = getPhoneExample("RU", {
      format: "international",
    });

    expect(example).toContain("+7");
  });

  it("returns national placeholder when requested", () => {
    const example = getPhoneExample("US", {
      format: "national",
    });

    expect(example).toMatch(/\d/);
  });
});
