import { renderHook, act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { usePhoneInput } from "../usePhoneInput";

describe("usePhoneInput", () => {
  it("formats uncontrolled value", () => {
    const { result } = renderHook(() => {
      return usePhoneInput({ defaultCountry: "RU" });
    });

    act(() => {
      result.current.setValue("9991234567");
    });

    expect(result.current.value).toBe("999 123-45-67");
    expect(result.current.data.e164).toBe("+79991234567");
  });

  it("supports controlled value", () => {
    const { result } = renderHook(() => {
      return usePhoneInput({ country: "US", value: "2015550123" });
    });

    expect(result.current.value).toBe("(201) 555-0123");
    expect(result.current.data.country).toBe("US");
  });

  it("calls onValueChange", () => {
    const onValueChange = vi.fn();

    const { result } = renderHook(() => {
      return usePhoneInput({
        defaultCountry: "RU",
        onValueChange,
      });
    });

    act(() => {
      result.current.setValue("9991234567");
    });

    expect(onValueChange).toHaveBeenCalledWith(
      expect.objectContaining({
        formattedValue: "999 123-45-67",
        e164: "+79991234567",
      }),
    );
  });

  it("clears value on country change by default", () => {
    const { result } = renderHook(() => {
      return usePhoneInput({ defaultCountry: "RU" });
    });

    act(() => {
      result.current.setValue("9991234567");
    });

    act(() => {
      result.current.setCountry("US");
    });

    expect(result.current.country).toBe("US");
    expect(result.current.value).toBe("");
  });

  it("keeps value on country change when configured", () => {
    const { result } = renderHook(() => {
      return usePhoneInput({
        defaultCountry: "RU",
        clearOnCountryChange: false,
      });
    });

    act(() => {
      result.current.setValue("9991234567");
    });

    act(() => {
      result.current.setCountry("US");
    });

    expect(result.current.country).toBe("US");
    expect(result.current.value).not.toBe("");
  });

  it("returns tel input props", () => {
    const { result } = renderHook(() => {
      return usePhoneInput({ id: "phone", name: "phone" });
    });

    expect(result.current.inputProps).toMatchObject({
      id: "phone",
      name: "phone",
      type: "tel",
      inputMode: "tel",
      autoComplete: "tel",
    });
  });

  it("returns an input ref for headless caret management", () => {
    const { result } = renderHook(() => {
      return usePhoneInput({ defaultCountry: "RU" });
    });

    expect(result.current.inputRef.current).toBeNull();
  });
});
