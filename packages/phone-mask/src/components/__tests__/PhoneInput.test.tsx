import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { PhoneInput } from "../PhoneInput";

describe("PhoneInput", () => {
  it("renders label, helper text and required mark", () => {
    render(
      <PhoneInput
        label="Phone number"
        helperText="Use your real phone"
        required
        defaultCountry="RU"
      />,
    );

    expect(screen.getByLabelText("Phone number*")).toBeInTheDocument();
    expect(screen.getByText("Use your real phone")).toBeInTheDocument();
  });

  it("formats RU number while typing", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <PhoneInput
        label="Phone number"
        defaultCountry="RU"
        countries={["RU", "US"]}
        onValueChange={onValueChange}
      />,
    );

    const input = screen.getByLabelText("Phone number");

    await user.type(input, "9991234567");

    expect(input).toHaveValue("999 123-45-67");
    expect(onValueChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        country: "RU",
        callingCode: "7",
        formattedValue: "999 123-45-67",
        e164: "+79991234567",
        isPossible: true,
      }),
    );
  });

  it("formats US number while typing", async () => {
    const user = userEvent.setup();

    render(<PhoneInput label="Phone number" defaultCountry="US" />);

    const input = screen.getByLabelText("Phone number");

    await user.type(input, "2015550123");

    expect(input).toHaveValue("(201) 555-0123");
  });

  it("does not remove single digit that equals country calling code", async () => {
    const user = userEvent.setup();

    render(
      <PhoneInput
        label="Phone number"
        defaultCountry="RU"
        countries={["RU", "US"]}
      />,
    );

    const input = screen.getByLabelText("Phone number");

    await user.type(input, "7");

    expect(input).toHaveValue("7");
  });

  it("formats RU number starting with 8 without trunk-prefix mask", async () => {
    const user = userEvent.setup();

    render(<PhoneInput label="Phone number" defaultCountry="RU" />);

    const input = screen.getByLabelText("Phone number");

    await user.type(input, "8888888888");

    expect(input).toHaveValue("888 888-88-88");
  });

  it("limits pasted RU international number to national mask length", async () => {
    const user = userEvent.setup();

    render(
      <PhoneInput
        label="Phone number"
        defaultCountry="RU"
        countries={["RU", "US"]}
      />,
    );

    const input = screen.getByLabelText("Phone number");

    await user.click(input);
    await user.paste("+799912345678999");

    expect(input).toHaveValue("999 123-45-67");
  });

  it("does not limit value when limitMaxLength is false", async () => {
    const user = userEvent.setup();

    render(
      <PhoneInput
        label="Phone number"
        defaultCountry="RU"
        limitMaxLength={false}
      />,
    );

    const input = screen.getByLabelText("Phone number");

    await user.type(input, "999123456789999");

    expect((input as HTMLInputElement).value.replace(/\D/g, "").length).toBeGreaterThan(10);
  });

  it("supports custom maxNationalDigits", async () => {
    const user = userEvent.setup();

    render(
      <PhoneInput
        label="Phone number"
        defaultCountry="RU"
        maxNationalDigits={4}
      />,
    );

    const input = screen.getByLabelText("Phone number");

    await user.type(input, "9991234567");

    expect(input).toHaveValue("999 1");
  });

  it("clears input when country changes by default", async () => {
    const user = userEvent.setup();
    const onCountryChange = vi.fn();

    render(
      <PhoneInput
        label="Phone number"
        defaultCountry="RU"
        countries={["RU", "US"]}
        onCountryChange={onCountryChange}
      />,
    );

    const input = screen.getByLabelText("Phone number");

    await user.type(input, "9991234567");

    expect(input).toHaveValue("999 123-45-67");

    await user.click(screen.getByRole("button", { name: /Russia \+7/i }));
    await user.click(
      screen.getByRole("option", { name: /United States\s*\+?\s*1/i }),
    );

    expect(input).toHaveValue("");
    expect(
      screen.getByRole("button", { name: /United States \+1/i }),
    ).toBeInTheDocument();
    expect(onCountryChange).toHaveBeenLastCalledWith(
      "US",
      expect.objectContaining({
        country: "US",
        formattedValue: "",
      }),
    );
  });

  it("keeps input value on country change when clearOnCountryChange is false", async () => {
    const user = userEvent.setup();

    render(
      <PhoneInput
        label="Phone number"
        defaultCountry="RU"
        countries={["RU", "US"]}
        clearOnCountryChange={false}
      />,
    );

    const input = screen.getByLabelText("Phone number");

    await user.type(input, "9991234567");

    expect(input).toHaveValue("999 123-45-67");

    await user.click(screen.getByRole("button", { name: /Russia \+7/i }));
    await user.click(
      screen.getByRole("option", { name: /United States\s*\+?\s*1/i }),
    );

    expect(input).not.toHaveValue("");
  });

  it("renders static country calling code without country select", async () => {
    const user = userEvent.setup();

    render(
      <PhoneInput
        label="Phone number"
        defaultCountry="RU"
        withCountrySelect={false}
      />,
    );

    const input = screen.getByLabelText("Phone number");

    expect(
      screen.queryByRole("button", { name: /Russia \+7/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("+7")).toBeInTheDocument();

    await user.type(input, "9991234567");

    expect(input).toHaveValue("999 123-45-67");
  });

  it("generates RU placeholder without trunk prefix 8", () => {
    render(
      <PhoneInput
        label="Phone number"
        defaultCountry="RU"
        countries={["RU", "US"]}
      />,
    );

    const input = screen.getByLabelText("Phone number");
    const placeholder = input.getAttribute("placeholder") ?? "";

    expect(placeholder).not.toMatch(/^8/);
    expect(placeholder).toMatch(/\d/);
  });

  it("uses custom placeholder when provided", () => {
    render(
      <PhoneInput
        label="Phone number"
        defaultCountry="RU"
        placeholder="Custom placeholder"
      />,
    );

    expect(screen.getByLabelText("Phone number")).toHaveAttribute(
      "placeholder",
      "Custom placeholder",
    );
  });

  it("does not generate placeholder when autoPlaceholder is false", () => {
    render(
      <PhoneInput
        label="Phone number"
        defaultCountry="RU"
        autoPlaceholder={false}
      />,
    );

    expect(screen.getByLabelText("Phone number")).not.toHaveAttribute(
      "placeholder",
    );
  });

  it("renders error state", () => {
    render(
      <PhoneInput
        label="Phone number"
        defaultCountry="RU"
        error="Invalid phone"
      />,
    );

    const input = screen.getByLabelText("Phone number");

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid phone");
  });

  it("supports disabled state", () => {
    render(<PhoneInput label="Phone number" defaultCountry="RU" disabled />);

    expect(screen.getByLabelText("Phone number")).toBeDisabled();
    expect(screen.getByRole("button", { name: /Russia \+7/i })).toBeDisabled();
  });

  it("supports controlled mode", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <PhoneInput
        label="Phone number"
        country="RU"
        value=""
        onValueChange={onValueChange}
      />,
    );

    await user.type(screen.getByLabelText("Phone number"), "999");

    expect(onValueChange).toHaveBeenCalled();
  });

  it("passes input name and id", () => {
    render(
      <PhoneInput
        id="phone-id"
        name="phone"
        label="Phone number"
        defaultCountry="RU"
      />,
    );

    const input = screen.getByLabelText("Phone number");

    expect(input).toHaveAttribute("id", "phone-id");
    expect(input).toHaveAttribute("name", "phone");
  });

  it("passes virtualizeCountryList to country select", async () => {
    const user = userEvent.setup();

    render(
      <PhoneInput
        label="Phone number"
        defaultCountry="RU"
        virtualizeCountryList
      />,
    );

    await user.click(screen.getByRole("button", { name: /Russia \+7/i }));

    expect(screen.getByRole("listbox", { name: /Countries/i })).toHaveAttribute(
      "data-virtualized",
      "true",
    );
  });
});
