import { describe, expect, it } from "vitest";

import {
  getPhoneCountries,
  getPhoneCountry,
  getPhoneCountryFlag,
  getPhoneCountryName,
  getPhoneExample,
  getPhoneNationalDigitsLimit,
} from "../index";

describe("country helpers", () => {
  it("returns selected country metadata", () => {
    expect(getPhoneCountry("RU", "en")).toMatchObject({
      code: "RU",
      callingCode: "7",
    });
  });

  it("returns localized country name when supported", () => {
    expect(getPhoneCountryName("RU", "en")).toBe("Russia");
  });

  it("returns emoji flag fallback", () => {
    expect(getPhoneCountryFlag("US")).toBe("🇺🇸");
  });

  it("returns all countries by default", () => {
    expect(getPhoneCountries().length).toBeGreaterThan(100);
  });

  it("filters allowed countries", () => {
    expect(
      getPhoneCountries({
        countries: ["RU", "US"],
        locale: "en",
      }).map((country) => country.code),
    ).toEqual(["RU", "US"]);
  });

  it("returns example number", () => {
    expect(getPhoneExample("US")).toMatch(/\d/);
  });

  it("returns national digit limit", () => {
    expect(getPhoneNationalDigitsLimit("RU")).toBe(10);
  });
});
