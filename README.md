# React Phone Mask

Production-ready React phone input toolkit with country-aware masks, live formatting, validation metadata, E.164 output, accessible country picker, headless hook and pure utility functions.

The npm package is:

```txt
@eroyeroy/react-phone-mask
```

The package lives in:

```txt
packages/phone-mask
```

The documentation/playground app lives in:

```txt
apps/playground
```

## API layers

The library is designed for three integration levels.

### 1. Ready UI component

Use `PhoneInput` when you want the full field: label, input, country picker, helper text, error state, styles and caret-safe formatting.

```tsx
import { PhoneInput } from "@eroyeroy/react-phone-mask";
import "@eroyeroy/react-phone-mask/styles.css";

export function Form() {
  return (
    <PhoneInput
      defaultCountry="RU"
      label="Phone number"
      onValueChange={(data) => {
        console.log(data.e164);
        console.log(data.isValid);
      }}
    />
  );
}
```

### 2. Headless hook

Use `usePhoneInput` when the consumer wants their own input component, select, UI kit or form layout.

```tsx
import {
  getPhoneCountries,
  usePhoneInput,
  type PhoneCountryCode,
} from "@eroyeroy/react-phone-mask";

const countries = getPhoneCountries({
  countries: ["RU", "US", "DE", "FR"],
});

export function CustomPhoneField() {
  const phone = usePhoneInput({
    defaultCountry: "RU",
    onValueChange: (data) => {
      console.log(data.e164);
    },
  });

  return (
    <div>
      <select
        value={phone.country}
        onChange={(event) => {
          phone.setCountry(event.target.value as PhoneCountryCode);
        }}
      >
        {countries.map((country) => (
          <option key={country.code} value={country.code}>
            {country.name} +{country.callingCode}
          </option>
        ))}
      </select>

      <input ref={phone.inputRef} {...phone.inputProps} />
    </div>
  );
}
```

### 3. Pure utility functions

Use core functions without React rendering.

```ts
import {
  formatPhoneInput,
  getPhoneInputValueData,
  normalizePhoneDigits,
  parsePhoneInput,
} from "@eroyeroy/react-phone-mask";

const formatted = formatPhoneInput("9991234567", {
  country: "RU",
});

const parsed = parsePhoneInput(formatted, "RU");
const data = getPhoneInputValueData("9991234567", { country: "RU" });

console.log(formatted); // "999 123-45-67"
console.log(parsed.e164); // "+79991234567"
console.log(data.isValid); // boolean
console.log(normalizePhoneDigits("+7 (999) 123-45-67")); // "79991234567"
```

## Features

- Ready-to-use `PhoneInput` component
- Headless `usePhoneInput` hook with caret-safe `inputRef`
- Pure formatting, parsing and normalization utilities
- TypeScript-first public API
- Country-aware phone masks powered by `libphonenumber-js`
- E.164 output for backend APIs
- `isPossible` and `isValid` validation flags
- Controlled and uncontrolled value/country modes
- Full country list and custom country subsets
- Single-country mode without interactive selector
- Searchable and keyboard-friendly country picker
- Optional country list virtualization
- Custom flag renderer
- CSS variables and class name overrides
- SSR-friendly ESM and CJS package output
- Package validation with `publint` and `are-the-types-wrong`
- Vitest and Testing Library coverage

## Installation

npm:

```bash
npm install @eroyeroy/react-phone-mask
```

yarn:

```bash
yarn add @eroyeroy/react-phone-mask
```

pnpm:

```bash
pnpm add @eroyeroy/react-phone-mask
```

bun:

```bash
bun add @eroyeroy/react-phone-mask
```

## Value metadata

`PhoneInput`, `usePhoneInput` and `getPhoneInputValueData` return the same phone metadata shape.

```ts
type PhoneInputValueChangeData = {
  country: PhoneCountryCode;
  callingCode: string;
  rawValue: string;
  digits: string;
  nationalNumber: string;
  e164: string | null;
  international: string;
  isPossible: boolean;
  isValid: boolean;
  formattedValue: string;
};
```

Use `isPossible` for live UI feedback and `isValid` for stricter submit-time validation.

## Styling

Import the default styles once:

```tsx
import "@eroyeroy/react-phone-mask/styles.css";
```

Customize with CSS variables:

```css
.rpm-root {
  --rpm-background: #ffffff;
  --rpm-text-color: #0f172a;
  --rpm-muted-text-color: #64748b;
  --rpm-border-color: #cbd5e1;
  --rpm-border-color-hover: #94a3b8;
  --rpm-border-color-focus: #2563eb;
  --rpm-border-color-error: #dc2626;
  --rpm-disabled-background: #f8fafc;
  --rpm-disabled-text-color: #94a3b8;
  --rpm-radius: 12px;
  --rpm-height: 44px;
  --rpm-font-size: 14px;
  --rpm-label-font-size: 14px;
  --rpm-message-font-size: 13px;
}
```

## Repository structure

```txt
react-phone-mask/
  apps/
    playground/
  packages/
    phone-mask/
  .github/
    workflows/
  package.json
  pnpm-workspace.yaml
  tsconfig.base.json
```

## Development

Install dependencies:

```bash
pnpm install
```

Run the playground/docs:

```bash
pnpm dev
```

Run package tests:

```bash
pnpm --filter @eroyeroy/react-phone-mask test
```

Run type checking:

```bash
pnpm --filter @eroyeroy/react-phone-mask check-types
```

Build the library:

```bash
pnpm --filter @eroyeroy/react-phone-mask build
```

Run the full quality gate:

```bash
pnpm quality
```

## Quality checks

The project quality gate checks:

- tests
- TypeScript types
- production build
- package exports
- package type resolution
- playground production build

Package validation tools:

- `vitest`
- `typescript`
- `vite`
- `publint`
- `@arethetypeswrong/cli`

## Publishing checklist

Before publishing:

```bash
pnpm install
pnpm quality
pnpm --filter @eroyeroy/react-phone-mask pack:dry-run
```

Then create a real package tarball:

```bash
cd packages/phone-mask
npm pack
```

Install the generated `.tgz` file in a clean React project and verify:

- package installs correctly
- styles import resolves correctly
- TypeScript types resolve correctly
- production build works
- `PhoneInput` formats and validates values
- `usePhoneInput` works with a custom input
- core utilities return expected metadata
- country select works with keyboard and pointer

## License

MIT
