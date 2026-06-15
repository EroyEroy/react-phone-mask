import { useMemo, useState } from "react";

import {
  PhoneInput,
  getPhoneCountries,
  usePhoneInput,
  type PhoneCountry,
  type PhoneCountryCode,
  type PhoneInputValueChangeData,
} from "@eroyeroy/react-phone-mask";

const DEMO_COUNTRIES = [
  "RU",
  "US",
  "DE",
  "FR",
  "GB",
  "TR",
] satisfies PhoneCountryCode[];

const FEATURE_ITEMS = [
  {
    title: "Ready UI component",
    description:
      "Use PhoneInput when you want a complete styled input with label, validation text and country picker.",
  },
  {
    title: "Headless hook",
    description:
      "Use usePhoneInput with your own input, select, UI-kit component or form library.",
  },
  {
    title: "Accessible select",
    description:
      "Country picker supports search, portal rendering, keyboard navigation and Escape closing.",
  },
  {
    title: "Typed metadata",
    description:
      "Every change returns E.164, national number, digits, calling code and validation metadata.",
  },
  {
    title: "Core utilities",
    description:
      "Format, parse, normalize and validate phone values outside React components.",
  },
];

const PHONE_INPUT_PROPS = [
  {
    name: "value",
    type: "string",
    defaultValue: "—",
    description: "Controlled input value.",
  },
  {
    name: "defaultValue",
    type: "string",
    defaultValue: '""',
    description: "Initial value for uncontrolled mode.",
  },
  {
    name: "country",
    type: "PhoneCountryCode",
    defaultValue: "—",
    description: "Controlled selected country.",
  },
  {
    name: "defaultCountry",
    type: "PhoneCountryCode",
    defaultValue: '"US"',
    description: "Initial country for uncontrolled mode.",
  },
  {
    name: "countries",
    type: "PhoneCountryCode[]",
    defaultValue: "all countries",
    description: "Allowed countries for the country picker.",
  },
  {
    name: "withCountrySelect",
    type: "boolean",
    defaultValue: "true",
    description: "Shows interactive country picker or static calling code.",
  },
  {
    name: "virtualizeCountryList",
    type: "boolean",
    defaultValue: "false",
    description: "Renders only visible country options for large lists.",
  },
  {
    name: "autoPlaceholder",
    type: "boolean",
    defaultValue: "true",
    description: "Generates placeholder from country example number.",
  },
  {
    name: "limitMaxLength",
    type: "boolean",
    defaultValue: "true",
    description: "Limits input by country national number length.",
  },
  {
    name: "clearOnCountryChange",
    type: "boolean",
    defaultValue: "true",
    description: "Clears formatted value after country change.",
  },
  {
    name: "renderFlag",
    type: "(country) => ReactNode",
    defaultValue: "—",
    description: "Custom flag renderer.",
  },
  {
    name: "onValueChange",
    type: "(data) => void",
    defaultValue: "—",
    description: "Called with formatted value and phone metadata.",
  },
  {
    name: "onCountryChange",
    type: "(country, data) => void",
    defaultValue: "—",
    description: "Called when selected country changes.",
  },
];

const HEADLESS_API = [
  {
    name: "value",
    type: "string",
    description: "Current formatted input value.",
  },
  {
    name: "country",
    type: "PhoneCountryCode",
    description: "Current selected country.",
  },
  {
    name: "data",
    type: "PhoneInputValueChangeData",
    description: "Formatted value and parsed phone metadata.",
  },
  {
    name: "setValue",
    type: "(value: string) => data",
    description: "Formats and stores a new value.",
  },
  {
    name: "setCountry",
    type: "(country) => data",
    description: "Changes selected country and returns recalculated metadata.",
  },
  {
    name: "inputRef",
    type: "RefObject<HTMLInputElement | null>",
    description: "Attach to your input to enable caret correction after formatting.",
  },
  {
    name: "inputProps",
    type: "Input props",
    description: "Spread into a native input or compatible design-system input.",
  },
];

const CORE_UTILITIES = [
  {
    name: "formatPhoneInput",
    description: "Returns a country-aware display value.",
  },
  {
    name: "parsePhoneInput",
    description: "Returns E.164, national digits and validation flags.",
  },
  {
    name: "getPhoneInputValueData",
    description: "Combines formatting and parsing in one pure function.",
  },
  {
    name: "normalizePhoneDigits",
    description: "Removes all non-digit characters.",
  },
  {
    name: "getPhoneCountries",
    description: "Returns localized country metadata for custom selectors.",
  },
];

const CSS_VARIABLES = [
  {
    name: "--rpm-background",
    defaultValue: "#ffffff",
    description: "Input and dropdown background.",
  },
  {
    name: "--rpm-text-color",
    defaultValue: "#111827",
    description: "Main text color.",
  },
  {
    name: "--rpm-muted-text-color",
    defaultValue: "#6b7280",
    description: "Placeholder, helper text and muted labels.",
  },
  {
    name: "--rpm-border-color",
    defaultValue: "#d1d5db",
    description: "Default border color.",
  },
  {
    name: "--rpm-border-color-hover",
    defaultValue: "#9ca3af",
    description: "Border color on hover.",
  },
  {
    name: "--rpm-border-color-focus",
    defaultValue: "#2563eb",
    description: "Focus ring and active option color.",
  },
  {
    name: "--rpm-border-color-error",
    defaultValue: "#dc2626",
    description: "Error state border and text color.",
  },
  {
    name: "--rpm-radius",
    defaultValue: "10px",
    description: "Input and dropdown border radius.",
  },
  {
    name: "--rpm-height",
    defaultValue: "44px",
    description: "Input control height.",
  },
  {
    name: "--rpm-font-size",
    defaultValue: "14px",
    description: "Input, select and dropdown font size.",
  },
];

function renderFlag(country: PhoneCountry) {
  return (
    <img
      alt=""
      loading="lazy"
      src={`https://flagcdn.com/w40/${country.code.toLowerCase()}.png`}
    />
  );
}

function formatJson(data: unknown): string {
  return JSON.stringify(data, null, 2);
}

function getValidationLabel(data: PhoneInputValueChangeData | null): string {
  if (!data || data.formattedValue.length === 0) {
    return "Waiting for input";
  }

  if (data.isValid) {
    return "Valid phone number";
  }

  if (data.isPossible) {
    return "Possible, but not strictly valid";
  }

  return "Incomplete or impossible";
}

function getValidationTone(data: PhoneInputValueChangeData | null): string {
  if (!data || data.formattedValue.length === 0) {
    return "idle";
  }

  if (data.isValid) {
    return "success";
  }

  if (data.isPossible) {
    return "warning";
  }

  return "error";
}


function HeadlessPhoneExample() {
  const [headlessData, setHeadlessData] =
    useState<PhoneInputValueChangeData | null>(null);

  const phone = usePhoneInput({
    defaultCountry: "RU",
    onValueChange: setHeadlessData,
  });

  const countries = useMemo(() => {
    return getPhoneCountries({
      countries: DEMO_COUNTRIES,
      locale: "en",
    });
  }, []);

  return (
    <div className="headlessField">
      <label className="headlessLabel" htmlFor="headless-phone">
        Custom UI phone
      </label>

      <div className="headlessControl">
        <select
          aria-label="Country"
          className="headlessSelect"
          value={phone.country}
          onChange={(event) => {
            phone.setCountry(event.target.value as PhoneCountryCode);
          }}
        >
          {countries.map((country) => (
            <option key={country.code} value={country.code}>
              {country.code} +{country.callingCode}
            </option>
          ))}
        </select>

        <input
          {...phone.inputProps}
          id="headless-phone"
          ref={phone.inputRef}
          className="headlessInput"
          placeholder="999 123-45-67"
        />
      </div>

      <div className="headlessMeta">
        <span>E.164: {headlessData?.e164 ?? "—"}</span>
        <span>Valid: {headlessData?.isValid ? "yes" : "no"}</span>
      </div>
    </div>
  );
}

export function App() {
  const [sandboxValue, setSandboxValue] = useState("");
  const [sandboxCountry, setSandboxCountry] = useState<PhoneCountryCode>("RU");
  const [sandboxData, setSandboxData] =
    useState<PhoneInputValueChangeData | null>(null);
  const [singleCountryData, setSingleCountryData] =
    useState<PhoneInputValueChangeData | null>(null);

  const countryCount = useMemo(() => {
    return getPhoneCountries().length;
  }, []);

  const heroStats = useMemo(
    () => [
      {
        value: `${countryCount}+`,
        label: "countries available",
      },
      {
        value: "A11y",
        label: "keyboard-friendly select",
      },
      {
        value: "3 layers",
        label: "UI, hook and core API",
      },
    ],
    [countryCount],
  );

  const sandboxResult = useMemo(() => {
    return {
      formattedValue: sandboxValue,
      country: sandboxCountry,
      callingCode: sandboxData?.callingCode ?? "",
      nationalNumber: sandboxData?.nationalNumber ?? "",
      e164: sandboxData?.e164 ?? null,
      international: sandboxData?.international ?? "",
      isPossible: sandboxData?.isPossible ?? false,
      isValid: sandboxData?.isValid ?? false,
    };
  }, [sandboxCountry, sandboxData, sandboxValue]);

  const sandboxError =
    sandboxValue.length > 0 && sandboxData?.isPossible === false
      ? "Phone number is incomplete or impossible for selected country"
      : undefined;

  const validationTone = getValidationTone(sandboxData);

  return (
    <main className="page">
      <header className="siteHeader">
        <a className="brand" href="#top" aria-label="React Phone Mask home">
          <span className="brandMark">RPM</span>
          <span className="brandText">React Phone Mask</span>
        </a>

        <nav className="nav" aria-label="Page navigation">
          <a href="#sandbox">Sandbox</a>
          <a href="#examples">Examples</a>
          <a href="#api">API</a>
          <a href="#docs">Docs</a>
          <a href="#quality">Quality</a>
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="heroContent">
          <p className="eyebrow">React · TypeScript · Phone input</p>

          <h1>React Phone Mask</h1>

          <p className="heroText">
            A lightweight React phone input library with country formatting,
            accessible country picker, E.164 output, typed metadata and
            customizable styles.
          </p>

          <div className="heroActions">
            <a className="primaryButton" href="#sandbox">
              Try sandbox
            </a>
            <a className="secondaryButton" href="#api">
              View API
            </a>
          </div>

          <dl className="heroStats" aria-label="Package stats">
            {heroStats.map((stat) => (
              <div key={stat.label}>
                <dt>{stat.value}</dt>
                <dd>{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="heroPanel" aria-label="Phone input preview">
          <div className="windowBar">
            <span />
            <span />
            <span />
          </div>

          <PhoneInput
            className="heroPhone"
            countries={DEMO_COUNTRIES}
            defaultCountry="RU"
            label="Phone number"
            renderFlag={renderFlag}
          />

          <div className="heroMeta">
            <span>Country picker</span>
            <span>Masking</span>
            <span>E.164</span>
          </div>
        </div>
      </section>

      <section className="features" aria-label="Features">
        {FEATURE_ITEMS.map((feature) => (
          <article className="featureCard" key={feature.title}>
            <h2>{feature.title}</h2>
            <p>{feature.description}</p>
          </article>
        ))}
      </section>

      <section className="section" id="sandbox">
        <div className="sectionHeader">
          <p className="eyebrow">Interactive sandbox</p>
          <h2>Controlled phone input</h2>
          <p>
            This example stores formatted value, selected country and validation
            metadata in React state.
          </p>
        </div>

        <div className="sandboxGrid">
          <article className="demoCard">
            <PhoneInput
              className="sandboxInput"
              countries={DEMO_COUNTRIES}
              country={sandboxCountry}
              error={sandboxError}
              helperText="Live validation uses isPossible, strict submit validation can use isValid."
              label="Controlled phone"
              renderFlag={renderFlag}
              value={sandboxValue}
              onCountryChange={(country) => {
                setSandboxCountry(country);
              }}
              onValueChange={(data) => {
                setSandboxValue(data.formattedValue);
                setSandboxData(data);
              }}
            />

            <div className="statusGrid">
              <div className="statusItem">
                <span className="statusLabel">State</span>
                <strong data-tone={validationTone}>
                  {getValidationLabel(sandboxData)}
                </strong>
              </div>

              <div className="statusItem">
                <span className="statusLabel">E.164</span>
                <strong>{sandboxData?.e164 ?? "—"}</strong>
              </div>
            </div>
          </article>

          <pre className="resultPanel">
            <code>{formatJson(sandboxResult)}</code>
          </pre>
        </div>
      </section>

      <section className="section" id="examples">
        <div className="sectionHeader">
          <p className="eyebrow">Examples</p>
          <h2>Usage patterns</h2>
          <p>
            The package supports complete UI usage, headless custom inputs,
            single-country flows, custom styling and custom flag rendering.
          </p>
        </div>

        <div className="examplesGrid">
          <article className="demoCard">
            <div className="cardHeader">
              <h3>Uncontrolled</h3>
              <p>Internal value and country state.</p>
            </div>

            <PhoneInput
              countries={DEMO_COUNTRIES}
              defaultCountry="RU"
              helperText="The value is managed by the component."
              label="Phone number"
              renderFlag={renderFlag}
            />
          </article>

          <article className="demoCard">
            <div className="cardHeader">
              <h3>Headless custom input</h3>
              <p>Use your own markup and keep formatting, parsing and caret logic.</p>
            </div>

            <HeadlessPhoneExample />
          </article>

          <article className="demoCard">
            <div className="cardHeader">
              <h3>All countries</h3>
              <p>Full country list with virtualized dropdown rendering.</p>
            </div>

            <PhoneInput
              defaultCountry="RU"
              helperText="Search any country by name, ISO code or calling code."
              label="All countries"
              renderFlag={renderFlag}
              virtualizeCountryList
            />
          </article>

          <article className="demoCard">
            <div className="cardHeader">
              <h3>Single country</h3>
              <p>Static calling code without dropdown.</p>
            </div>

            <PhoneInput
              defaultCountry="RU"
              helperText={`E.164: ${singleCountryData?.e164 ?? "—"}`}
              label="Russian phone"
              renderFlag={renderFlag}
              withCountrySelect={false}
              onValueChange={setSingleCountryData}
            />
          </article>

          <article className="demoCard darkCard">
            <div className="cardHeader">
              <h3>Dark variant</h3>
              <p>Styled only with CSS variables.</p>
            </div>

            <PhoneInput
              className="darkPhone"
              countries={DEMO_COUNTRIES}
              defaultCountry="US"
              helperText="No separate component variant is required."
              label="Dark phone input"
              renderFlag={renderFlag}
            />
          </article>

          <article className="demoCard compactCard">
            <div className="cardHeader">
              <h3>Compact variant</h3>
              <p>Smaller height and radius for dense forms.</p>
            </div>

            <PhoneInput
              className="compactPhone"
              countries={["DE", "FR", "GB", "US"]}
              defaultCountry="DE"
              label="Compact phone"
              renderFlag={renderFlag}
            />
          </article>
        </div>
      </section>

      <section className="section" id="api">
        <div className="sectionHeader">
          <p className="eyebrow">API</p>
          <h2>Minimal setup, typed output</h2>
          <p>
            Pick the level you need: ready UI component, headless hook or pure
            formatting/parsing functions.
          </p>
        </div>

        <div className="codeGrid">
          <pre className="codePanel">
            <code>{`import { PhoneInput } from "@eroyeroy/react-phone-mask";
import "@eroyeroy/react-phone-mask/styles.css";

export function Form() {
  return (
    <PhoneInput
      label="Phone number"
      defaultCountry="RU"
      countries={["RU", "US", "DE", "FR"]}
      onValueChange={(data) => {
        console.log(data.e164);
        console.log(data.isPossible);
        console.log(data.isValid);
      }}
    />
  );
}`}</code>
          </pre>

          <article className="apiCard">
            <h3>Returned data</h3>

            <ul>
              <li>
                <code>formattedValue</code> — display value
              </li>
              <li>
                <code>e164</code> — normalized international number
              </li>
              <li>
                <code>nationalNumber</code> — national significant digits
              </li>
              <li>
                <code>isPossible</code> — good for live validation
              </li>
              <li>
                <code>isValid</code> — good for submit-time validation
              </li>
            </ul>
          </article>
        </div>
      </section>

      <section className="section" id="docs">
        <div className="sectionHeader">
          <p className="eyebrow">Docs</p>
          <h2>Props, styling and validation model</h2>
          <p>
            The playground doubles as a compact documentation page for the
            component API, headless API, core utilities and styling surface.
          </p>
        </div>

        <div className="docsGrid">
          <article className="docsCard docsCardWide">
            <div className="docsCardHeader">
              <h3>PhoneInput props</h3>
              <p>Main props used for controlled and uncontrolled forms.</p>
            </div>

            <div className="tableScroll">
              <table className="docsTable">
                <thead>
                  <tr>
                    <th>Prop</th>
                    <th>Type</th>
                    <th>Default</th>
                    <th>Description</th>
                  </tr>
                </thead>

                <tbody>
                  {PHONE_INPUT_PROPS.map((prop) => (
                    <tr key={prop.name}>
                      <td>
                        <code>{prop.name}</code>
                      </td>
                      <td>
                        <code>{prop.type}</code>
                      </td>
                      <td>
                        <code>{prop.defaultValue}</code>
                      </td>
                      <td>{prop.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="docsCard docsCardWide">
            <div className="docsCardHeader">
              <h3>usePhoneInput return</h3>
              <p>Headless fields use the same formatter and parser as PhoneInput.</p>
            </div>

            <div className="tableScroll">
              <table className="docsTable">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Description</th>
                  </tr>
                </thead>

                <tbody>
                  {HEADLESS_API.map((item) => (
                    <tr key={item.name}>
                      <td>
                        <code>{item.name}</code>
                      </td>
                      <td>
                        <code>{item.type}</code>
                      </td>
                      <td>{item.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="docsCard docsCardWide">
            <div className="docsCardHeader">
              <h3>Core utilities</h3>
              <p>Use these helpers when React rendering is not needed.</p>
            </div>

            <div className="utilityGrid">
              {CORE_UTILITIES.map((utility) => (
                <div key={utility.name}>
                  <code>{utility.name}</code>
                  <span>{utility.description}</span>
                </div>
              ))}
            </div>

            <pre className="miniCodePanel">
              <code>{`const formatted = formatPhoneInput("9991234567", {
  country: "RU",
});

const parsed = parsePhoneInput(formatted, "RU");
const data = getPhoneInputValueData("9991234567", {
  country: "RU",
});`}</code>
            </pre>
          </article>

          <article className="docsCard docsCardWide">
            <div className="docsCardHeader">
              <h3>CSS variables</h3>
              <p>
                Override variables on the root component class to create custom
                visual variants.
              </p>
            </div>

            <div className="tableScroll">
              <table className="docsTable">
                <thead>
                  <tr>
                    <th>Variable</th>
                    <th>Default</th>
                    <th>Description</th>
                  </tr>
                </thead>

                <tbody>
                  {CSS_VARIABLES.map((variable) => (
                    <tr key={variable.name}>
                      <td>
                        <code>{variable.name}</code>
                      </td>
                      <td>
                        <code>{variable.defaultValue}</code>
                      </td>
                      <td>{variable.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="docsCard">
            <div className="docsCardHeader">
              <h3>Validation model</h3>
              <p>
                The library exposes two validation flags because live typing and
                final form submission usually need different strictness.
              </p>
            </div>

            <div className="validationList">
              <div>
                <code>isPossible</code>
                <span>
                  Best for live UI feedback. Checks whether the value can be a
                  phone number for selected country by length and structure.
                </span>
              </div>

              <div>
                <code>isValid</code>
                <span>
                  Best for submit-time validation. Uses stricter
                  libphonenumber-js rules and may reject structurally possible
                  numbers.
                </span>
              </div>
            </div>
          </article>

          <article className="docsCard">
            <div className="docsCardHeader">
              <h3>Import surface</h3>
              <p>
                Components, hooks and core helpers are exported from the package
                root.
              </p>
            </div>

            <pre className="miniCodePanel">
              <code>{`import {
  PhoneInput,
  CountrySelect,
  usePhoneInput,
  formatPhoneInput,
  parsePhoneInput,
  getPhoneInputValueData,
  getPhoneCountries,
} from "@eroyeroy/react-phone-mask";`}</code>
            </pre>
          </article>
        </div>
      </section>

      <section className="section qualitySection" id="quality">
        <div className="sectionHeader">
          <p className="eyebrow">Quality</p>
          <h2>Built like a real npm package</h2>
          <p>
            The playground demonstrates the UI, but the package itself is also
            checked with tests, TypeScript and package validation tools.
          </p>
        </div>

        <div className="qualityGrid">
          <article>
            <strong>Unit tests</strong>
            <span>Core formatting, parsing and country helpers</span>
          </article>

          <article>
            <strong>Component tests</strong>
            <span>Input behavior, country select, portal and keyboard UX</span>
          </article>

          <article>
            <strong>Type checks</strong>
            <span>
              Strict TypeScript configuration and bundled declarations
            </span>
          </article>

          <article>
            <strong>Package checks</strong>
            <span>publint, are-the-types-wrong and dist verification</span>
          </article>
        </div>
      </section>

      <footer className="footer">
        <span>React Phone Mask</span>
        <span>Built with React, TypeScript, Vite and libphonenumber-js.</span>
      </footer>
    </main>
  );
}
