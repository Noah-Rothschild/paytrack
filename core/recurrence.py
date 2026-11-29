import calendar
from datetime import date, timedelta

DAYS_BETWEEN = {
    "weekly": 7,
    "biweekly": 14,
}

MONTHS_BETWEEN = {
    "monthly": 1,
    "quarterly": 3,
    "biannual": 6,
    "annual": 12,
}

def add_months(anchor: date, months: int) -> date:
    month = anchor.month - 1 + months
    year = anchor.year + month // 12
    month = month % 12 + 1
    days_in_month = calendar.monthrange(year, month)[1]
    day = min(anchor.day, days_in_month)
    return date(year, month, day)

def nth_payment_date(anchor: date, frequency: str, n: int) -> date:
    if frequency in DAYS_BETWEEN:
        return anchor + timedelta(days=DAYS_BETWEEN[frequency] * n)
    elif frequency in MONTHS_BETWEEN:
        return add_months(anchor, MONTHS_BETWEEN[frequency] * n)
    else:
        raise ValueError(f"Invalid frequency value: {frequency}")

def payment_dates(
        anchor: date,
        frequency: str,
        window_start: date,
        window_end: date,
        end_date: date | None = None,
    ) -> list[date]:
    dates = []
    n = 0
    last_date = window_end
    if end_date is not None and end_date < window_end:
        last_date = end_date
    while True:
        payment_date = nth_payment_date(anchor, frequency, n)
        if payment_date > last_date:
            break
        if payment_date >= window_start:
            dates.append(payment_date)
        n += 1
    return dates