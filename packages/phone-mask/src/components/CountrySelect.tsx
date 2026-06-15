import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { CSSProperties, KeyboardEvent, ReactNode, UIEvent } from "react";

import { createPortal } from "react-dom";

import {
  getPhoneCountries,
  getPhoneCountry,
  type PhoneCountry,
} from "../countries";
import type { PhoneCountryCode } from "../core";

export type CountryFlagRender = (country: PhoneCountry) => ReactNode;

export type CountrySelectClassNames = {
  root?: string;
  button?: string;
  dropdown?: string;
  searchWrapper?: string;
  search?: string;
  searchClearButton?: string;
  list?: string;
  option?: string;
  flag?: string;
};

export type CountrySelectProps = {
  value: PhoneCountryCode;
  countries?: PhoneCountryCode[];
  locale?: string;
  disabled?: boolean;
  virtualizeCountryList?: boolean;
  classNames?: CountrySelectClassNames;
  renderFlag?: CountryFlagRender;
  onChange: (country: PhoneCountryCode) => void;
};

type DropdownPosition = {
  top: number;
  left: number;
  width: number;
};

type DropdownCssVariables = CSSProperties & Record<`--${string}`, string>;

const DROPDOWN_OFFSET = 8;
const DROPDOWN_MIN_WIDTH = 260;
const VIEWPORT_PADDING = 16;

const COUNTRY_OPTION_HEIGHT = 40;
const COUNTRY_LIST_HEIGHT = 240;
const COUNTRY_LIST_OVERSCAN = 6;
const VIRTUALIZATION_THRESHOLD = 40;

const useSafeLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

function joinClassNames(
  ...classNames: Array<string | false | null | undefined>
): string {
  return classNames.filter(Boolean).join(" ");
}

function getUniqueCountries(countries: PhoneCountry[]): PhoneCountry[] {
  const seenCountries = new Set<PhoneCountryCode>();

  return countries.filter((country) => {
    if (seenCountries.has(country.code)) {
      return false;
    }

    seenCountries.add(country.code);

    return true;
  });
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function getDropdownCssVariables(element: HTMLElement): DropdownCssVariables {
  const computedStyle = window.getComputedStyle(element);

  return {
    "--rpm-background": computedStyle.getPropertyValue("--rpm-background"),
    "--rpm-text-color": computedStyle.getPropertyValue("--rpm-text-color"),
    "--rpm-muted-text-color": computedStyle.getPropertyValue(
      "--rpm-muted-text-color",
    ),
    "--rpm-border-color": computedStyle.getPropertyValue("--rpm-border-color"),
    "--rpm-border-color-hover": computedStyle.getPropertyValue(
      "--rpm-border-color-hover",
    ),
    "--rpm-border-color-focus": computedStyle.getPropertyValue(
      "--rpm-border-color-focus",
    ),
    "--rpm-border-color-error": computedStyle.getPropertyValue(
      "--rpm-border-color-error",
    ),
    "--rpm-disabled-background": computedStyle.getPropertyValue(
      "--rpm-disabled-background",
    ),
    "--rpm-disabled-text-color": computedStyle.getPropertyValue(
      "--rpm-disabled-text-color",
    ),
    "--rpm-radius": computedStyle.getPropertyValue("--rpm-radius"),
    "--rpm-height": computedStyle.getPropertyValue("--rpm-height"),
    "--rpm-font-size": computedStyle.getPropertyValue("--rpm-font-size"),
    "--rpm-label-font-size": computedStyle.getPropertyValue(
      "--rpm-label-font-size",
    ),
    "--rpm-message-font-size": computedStyle.getPropertyValue(
      "--rpm-message-font-size",
    ),
  };
}

function DefaultFlag({
  country,
  className,
}: {
  country: PhoneCountry;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={joinClassNames("rpm-countryFlagFallback", className)}
    >
      {country.code}
    </span>
  );
}

export function CountrySelect({
  value,
  countries,
  locale = "en",
  disabled,
  virtualizeCountryList = false,
  classNames,
  renderFlag,
  onChange,
}: CountrySelectProps) {
  const generatedId = useId();

  const rootRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pendingFocusIndexRef = useRef<number | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollTop, setScrollTop] = useState(0);
  const [dropdownPosition, setDropdownPosition] =
    useState<DropdownPosition | null>(null);
  const [dropdownVariables, setDropdownVariables] =
    useState<DropdownCssVariables | null>(null);

  const selectedCountry = useMemo(() => {
    return getPhoneCountry(value, locale);
  }, [value, locale]);

  const countryOptions = useMemo(() => {
    const availableCountries = getPhoneCountries({
      locale,
      countries,
    });

    return getUniqueCountries([selectedCountry, ...availableCountries]);
  }, [countries, locale, selectedCountry]);

  const filteredCountries = useMemo(() => {
    const normalizedSearch = searchValue.trim().toLowerCase();

    if (!normalizedSearch) {
      return countryOptions;
    }

    return countryOptions.filter((country) => {
      return [
        country.name,
        country.code,
        country.callingCode,
        `+${country.callingCode}`,
      ].some((searchTarget) => {
        return searchTarget.toLowerCase().includes(normalizedSearch);
      });
    });
  }, [countryOptions, searchValue]);

  const shouldVirtualize =
    virtualizeCountryList &&
    filteredCountries.length > VIRTUALIZATION_THRESHOLD;

  const virtualStartIndex = shouldVirtualize
    ? Math.max(
        0,
        Math.floor(scrollTop / COUNTRY_OPTION_HEIGHT) - COUNTRY_LIST_OVERSCAN,
      )
    : 0;

  const virtualEndIndex = shouldVirtualize
    ? Math.min(
        filteredCountries.length,
        Math.ceil((scrollTop + COUNTRY_LIST_HEIGHT) / COUNTRY_OPTION_HEIGHT) +
          COUNTRY_LIST_OVERSCAN,
      )
    : filteredCountries.length;

  const visibleCountries = shouldVirtualize
    ? filteredCountries.slice(virtualStartIndex, virtualEndIndex)
    : filteredCountries;

  const totalVirtualHeight = filteredCountries.length * COUNTRY_OPTION_HEIGHT;

  const listboxId = `${generatedId}-country-listbox`;
  const activeCountry = filteredCountries[activeIndex];

  const updateDropdownPosition = useCallback(() => {
    const buttonElement = buttonRef.current;
    const rootElement = rootRef.current;

    if (!buttonElement || typeof window === "undefined") {
      return;
    }

    const controlElement = buttonElement.closest(".rpm-control");
    const anchorElement =
      controlElement instanceof HTMLElement ? controlElement : buttonElement;

    const rect = anchorElement.getBoundingClientRect();
    const viewportWidth = window.innerWidth;

    const width = Math.min(
      Math.max(DROPDOWN_MIN_WIDTH, rect.width),
      viewportWidth - VIEWPORT_PADDING * 2,
    );

    const left = clamp(
      rect.left,
      VIEWPORT_PADDING,
      viewportWidth - width - VIEWPORT_PADDING,
    );

    setDropdownPosition({
      top: rect.bottom + DROPDOWN_OFFSET,
      left,
      width,
    });

    if (rootElement) {
      setDropdownVariables(getDropdownCssVariables(rootElement));
    }
  }, []);

  const scrollToOption = useCallback(
    (index: number) => {
      if (!shouldVirtualize) {
        return;
      }

      const listElement = listRef.current;

      if (!listElement) {
        return;
      }

      const optionTop = index * COUNTRY_OPTION_HEIGHT;
      const optionBottom = optionTop + COUNTRY_OPTION_HEIGHT;
      const currentScrollTop = listElement.scrollTop;
      const currentScrollBottom = currentScrollTop + COUNTRY_LIST_HEIGHT;

      let nextScrollTop = currentScrollTop;

      if (optionTop < currentScrollTop) {
        nextScrollTop = optionTop;
      }

      if (optionBottom > currentScrollBottom) {
        nextScrollTop = optionBottom - COUNTRY_LIST_HEIGHT;
      }

      listElement.scrollTop = nextScrollTop;
      setScrollTop(nextScrollTop);
    },
    [shouldVirtualize],
  );

  const focusOption = useCallback(
    (index: number) => {
      pendingFocusIndexRef.current = index;
      scrollToOption(index);

      requestAnimationFrame(() => {
        optionRefs.current[index]?.focus();
      });
    },
    [scrollToOption],
  );

  const closeDropdown = useCallback(() => {
    setIsOpen(false);
    setSearchValue("");
    setActiveIndex(0);
    setScrollTop(0);
    pendingFocusIndexRef.current = null;
  }, []);

  const openDropdown = useCallback(() => {
    setIsOpen(true);

    const selectedIndex = countryOptions.findIndex((country) => {
      return country.code === selectedCountry.code;
    });

    const nextActiveIndex = selectedIndex >= 0 ? selectedIndex : 0;

    setActiveIndex(nextActiveIndex);
    setScrollTop(0);
    pendingFocusIndexRef.current = null;
  }, [countryOptions, selectedCountry.code]);

  const moveActiveOption = useCallback(
    (direction: 1 | -1) => {
      if (filteredCountries.length === 0) {
        return;
      }

      setActiveIndex((currentIndex) => {
        const nextIndex =
          (currentIndex + direction + filteredCountries.length) %
          filteredCountries.length;

        focusOption(nextIndex);

        return nextIndex;
      });
    },
    [filteredCountries.length, focusOption],
  );

  const focusFirstOption = useCallback(() => {
    if (filteredCountries.length === 0) {
      return;
    }

    setActiveIndex(0);
    focusOption(0);
  }, [filteredCountries.length, focusOption]);

  const focusLastOption = useCallback(() => {
    if (filteredCountries.length === 0) {
      return;
    }

    const lastIndex = filteredCountries.length - 1;

    setActiveIndex(lastIndex);
    focusOption(lastIndex);
  }, [filteredCountries.length, focusOption]);

  const selectCountry = useCallback(
    (country: PhoneCountryCode) => {
      onChange(country);
      closeDropdown();

      requestAnimationFrame(() => {
        buttonRef.current?.focus();
      });
    },
    [closeDropdown, onChange],
  );

  useSafeLayoutEffect(() => {
    if (!isOpen) {
      return;
    }

    updateDropdownPosition();

    requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });

    window.addEventListener("resize", updateDropdownPosition);
    window.addEventListener("scroll", updateDropdownPosition, true);

    return () => {
      window.removeEventListener("resize", updateDropdownPosition);
      window.removeEventListener("scroll", updateDropdownPosition, true);
    };
  }, [isOpen, updateDropdownPosition]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleDocumentPointerDown(event: PointerEvent) {
      const target = event.target;

      if (!(target instanceof Node)) {
        return;
      }

      if (
        rootRef.current?.contains(target) ||
        dropdownRef.current?.contains(target)
      ) {
        return;
      }

      closeDropdown();
    }

    document.addEventListener("pointerdown", handleDocumentPointerDown);

    return () => {
      document.removeEventListener("pointerdown", handleDocumentPointerDown);
    };
  }, [closeDropdown, isOpen]);

  useEffect(() => {
    if (activeIndex >= filteredCountries.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, filteredCountries.length]);

  useEffect(() => {
    if (!isOpen || !shouldVirtualize) {
      return;
    }

    const pendingFocusIndex = pendingFocusIndexRef.current;

    if (pendingFocusIndex === null) {
      return;
    }

    if (
      pendingFocusIndex < virtualStartIndex ||
      pendingFocusIndex >= virtualEndIndex
    ) {
      return;
    }

    requestAnimationFrame(() => {
      optionRefs.current[pendingFocusIndex]?.focus();
      pendingFocusIndexRef.current = null;
    });
  }, [isOpen, shouldVirtualize, virtualStartIndex, virtualEndIndex]);

  function resetListScroll() {
    const listElement = listRef.current;

    if (listElement) {
      listElement.scrollTop = 0;
    }

    setScrollTop(0);
  }

  function handleListScroll(event: UIEvent<HTMLDivElement>) {
    if (!shouldVirtualize) {
      return;
    }

    setScrollTop(event.currentTarget.scrollTop);
  }

  function handleButtonKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();

      if (!isOpen) {
        openDropdown();
        return;
      }

      focusFirstOption();
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      if (!isOpen) {
        openDropdown();
        return;
      }

      focusLastOption();
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();

      if (isOpen) {
        closeDropdown();
        return;
      }

      openDropdown();
      return;
    }

    if (event.key === "Escape") {
      closeDropdown();
    }
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusFirstOption();
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      focusLastOption();
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();

      if (activeCountry) {
        selectCountry(activeCountry.code);
      }

      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      closeDropdown();
      buttonRef.current?.focus();
    }
  }

  function handleOptionKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    country: PhoneCountry,
  ) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveActiveOption(1);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActiveOption(-1);
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      focusFirstOption();
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      focusLastOption();
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectCountry(country.code);
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      closeDropdown();
      buttonRef.current?.focus();
    }
  }

  function renderCountryFlag(country: PhoneCountry) {
    if (renderFlag) {
      return (
        <span
          aria-hidden="true"
          className={joinClassNames("rpm-countryFlagSlot", classNames?.flag)}
        >
          {renderFlag(country)}
        </span>
      );
    }

    return <DefaultFlag country={country} className={classNames?.flag} />;
  }

  function renderCountryOption(country: PhoneCountry, index: number) {
    const isSelected = country.code === selectedCountry.code;
    const isActive = index === activeIndex;

    const optionStyle: CSSProperties | undefined = shouldVirtualize
      ? {
          height: COUNTRY_OPTION_HEIGHT,
          position: "absolute",
          top: index * COUNTRY_OPTION_HEIGHT,
          left: 0,
          right: 0,
        }
      : undefined;

    return (
      <button
        aria-label={`${country.name} +${country.callingCode}`}
        aria-selected={isSelected}
        className={joinClassNames("rpm-countryOption", classNames?.option)}
        data-active={isActive ? "true" : undefined}
        data-selected={isSelected ? "true" : undefined}
        data-virtualized={shouldVirtualize ? "true" : undefined}
        id={`${listboxId}-${country.code}`}
        key={country.code}
        ref={(element) => {
          optionRefs.current[index] = element;
        }}
        role="option"
        style={optionStyle}
        tabIndex={0}
        type="button"
        onClick={() => {
          selectCountry(country.code);
        }}
        onFocus={() => {
          setActiveIndex(index);
        }}
        onKeyDown={(event) => {
          handleOptionKeyDown(event, country);
        }}
      >
        {renderCountryFlag(country)}

        <span className="rpm-countryOptionName">{country.name}</span>

        <span className="rpm-countryOptionCode">+{country.callingCode}</span>
      </button>
    );
  }

  const dropdownStyle: CSSProperties | undefined = dropdownPosition
    ? {
        ...dropdownVariables,
        top: dropdownPosition.top,
        left: dropdownPosition.left,
        width: dropdownPosition.width,
      }
    : undefined;

  const dropdown =
    isOpen && typeof document !== "undefined"
      ? createPortal(
          <div
            className={joinClassNames(
              "rpm-countryDropdown",
              classNames?.dropdown,
            )}
            ref={dropdownRef}
            style={dropdownStyle}
          >
            <div
              className={joinClassNames(
                "rpm-countrySearchWrapper",
                classNames?.searchWrapper,
              )}
            >
              <input
                aria-label="Search country"
                className={joinClassNames(
                  "rpm-countrySearch",
                  classNames?.search,
                )}
                placeholder="Search country"
                ref={searchInputRef}
                type="text"
                value={searchValue}
                onChange={(event) => {
                  setSearchValue(event.target.value);
                  setActiveIndex(0);
                  pendingFocusIndexRef.current = null;
                  resetListScroll();
                }}
                onKeyDown={handleSearchKeyDown}
              />

              {searchValue ? (
                <button
                  aria-label="Clear country search"
                  className={joinClassNames(
                    "rpm-countrySearchClearButton",
                    classNames?.searchClearButton,
                  )}
                  type="button"
                  onClick={() => {
                    setSearchValue("");
                    setActiveIndex(0);
                    pendingFocusIndexRef.current = null;
                    resetListScroll();
                    searchInputRef.current?.focus();
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    version="1.1"
                    width="16"
                    height="16"
                    x="0"
                    y="0"
                    viewBox="0 0 329.269 329"
                  >
                    <g>
                      <path
                        d="M194.8 164.77 323.013 36.555c8.343-8.34 8.343-21.825 0-30.164-8.34-8.34-21.825-8.34-30.164 0L164.633 134.605 36.422 6.391c-8.344-8.34-21.824-8.34-30.164 0-8.344 8.34-8.344 21.824 0 30.164l128.21 128.215L6.259 292.984c-8.344 8.34-8.344 21.825 0 30.164a21.266 21.266 0 0 0 15.082 6.25c5.46 0 10.922-2.09 15.082-6.25l128.21-128.214 128.216 128.214a21.273 21.273 0 0 0 15.082 6.25c5.46 0 10.922-2.09 15.082-6.25 8.343-8.34 8.343-21.824 0-30.164zm0 0"
                        fill="#6b7280"
                        opacity="1"
                        data-original="#000000"
                      ></path>
                    </g>
                  </svg>
                </button>
              ) : null}
            </div>

            <div
              aria-activedescendant={
                activeCountry ? `${listboxId}-${activeCountry.code}` : undefined
              }
              aria-label="Countries"
              className={joinClassNames("rpm-countryList", classNames?.list)}
              data-virtualized={shouldVirtualize ? "true" : undefined}
              id={listboxId}
              ref={listRef}
              role="listbox"
              onScroll={handleListScroll}
            >
              {filteredCountries.length > 0 ? (
                shouldVirtualize ? (
                  <div
                    className="rpm-countryListInner"
                    style={{ height: totalVirtualHeight }}
                  >
                    {visibleCountries.map((country, visibleIndex) => {
                      const realIndex = virtualStartIndex + visibleIndex;

                      return renderCountryOption(country, realIndex);
                    })}
                  </div>
                ) : (
                  filteredCountries.map((country, index) => {
                    return renderCountryOption(country, index);
                  })
                )
              ) : (
                <div className="rpm-countryEmpty">No countries found</div>
              )}
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div
      className={joinClassNames("rpm-countryPicker", classNames?.root)}
      ref={rootRef}
    >
      <button
        aria-controls={isOpen ? listboxId : undefined}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={`${selectedCountry.name} +${selectedCountry.callingCode}`}
        className={joinClassNames("rpm-countryButton", classNames?.button)}
        disabled={disabled}
        ref={buttonRef}
        type="button"
        onClick={() => {
          if (isOpen) {
            closeDropdown();
            return;
          }

          openDropdown();
        }}
        onKeyDown={handleButtonKeyDown}
      >
        {renderCountryFlag(selectedCountry)}

        <span className="rpm-countryButtonCode">
          +{selectedCountry.callingCode}
        </span>

        <span className="rpm-countryButtonArrow" aria-hidden="true" />
      </button>

      {dropdown}
    </div>
  );
}
