from datetime import date

from core.forecast import forecast
from core.recurring_payment import RecurringPayment

NOVEMBER_2026 = date(2026, 11, 1)

def payment(name, amount, frequency, anchor_date):
    return RecurringPayment(
        id=1,
        name=name,
        amount_cents=amount,
        frequency=frequency,
        anchor_date=anchor_date,
        category="test",
    )

def test_forecast_has_twelve_months_from_start_month_across_year_end():
    months = [month.month for month in forecast([], NOVEMBER_2026).months]

    assert len(months) == 12
    assert months[0] == date(2026, 11, 1)
    assert months[2] == date(2027, 1, 1)
    assert months[-1] == date(2027, 10, 1)



def test_annual_payment_only_counts_in_the_month_it_is_charged():
    result = forecast([payment("Car insurance", 250000, "annual", date(2026, 3, 1))], NOVEMBER_2026)
    totals = {month.month: month.total_cents for month in result.months}

    assert totals[date(2027, 3, 1)] == 250000
    assert sum(totals.values()) == 250000

def test_month_lists_its_charges_in_date_order():
    payments = [
        payment("Netflix", 19900, "monthly", date(2026, 1, 15)),
        payment("Rent", 900000, "monthly", date(2026, 1, 1)),
    ]

    december = forecast(payments, NOVEMBER_2026).months[1]

    assert [(charge.name, charge.charge_date) for charge in december.charges] == [
        ("Rent", date(2026, 12, 1)),
        ("Netflix", date(2026, 12, 15)),
    ]