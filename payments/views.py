from django.shortcuts import render
from rest_framework import viewsets
from payments.models import Payment
from payments.serializers import PaymentSerializer

class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.order_by("id")
    serializer_class = PaymentSerializer
