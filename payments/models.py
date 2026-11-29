from django.db import models
from django.core.validators import MinValueValidator

class Payment(models.Model):
    class Frequency(models.TextChoices):
        WEEKLY = "weekly"
        BIWEEKLY = "biweekly"
        MONTHLY = "monthly"
        QUARTERLY = "quarterly"
        BIANNUAL = "biannual"
        ANNUAL = "annual"

    class Type(models.TextChoices):
        SUBSCRIPTION = "subscription"
        DEBIT_ORDER = "debit_order"

    class Status(models.TextChoices):
        ACTIVE = "active"
        PAUSED = "paused"
        CANCELLED = "cancelled"

    name = models.CharField(max_length=100)
    amount_cents = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    frequency = models.CharField(max_length=20, choices=Frequency.choices)
    anchor_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    category = models.CharField(max_length=50)
    type = models.CharField(max_length=20, choices=Type.choices)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)