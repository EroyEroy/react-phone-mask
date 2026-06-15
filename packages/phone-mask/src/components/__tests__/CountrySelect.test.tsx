import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CountrySelect } from "../CountrySelect";

describe("CountrySelect", () => {
  it("opens dropdown in portal", async () => {
    const user = userEvent.setup();

    render(
      <CountrySelect value="RU" countries={["RU", "US"]} onChange={vi.fn()} />,
    );

    await user.click(screen.getByRole("button", { name: /Russia \+7/i }));

    const listbox = screen.getByRole("listbox", { name: /Countries/i });
    const dropdown = listbox.closest(".rpm-countryDropdown");

    expect(listbox).toBeInTheDocument();
    expect(dropdown).not.toBeNull();
    expect(dropdown?.parentElement).toBe(document.body);
  });

  it("selects country by click", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <CountrySelect value="RU" countries={["RU", "US"]} onChange={onChange} />,
    );

    await user.click(screen.getByRole("button", { name: /Russia \+7/i }));
    await user.click(
      screen.getByRole("option", { name: /United States \+1/i }),
    );

    expect(onChange).toHaveBeenCalledWith("US");
    expect(
      screen.queryByRole("listbox", { name: /Countries/i }),
    ).not.toBeInTheDocument();
  });

  it("filters countries by search value", async () => {
    const user = userEvent.setup();

    render(
      <CountrySelect
        value="RU"
        countries={["RU", "US", "DE"]}
        onChange={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Russia \+7/i }));

    const searchInput = screen.getByRole("textbox", {
      name: /Search country/i,
    });

    await user.type(searchInput, "uni");

    expect(
      screen.getByRole("option", { name: /United States \+1/i }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("option", { name: /Russia \+7/i }),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("option", { name: /Germany \+49/i }),
    ).not.toBeInTheDocument();
  });

  it("filters countries by calling code", async () => {
    const user = userEvent.setup();

    render(
      <CountrySelect
        value="RU"
        countries={["RU", "US", "DE"]}
        onChange={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Russia \+7/i }));
    await user.type(screen.getByRole("textbox", { name: /Search country/i }), "+49");

    expect(screen.getByRole("option", { name: /Germany \+49/i })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /Russia \+7/i })).not.toBeInTheDocument();
  });

  it("clears search with accessible clear button", async () => {
    const user = userEvent.setup();

    render(
      <CountrySelect
        value="RU"
        countries={["RU", "US", "DE"]}
        onChange={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Russia \+7/i }));

    const searchInput = screen.getByRole("textbox", {
      name: /Search country/i,
    });

    await user.type(searchInput, "uni");

    const clearButton = screen.getByRole("button", {
      name: /Clear country search/i,
    });

    expect(clearButton).toBeInTheDocument();

    await user.click(clearButton);

    expect(searchInput).toHaveValue("");
    expect(screen.getByRole("option", { name: /Russia \+7/i })).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: /United States \+1/i }),
    ).toBeInTheDocument();
  });

  it("allows focusing clear search button with Tab", async () => {
    const user = userEvent.setup();

    render(
      <CountrySelect
        value="RU"
        countries={["RU", "US", "DE"]}
        onChange={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Russia \+7/i }));

    const searchInput = screen.getByRole("textbox", {
      name: /Search country/i,
    });

    await user.type(searchInput, "uni");

    const clearButton = screen.getByRole("button", {
      name: /Clear country search/i,
    });

    expect(searchInput).toHaveFocus();

    await user.tab();

    expect(clearButton).toHaveFocus();
  });

  it("selects country with keyboard arrows and Enter", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <CountrySelect value="RU" countries={["RU", "US"]} onChange={onChange} />,
    );

    const button = screen.getByRole("button", { name: /Russia \+7/i });

    button.focus();

    await user.keyboard("{ArrowDown}");

    const searchInput = screen.getByRole("textbox", {
      name: /Search country/i,
    });

    await waitFor(() => {
      expect(searchInput).toHaveFocus();
    });

    await user.keyboard("{ArrowDown}");

    await waitFor(() => {
      expect(
        screen.getByRole("option", { name: /Russia \+7/i }),
      ).toHaveFocus();
    });

    await user.keyboard("{ArrowDown}");

    await waitFor(() => {
      expect(
        screen.getByRole("option", { name: /United States \+1/i }),
      ).toHaveFocus();
    });

    await user.keyboard("{Enter}");

    expect(onChange).toHaveBeenCalledWith("US");
    expect(
      screen.queryByRole("listbox", { name: /Countries/i }),
    ).not.toBeInTheDocument();
  });

  it("supports Home and End keys inside the list", async () => {
    const user = userEvent.setup();

    render(
      <CountrySelect
        value="RU"
        countries={["RU", "US", "DE"]}
        onChange={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Russia \+7/i }));
    await user.keyboard("{ArrowDown}");

    await waitFor(() => {
      expect(screen.getByRole("option", { name: /Russia \+7/i })).toHaveFocus();
    });

    await user.keyboard("{End}");

    await waitFor(() => {
      expect(screen.getByRole("option", { name: /United States \+1/i })).toHaveFocus();
    });

    await user.keyboard("{Home}");

    await waitFor(() => {
      expect(screen.getByRole("option", { name: /Russia \+7/i })).toHaveFocus();
    });
  });

  it("closes dropdown with Escape", async () => {
    const user = userEvent.setup();

    render(
      <CountrySelect value="RU" countries={["RU", "US"]} onChange={vi.fn()} />,
    );

    await user.click(screen.getByRole("button", { name: /Russia \+7/i }));

    expect(
      screen.getByRole("listbox", { name: /Countries/i }),
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");

    expect(
      screen.queryByRole("listbox", { name: /Countries/i }),
    ).not.toBeInTheDocument();

    expect(screen.getByRole("button", { name: /Russia \+7/i })).toHaveFocus();
  });

  it("closes dropdown after outside pointer down", async () => {
    const user = userEvent.setup();

    render(
      <div>
        <CountrySelect value="RU" countries={["RU", "US"]} onChange={vi.fn()} />
        <button type="button">Outside</button>
      </div>,
    );

    await user.click(screen.getByRole("button", { name: /Russia \+7/i }));

    expect(screen.getByRole("listbox", { name: /Countries/i })).toBeInTheDocument();

    fireEvent.pointerDown(screen.getByRole("button", { name: /Outside/i }));

    expect(
      screen.queryByRole("listbox", { name: /Countries/i }),
    ).not.toBeInTheDocument();
  });

  it("renders custom flag", async () => {
    const user = userEvent.setup();

    render(
      <CountrySelect
        value="RU"
        countries={["RU", "US"]}
        renderFlag={(country) => <span data-testid={`flag-${country.code}`} />}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByTestId("flag-RU")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Russia \+7/i }));

    expect(screen.getByTestId("flag-US")).toBeInTheDocument();
  });

  it("does not open when disabled", async () => {
    const user = userEvent.setup();

    render(
      <CountrySelect
        value="RU"
        countries={["RU", "US"]}
        disabled
        onChange={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Russia \+7/i }));

    expect(
      screen.queryByRole("listbox", { name: /Countries/i }),
    ).not.toBeInTheDocument();
  });

  it("virtualizes country list when enabled", async () => {
    const user = userEvent.setup();

    render(<CountrySelect value="RU" virtualizeCountryList onChange={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: /Russia \+7/i }));

    const listbox = screen.getByRole("listbox", { name: /Countries/i });

    expect(listbox).toHaveAttribute("data-virtualized", "true");
    expect(document.querySelector(".rpm-countryListInner")).toBeInTheDocument();
    expect(screen.getAllByRole("option").length).toBeLessThan(80);
  });
});
