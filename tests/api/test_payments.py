import pytest

pytestmark = pytest.mark.django_db

NETFLIX = {
    "name": "Netflix",
    "amount_cents": 19900,
    "frequency": "monthly",
    "anchor_date": "2026-01-15",
    "category": "streaming",
    "type": "subscription",
}

def test_payment_appears_in_list(api_client):
    created = api_client.post("/api/payments/", NETFLIX, format="json")
    listed = api_client.get("/api/payments/")

    assert created.status_code == 201
    assert listed.status_code == 200
    assert [payment["name"] for payment in listed.json()] == ["Netflix"]

def test_payment_defaults_to_active(api_client):
    response = api_client.post("/api/payments/", NETFLIX, format="json")

    assert response.status_code == 201
    assert response.json()["status"] == "active"