from dataclasses import dataclass
from datetime import date, timedelta

from core.recurrence import add_months, payment_dates
from core.recurring_payment import RecurringPayment

@dataclass(frozen=True)
class Charge:
    payment_id: int
    name: str
    charge_date: date
    amount_cents: int

@dataclass(frozen=True)
class ForecastMonth:
    month: date
    total_cents: int
    charges: list[Charge]

@dataclass(frozen=True)
class Forecast:
    months: list[ForecastMonth]

def last_day_of_month(first_day: date) -> date:
    next_month = add_months(first_day, 1)
    return next_month - timedelta(days=1)

def charges_between(payments: list[RecurringPayment], start: date, end: date) -> list[Charge]:
    charges = []
    for payment in payments:
        for payment_date in payment_dates(payment.anchor_date, payment.frequency, start, end, payment.end_date):
            charges.append(Charge(payment_id=payment.id, name=payment.name, charge_date=payment_date, amount_cents=payment.amount_cents,))
    return sorted(charges, key=lambda charge: charge.charge_date)

def forecast(payments: list[RecurringPayment], start_month: date, month_count: int = 12) -> Forecast:
    months = []
    for month_offset in range(month_count):
        month_start = add_months(start_month, month_offset)
        month_end = last_day_of_month(month_start)
        month_charges = charges_between(payments, month_start, month_end)
        total_cents = sum(charge.amount_cents for charge in month_charges)
        months.append(ForecastMonth(month_start, total_cents, month_charges))
    return Forecast(months)