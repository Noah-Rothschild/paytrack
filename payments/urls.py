from rest_framework.routers import DefaultRouter
from django.urls import path

from payments.views import PaymentViewSet, summary


router = DefaultRouter()
router.register("payments", PaymentViewSet)

urlpatterns = router.urls + [
    path("summary/", summary),
]