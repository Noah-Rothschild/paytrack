from dataclasses import dataclass
from datetime import date


@dataclass(frozen=True)
class RecurringPayment:
    id: int
    name: str
    amount_cents: int
    frequency: str
    anchor_date: date
    category: str
    end_date: date | None = None