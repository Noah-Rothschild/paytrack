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

def test_zero_amount_is_rejected(api_client):
    response = api_client.post("/api/payments/", {**NETFLIX, "amount_cents": 0}, format="json")

    assert response.status_code == 400
    assert "amount_cents" in response.json()


def test_negative_amount_is_rejected(api_client):
    response = api_client.post("/api/payments/", {**NETFLIX, "amount_cents": -100}, format="json")

    assert response.status_code == 400
    assert "amount_cents" in response.json()


def test_end_date_before_anchor_date_is_rejected(api_client):
    response = api_client.post("/api/payments/", {**NETFLIX, "end_date": "2026-01-14"}, format="json")

    assert response.status_code == 400
    assert "end_date" in response.json()


def test_end_date_on_anchor_date_is_allowed(api_client):
    response = api_client.post("/api/payments/", {**NETFLIX, "end_date": "2026-01-15"}, format="json")

    assert response.status_code == 201


def test_patching_end_date_before_existing_anchor_date_is_rejected(api_client):
    created = api_client.post("/api/payments/", NETFLIX, format="json").json()

    response = api_client.patch(f"/api/payments/{created['id']}/", {"end_date": "2026-01-01"}, format="json")

    assert response.status_code == 400
    assert "end_date" in response.json()

def test_summary_with_no_payments_is_zero(api_client):
    response = api_client.get("/api/summary/")

    assert response.status_code == 200
    assert response.json() == {"monthly_total_cents": 0, "annual_total_cents": 0, "active_count": 0}


def test_summary_counts_only_active_payments(api_client):
    api_client.post("/api/payments/", NETFLIX, format="json")
    api_client.post(
        "/api/payments/", {**NETFLIX, "name": "Gym", "amount_cents": 50000, "status": "paused"}, format="json"
    )

    response = api_client.get("/api/summary/")

    assert response.json() == {"monthly_total_cents": 19900, "annual_total_cents": 238800, "active_count": 1}