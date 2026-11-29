from datetime import date

from core.recurrence import payment_dates

def test_monthly_payment_falls_on_anchor_day_each_month():
    dates = payment_dates(date(2026, 1, 15), "monthly", date(2026, 1, 1), date(2026, 3, 31))

    assert dates == [date(2026, 1, 15), date(2026, 2, 15), date(2026, 3, 15)]


def test_payment_on_31st_falls_on_last_day_of_shorter_months():
    dates = payment_dates(date(2026, 1, 31), "monthly", date(2026, 1, 1), date(2026, 4, 30))

    assert dates == [date(2026, 1, 31), date(2026, 2, 28), date(2026, 3, 31), date(2026, 4, 30)]


def test_payment_on_31st_falls_on_29_february_in_leap_year():
    dates = payment_dates(date(2028, 1, 31), "monthly", date(2028, 2, 1), date(2028, 2, 29))

    assert dates == [date(2028, 2, 29)]


def test_annual_payment_on_29_february_falls_on_28_february_in_other_years():
    dates = payment_dates(date(2028, 2, 29), "annual", date(2029, 1, 1), date(2029, 12, 31))

    assert dates == [date(2029, 2, 28)]


def test_quarterly_payment_only_appears_in_charged_months():
    dates = payment_dates(date(2026, 1, 10), "quarterly", date(2026, 1, 1), date(2026, 12, 31))

    assert dates == [date(2026, 1, 10), date(2026, 4, 10), date(2026, 7, 10), date(2026, 10, 10)]


def test_weekly_payment_repeats_every_seven_days():
    dates = payment_dates(date(2026, 1, 1), "weekly", date(2026, 1, 1), date(2026, 1, 22))

    assert dates == [date(2026, 1, 1), date(2026, 1, 8), date(2026, 1, 15), date(2026, 1, 22)]


def test_no_dates_before_anchor_date():
    dates = payment_dates(date(2026, 3, 15), "monthly", date(2026, 1, 1), date(2026, 4, 30))

    assert dates == [date(2026, 3, 15), date(2026, 4, 15)]


def test_no_dates_after_end_date():
    dates = payment_dates(
        date(2026, 1, 15), "monthly", date(2026, 1, 1), date(2026, 12, 31), end_date=date(2026, 3, 15)
    )

    assert dates == [date(2026, 1, 15), date(2026, 2, 15), date(2026, 3, 15)]


def test_anchor_in_the_past_still_lands_on_correct_dates():
    dates = payment_dates(date(2024, 1, 31), "monthly", date(2026, 2, 1), date(2026, 3, 31))

    assert dates == [date(2026, 2, 28), date(2026, 3, 31)]