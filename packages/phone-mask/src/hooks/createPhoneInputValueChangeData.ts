import { getPhoneInputValueData } from "../core";

import type { PhoneCountryCode } from "../core";
import type { PhoneInputValueChangeData } from "./types";

type CreatePhoneInputValueChangeDataOptions = {
  value: string;
  country: PhoneCountryCode;
  international: boolean;
};

export function createPhoneInputValueChangeData({
  value,
  country,
  international,
}: CreatePhoneInputValueChangeDataOptions): PhoneInputValueChangeData {
  return getPhoneInputValueData(value, {
    country,
    international,
  });
}
