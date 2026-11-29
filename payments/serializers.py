from rest_framework import serializers

from payments.models import Payment

class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = [
            "id", "name", "amount_cents", "frequency", "anchor_date", "end_date",
            "category", "type", "status", "notes", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate(self, attrs):
        anchor_date = attrs.get("anchor_date", getattr(self.instance, "anchor_date", None))
        end_date = attrs.get("end_date", getattr(self.instance, "end_date", None))
        if end_date and anchor_date and end_date < anchor_date:
            raise serializers.ValidationError(
                {"end_date": "End date cannot be before the first payment date."}
            )
        return attrs