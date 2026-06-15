import type { PhoneCountryCode } from "../core";

const displayNamesCache = new Map<string, Intl.DisplayNames>();

function getDisplayNames(locale: string): Intl.DisplayNames | null {
  try {
    const cachedDisplayNames = displayNamesCache.get(locale);

    if (cachedDisplayNames) {
      return cachedDisplayNames;
    }

    const displayNames = new Intl.DisplayNames([locale], {
      type: "region",
    });

    displayNamesCache.set(locale, displayNames);

    return displayNames;
  } catch {
    return null;
  }
}

export function getPhoneCountryName(
  country: PhoneCountryCode,
  locale = "en",
): string {
  const displayNames = getDisplayNames(locale);

  return displayNames?.of(country) ?? country;
}
