# PayTrack: Product Requirements (v1)

| | |
|---|---|
| **Author** | Noah Rothschild |
| **Status** | In development |
| **Last updated** | 29 November 2026 |
| **Stack** | React + TypeScript (Vite), Recharts, Django + Django REST Framework, SQLite locally, PostgreSQL when deployed |

## 1. Summary

PayTrack records a household's debit orders and subscriptions in one place. It shows what they cost per month and per year, and a 12-month chart of what will actually be charged each month, so expensive months are visible before they arrive.

## 2. Problem

Most recurring payments are monthly, but some are quarterly, biannual or annual. A monthly budget hides those, so a month with two annual payments arrives as a surprise.

## 3. Goals

1. Record each recurring payment with its amount, frequency and first payment date.
2. Show accurate monthly and annual totals for active payments.
3. Show a 12-month forecast of real charges per month, and the payments behind each month.
4. Keep the date and money logic small, correct and fully tested.

## 4. Non-goals (v1)

- User accounts. All data is shared.
- Bank connections or statement import.
- Notifications and reminders.
- Currencies other than ZAR.
- Moving debit dates for weekends and public holidays.
- Highlighting unusually expensive months. The chart makes spikes visible.
- Totals by category.
- An upcoming payments list in the UI. The API endpoint exists.

## 5. Features

**Managing payments**
- Add and edit payments in a modal form. Pause, resume, cancel, reactivate and delete from the list.
- Delete asks for confirmation. Pause and cancel keep the payment and its history.

**Totals**
- Monthly total, annual total and the number of active payments.

**Forecast**
- A bar chart covering the current month and the next 11, with a rand axis and a hover tooltip.
- Clicking a bar, or choosing a month from a list, shows that month's total and its payments in date order. The list also gives keyboard and screen reader users access to every month's total.

## 6. Rules

**Validation** (enforced by the API; the form shows the API's errors next to each field)
- Name is required, up to 100 characters.
- Amount must be at least 1 cent.
- Frequency must be weekly, biweekly (every 14 days), monthly, quarterly, biannual or annual.
- The end date, if given, cannot be before the first payment date, including on partial updates.

**Payment dates**
- Every date is the first payment date plus n steps, never the previous date plus one step, so dates don't drift after short months.
- If the day doesn't exist in a month, the payment falls on that month's last day. 31 January is followed by 28 February (29 in a leap year), then 31 March.
- No dates before the first payment date or after the end date. Date windows include both ends.

**Totals**
- Monthly equivalents: weekly × 52 ÷ 12, biweekly × 26 ÷ 12, monthly × 1, quarterly ÷ 3, biannual ÷ 6, annual ÷ 12.
- The annual total is the exact monthly equivalent × 12.
- Calculations use exact fractions and round half up to the nearest cent once, at the end.

**Status**
- Only active payments count towards totals and the forecast.

**Money**
- Amounts are stored and sent as whole cents, and shown as ZAR in South African format (R 1 299,00).

## 7. Data model: Payment

| Field | Type | Notes |
|---|---|---|
| id | integer | Primary key |
| name | string (100) | Required |
| amount_cents | positive integer | At least 1 |
| frequency | choice | weekly, biweekly, monthly, quarterly, biannual, annual |
| anchor_date | date | First payment date |
| end_date | date | Optional |
| category | string (50) | Required |
| type | choice | subscription, debit_order |
| status | choice | active, paused, cancelled. Defaults to active |
| notes | text | Optional, not shown in the UI |
| created_at / updated_at | datetime | Set automatically |

## 8. API

| Method | Path | Returns |
|---|---|---|
| GET, POST | `/api/payments/` | All payments / the created payment |
| GET, PUT, PATCH, DELETE | `/api/payments/{id}/` | One payment |
| GET | `/api/summary/` | `monthly_total_cents`, `annual_total_cents`, `active_count` |
| GET | `/api/forecast/` | `months`: 12 entries of `month` (YYYY-MM), `total_cents` and `charges` |
| GET | `/api/upcoming/` | Charges from today to 30 days ahead (not used by the UI) |

Each charge is `{ payment_id, name, date, amount_cents }`. Invalid input returns 400 with messages per field. A missing payment returns 404.

## 9. Architecture

```
core/          Plain Python, no Django imports
  recurrence.py         Payment dates in a window
  summary.py            Monthly and annual totals
  forecast.py           Charges per month
  recurring_payment.py  The plain payment type core/ works with
payments/      Django app: model, serializer, views, URLs
config/        Django settings
tests/core/    Unit tests, no database
tests/api/     Endpoint tests
frontend/      React app
.github/workflows/ci.yml
```

- Views load active payments, convert each to a `RecurringPayment` in one function, and pass them to `core/`.
- `core/` receives today's date as an argument and never reads the clock, so its tests use fixed dates.
- The frontend never calculates totals. It reloads them from the API after every change.

## 10. Quality

- **Tests:** 25 to 35 focused tests across date rules, totals, the forecast and the API.
- **CI:** every push runs pytest, a missing-migration check, ESLint and a type-checked frontend build.
- **Code style:** no comments. Names and test names carry the meaning, and reasoning lives in commit messages and the README.
- **Accessibility:** labelled fields, keyboard-usable modals and month selection, and status shown as text, not colour alone.
- **Responsive:** usable on a phone and on a desktop, in light and dark mode.

## 11. Acceptance criteria

- [x] Add, edit, pause, cancel and delete a payment from the UI.
- [x] Invalid input shows a clear error next to the field and isn't saved.
- [x] A payment on the 31st falls on the last day of shorter months, including 29 February.
- [x] An annual payment on 29 February falls on 28 February in other years.
- [x] No dates before the first payment date or after the end date.
- [x] Paused and cancelled payments are excluded from totals and the forecast.
- [x] Totals follow the formulas and rounding in section 6.
- [x] The forecast has 12 months, starts in the current month and crosses year ends.
- [x] Quarterly and annual payments appear only in the months they are charged.
- [x] Selecting a month lists its payments.
- [ ] A live demo with fake data, linked from the README.

## 13. Future scope

1. User accounts with per-user data.
2. Highlight unusually expensive months.
3. Totals by category.
4. An upcoming payments list in the UI.
5. CSV export.
6. Reminders before a payment is due.
7. Moving debit dates for weekends and public holidays.
8. Price-change history.
