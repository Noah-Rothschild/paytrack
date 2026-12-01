from rest_framework.routers import DefaultRouter
from django.urls import path

from payments.views import PaymentViewSet, summary, forecast_view, upcoming_view


router = DefaultRouter()
router.register("payments", PaymentViewSet)

urlpatterns = router.urls + [
    path("summary/", summary),
    path("forecast/", forecast_view),
    path("upcoming/", upcoming_view),
]