from datetime import date

from core.recurring_payment import RecurringPayment
from core.summary import annual_total, monthly_total

def payment(amount_cents, frequency, category="other"):
    return RecurringPayment(
        id=1,
        name="Test payment",
        amount_cents=amount_cents,
        frequency=frequency,
        anchor_date=date(2026, 1, 1),
        category=category,
    )


def test_no_payments_total_zero():
    assert monthly_total([]) == 0
    assert annual_total([]) == 0


def test_monthly_payment_counts_its_full_amount_each_month():
    assert monthly_total([payment(19900, "monthly")]) == 19900


def test_weekly_payment_counts_52_payments_spread_over_12_months():
    assert monthly_total([payment(10000, "weekly")]) == 43333


def test_annual_payment_counts_a_twelfth_each_month():
    assert monthly_total([payment(120000, "annual")]) == 10000


def test_monthly_total_rounds_once_after_adding():
    payments = [payment(100, "quarterly"), payment(100, "quarterly"), payment(100, "quarterly")]

    assert monthly_total(payments) == 100


def test_annual_total_is_not_built_from_a_rounded_monthly_total():
    assert annual_total([payment(10000, "weekly")]) == 520000


def test_half_a_cent_rounds_up():
    assert monthly_total([payment(6, "annual")]) == 1
