import math
from fractions import Fraction

MONTHLY_SHARE = {
    "weekly": Fraction(52, 12),
    "biweekly": Fraction(26, 12),
    "monthly": Fraction(1),
    "quarterly": Fraction(1, 3),
    "biannual": Fraction(1, 6),
    "annual": Fraction(1, 12),
}

def monthly_equivalent(payment) -> Fraction:
    return payment.amount_cents * MONTHLY_SHARE[payment.frequency]

def round_to_nearest_cent(amount: Fraction) -> int:
    return math.floor(amount + Fraction(1, 2))

def monthly_total(payments) -> int:
    total = sum(monthly_equivalent(payment) for payment in payments)
    return round_to_nearest_cent(total)

def annual_total(payments) -> int:
    total = sum(monthly_equivalent(payment) * 12 for payment in payments)
    return round_to_nearest_cent(total)