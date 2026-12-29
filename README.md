# Playwright QA Framework

[![Playwright Tests](https://github.com/joadguer/playwright-qa-framework/actions/workflows/playwright.yml/badge.svg)](https://github.com/joadguer/playwright-qa-framework/actions/workflows/playwright.yml)

End-to-end **UI and API test automation framework** built with **Playwright + JavaScript**. It runs against two public practice applications:

- **[Sauce Demo](https://www.saucedemo.com)**: an e-commerce web app (login, inventory, cart, checkout)
- **[Restful Booker](https://restful-booker.herokuapp.com)**: a REST API with token authentication and full CRUD

📊 **Latest test report:** https://joadguer.github.io/playwright-qa-framework/

---

## Highlights

| What | How |
|---|---|
| **61 tests** across UI and API | 13 UI scenarios × 4 browser projects + 9 API tests |
| **Cross-browser and mobile** | Chromium, Firefox, WebKit and a Pixel 7 mobile viewport |
| **Page Object Model** | One class per page; specs read like user journeys |
| **Custom fixtures** | Page objects injected into tests; a `loggedIn` fixture skips the login form via session cookie |
| **API contract testing** | JSON Schema validation with Ajv and readable failure messages |
| **Self-cleaning test data** | Every API test creates its own booking and deletes it afterwards |
| **Data-driven tests** | Invalid logins and checkout form validations generated from data tables |
| **Fast CI** | GitHub Actions runs UI tests in 4 parallel shards, merges the reports and publishes them to GitHub Pages |
| **Debuggable failures** | Trace on retry, screenshot and video on failure |
| **Tagged suites** | `@smoke` for quick checks, `@regression` for the full run |

## Test coverage

**UI (Sauce Demo)**
- Login: valid login, locked-out user, wrong password, empty fields, direct access without a session
- Inventory: sorting by name and price (both directions), cart badge on add/remove
- Checkout: full purchase with **subtotal and total verified against the item prices**, required-field validations

**API (Restful Booker)**
- Auth: token issued for valid credentials; invalid credentials return no token
- Booking: create (with schema check), get by id, filter by guest name, full update (PUT), partial update (PATCH), update rejected without a token (403) and the booking left unchanged, delete followed by a 404 lookup

The API tests also document two real quirks of Restful Booker: it answers **200** instead of 401 for bad credentials, and **201** for a successful delete. The tests assert the actual behaviour and explain it in comments instead of hiding it.

## Project structure

```
├── .github/workflows/playwright.yml   # CI: API job + 4 UI shards → merged report → GitHub Pages
├── data/                              # Test data (users, customers, products, invalid inputs)
├── fixtures/
│   ├── ui-fixtures.js                 # Page objects + loggedIn fixture
│   └── api-fixtures.js                # Worker-scoped auth token + self-cleaning booking fixture
├── pages/                             # Page Object Model
├── schemas/booking.schema.json        # API contract
├── tests/
│   ├── api/                           # auth.spec.js, booking.spec.js
│   └── ui/                            # login.spec.js, inventory.spec.js, checkout.spec.js
├── utils/                             # Booking data factory, schema validator
└── playwright.config.js               # Projects, retries, reporters, artifacts
```

## Getting started

Requirements: **Node.js 20+**

```bash
git clone https://github.com/joadguer/playwright-qa-framework.git
cd playwright-qa-framework
npm ci
npx playwright install --with-deps
```

| Command | Runs |
|---|---|
| `npm test` | Everything (API + UI on all browsers) |
| `npm run test:api` | API tests only |
| `npm run test:ui` | UI tests on all browsers |
| `npm run test:smoke` | Only `@smoke` tests |
| `npm run test:regression` | Only `@regression` tests |
| `npm run test:headed` | UI tests in a visible Chromium window |
| `npm run report` | Opens the last HTML report |

Base URLs and demo credentials can be overridden by copying `.env.example` to `.env`.

## CI pipeline

On every push and pull request to `main`, every night at 06:00 UTC, and on demand:

1. **API tests** run in their own job.
2. **UI tests** are split into **4 shards** that run in parallel across all browser projects.
3. Each job uploads a blob report; a final job **merges them into one HTML report**.
4. On `main`, the merged report is **published to GitHub Pages**.

Retries (2) are enabled only in CI, and traces are recorded on the first retry, so flaky behaviour is visible in the report instead of silently passing.

## Design decisions

- **Login once, not in every test.** The login form is tested in `login.spec.js`; every other UI test starts authenticated through a session cookie. This removes a repeated UI step from most tests and keeps them focused on what they verify.
- **Stable selectors.** Inputs and buttons are located by `data-test` attributes, and display elements by long-standing CSS classes. No XPath and no text-based selectors for actions.
- **Independent tests.** No test depends on another test's data or order, which is what makes full parallelism and sharding safe.
- **Assertions on business rules, not just visibility.** For example, the checkout test recalculates the subtotal from the item prices and checks that total = subtotal + tax.

## About me

I'm **Josué Guerrero**, an SDET / QA Automation Engineer with 3 years of experience at Globant, testing a global entertainment and streaming platform. There I built a test automation framework from scratch (Selenium, TestNG, Karate) and cut regression runtime from several hours to about 25 minutes.

- Google Cloud Certified – Associate Cloud Engineer
- English C2 (EF SET 76/100)

[LinkedIn](https://linkedin.com/in/josue-guerrero-murillo-ab1436252) · [GitHub](https://github.com/joadguer)
