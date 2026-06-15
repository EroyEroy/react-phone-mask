import { describe, expect, it } from "vitest";

import { limitPhoneInputValue } from "../limitPhoneInputValue";

describe("limitPhoneInputValue", () => {
  it("limits RU national number to 10 digits", () => {
    expect(
      limitPhoneInputValue({
        value: "999123456789999",
        country: "RU",
        enabled: true,
      }),
    ).toBe("9991234567");
  });

  it("removes RU calling code from pasted full number", () => {
    expect(
      limitPhoneInputValue({
        value: "79991234567",
        country: "RU",
        enabled: true,
      }),
    ).toBe("9991234567");
  });

  it("removes RU calling code from pasted explicit international number", () => {
    expect(
      limitPhoneInputValue({
        value: "+79991234567",
        country: "RU",
        enabled: true,
      }),
    ).toBe("9991234567");
  });

  it("does not remove single digit that equals RU calling code", () => {
    expect(
      limitPhoneInputValue({
        value: "7",
        country: "RU",
        enabled: true,
      }),
    ).toBe("7");
  });

  it("does not limit value when disabled", () => {
    expect(
      limitPhoneInputValue({
        value: "999123456789999",
        country: "RU",
        enabled: false,
      }),
    ).toBe("999123456789999");
  });

  it("uses custom maxNationalDigits when provided", () => {
    expect(
      limitPhoneInputValue({
        value: "1234567890",
        country: "RU",
        enabled: true,
        maxNationalDigits: 4,
      }),
    ).toBe("1234");
  });

  it("keeps non-limited unknown-like short value", () => {
    expect(
      limitPhoneInputValue({
        value: "12",
        country: "US",
        enabled: true,
      }),
    ).toBe("12");
  });
});
