# Changelog

## 0.2.0

Final headless/core API pass.

### Added

- `usePhoneInput` now exposes `inputRef` so custom inputs can keep caret correction while using the headless API.
- `getPhoneInputValueData` pure helper for formatting and parsing in one call.
- Playground/docs examples for ready UI, headless usage and core utilities.
- README documentation for the three API layers.

### Changed

- Moved caret handling into the headless hook and simplified `PhoneInput` to compose the hook.
- Clarified controlled usage: consumers should use `onValueChange`, not native `onChange`, for form state.

## 0.1.0

Initial beta release candidate.

### Added

- React `PhoneInput` component.
- `CountrySelect` with search, portal dropdown and keyboard navigation.
- Optional virtualized country list.
- Controlled and uncontrolled modes.
- Country-specific formatting and parsing helpers.
- E.164 output and validation metadata.
- CSS variables and custom flag rendering.
- ESM and CJS package output.
- Bundled type declarations and CJS declaration copy.
- Unit, hook and component tests.
- Package validation scripts.
