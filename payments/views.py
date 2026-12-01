from django.shortcuts import render
from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response
from payments.models import Payment
from payments.serializers import PaymentSerializer

from core.recurring_payment import RecurringPayment
from core.summary import annual_total, monthly_total

class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.order_by("id")
    serializer_class = PaymentSerializer
    
def to_recurring_payment(payment: Payment) -> RecurringPayment:
    return RecurringPayment(
        id=payment.id,
        name=payment.name,
        amount_cents=payment.amount_cents,
        frequency=payment.frequency,
        anchor_date=payment.anchor_date,
        category=payment.category,
        end_date=payment.end_date,
    )


def active_payments() -> list[RecurringPayment]:
    rows = Payment.objects.filter(status=Payment.Status.ACTIVE)
    return [to_recurring_payment(row) for row in rows]


@api_view(["GET"])
def summary(request):
    payments = active_payments()
    return Response({
        "monthly_total_cents": monthly_total(payments),
        "annual_total_cents": annual_total(payments),
        "active_count": len(payments),
    })