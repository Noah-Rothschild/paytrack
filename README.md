# PayTrack

[![CI](https://github.com/Noah-Rothschild/paytrack/actions/workflows/ci.yml/badge.svg)](https://github.com/Noah-Rothschild/paytrack/actions/workflows/ci.yml)

PayTrack keeps a household's debit orders and subscriptions in one place. It shows what they cost per month and per year, and a 12-month chart of what will actually be charged, so expensive months are visible before they arrive.

**Live demo:** [LIVE_DEMO_URL](LIVE_DEMO_URL)

> The API runs on Render's free tier and sleeps when idle, so the first load can take 30–60 seconds.

## Why I built it

My mum wanted to track the household's debit orders and subscriptions. Most are monthly, but insurance, licences and annual subscriptions aren't, and a monthly budget hides them. A month with two annual payments arrives as a surprise. PayTrack's forecast shows those months in advance.

## Features

- Add, edit, pause, resume, cancel and delete payments
- Weekly, biweekly, monthly, quarterly, biannual and annual frequencies, with an optional end date
- Monthly total, annual total and a count of active payments
- A 12-month forecast chart. Select a month to see the payments that make up its total
- Validation errors shown next to each field
- Responsive, with light and dark mode, keyboard-usable modals and a keyboard-friendly month picker

## How it works

All the business rules live in `core/`, which is plain Python with no Django imports. Django loads payments from the database and passes them to `core/`, and React displays the JSON that comes back.

```
frontend/   React + TypeScript (Vite), Recharts        → Vercel
payments/   Django app: model, serializer, views, URLs → Render
core/       Payment dates, totals, forecast (plain Python)
config/     Django settings, read from environment variables
tests/      core/ unit tests and api/ endpoint tests
```

### Payment dates (`core/recurrence.py`)

- Every date is calculated from the first payment date (the anchor) plus n steps, never from the previous date. This stops dates drifting after short months.
- When the anchor's day doesn't exist in a month, the payment falls on the last day instead. A payment anchored on 31 January falls on 31 Jan, 28 Feb (29 in a leap year), 31 Mar and 30 Apr.
- No dates are generated before the anchor or after the end date. Date windows include both ends.

### Money (`core/summary.py`)

- Amounts are stored as whole cents.
- Monthly equivalents use the frequency (weekly is amount × 52 ÷ 12, quarterly is amount ÷ 3, and so on).
- The maths uses exact fractions and rounds half up to the nearest cent only once, at the end. Three quarterly R1 payments therefore total R1 a month, not 99c.

### Forecast (`core/forecast.py`)

Each of the 12 months adds up the payments actually charged in it, so a quarterly payment appears only in its own months and isn't spread evenly across the year. The current date is passed in rather than read from the clock, which keeps the tests deterministic.

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, TypeScript, Vite, Recharts, IBM Plex Sans |
| Backend | Python 3.11, Django 5.2, Django REST Framework |
| Database | SQLite locally, PostgreSQL (Neon) in production |
| Testing | pytest, pytest-django |
| CI/CD | GitHub Actions, Vercel, Render |

## Running locally

**You need:** Python 3.11 and Node 24.

### Backend

From the project root:

```bash
python -m venv .venv
.venv\Scripts\Activate.ps1        # Windows
source .venv/bin/activate         # macOS / Linux
pip install -r requirements.txt
```

Create a `.env` file in the project root:

```
DJANGO_SECRET_KEY=any-long-random-string
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
```

Then run:

```bash
python manage.py migrate
python manage.py runserver
```

The API runs at http://localhost:8000/api/.

### Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The app runs at http://localhost:5173. Vite forwards `/api` requests to Django, so you don't need any CORS setup locally.

## Tests

```bash
pytest
```

There are 34 tests:

- **`tests/core/`** checks the date, total and forecast rules with plain values and no database. It covers the 31st of the month, leap years, end dates and year-end crossings.
- **`tests/api/`** checks the endpoints: validation, status filtering, 404s, and partial updates.

The tests were written before the code. CI runs them on every push, along with a check for missing migrations, ESLint, and a type-checked frontend build.

## API

All amounts are in cents.

| Method | Path | Returns |
|---|---|---|
| GET, POST | `/api/payments/` | All payments / the created payment |
| GET, PUT, PATCH, DELETE | `/api/payments/{id}/` | One payment |
| GET | `/api/summary/` | `monthly_total_cents`, `annual_total_cents`, `active_count` |
| GET | `/api/forecast/` | 12 months, each with `month`, `total_cents` and `charges` |
| GET | `/api/upcoming/` | Charges from today to 30 days ahead |

Invalid input returns `400` with an error message for each field. A missing payment returns `404`.

## Deployment

| Part | Host | Configuration |
|---|---|---|
| Frontend | Vercel | Root directory `frontend`, `VITE_API_URL` set to the API's URL |
| API | Render | Runs `gunicorn config.wsgi:application` and migrates on every deploy |
| Database | Neon | `DATABASE_URL` on Render |

Environment variables on Render: `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=False`, `DATABASE_URL`, `CORS_ALLOWED_ORIGINS` (the Vercel URL) and `PYTHON_VERSION`.

## Decisions and trade-offs

- **The business rules don't use Django.** They're fast to test, easy to explain and don't depend on the framework. The views convert models to plain dataclasses in one function.
- **Validation lives only on the server.** It can't be bypassed, and the form displays the API's field errors.
- **The frontend never calculates totals.** It reloads them from the API after every change, so the rounding rules exist in one place.
- **Scope was cut deliberately for v1:** user accounts, totals by category, highlighting unusually expensive months, an upcoming-payments list in the UI, and moving debit dates around weekends and public holidays. See [PRD.md](PRD.md).

## Known limitations

- There are no user accounts, so the demo's data is shared and anyone can edit it.
- Everything is in South African rand (ZAR).
- The free-tier API takes a while to respond after being idle.

## License

MIT. See [LICENSE](LICENSE).
