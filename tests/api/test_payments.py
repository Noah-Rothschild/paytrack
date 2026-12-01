import pytest
from datetime import date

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

def test_forecast_has_twelve_months_starting_this_month(api_client):
    response = api_client.get("/api/forecast/")

    assert response.status_code == 200
    months = response.json()["months"]
    assert len(months) == 12
    assert months[0]["month"] == date.today().strftime("%Y-%m")


def test_forecast_excludes_paused_payments(api_client):
    api_client.post(
        "/api/payments/",
        {**NETFLIX, "anchor_date": date.today().isoformat(), "status": "paused"},
        format="json",
    )

    months = api_client.get("/api/forecast/").json()["months"]

    assert all(month["total_cents"] == 0 for month in months)


def test_upcoming_lists_payment_due_today(api_client):
    today = date.today().isoformat()
    created = api_client.post(
        "/api/payments/", {**NETFLIX, "frequency": "annual", "anchor_date": today}, format="json"
    ).json()

    response = api_client.get("/api/upcoming/")

    assert response.status_code == 200
    assert response.json() == [
        {"payment_id": created["id"], "name": "Netflix", "date": today, "amount_cents": 19900}
    ]

def test_paused_payment_stops_counting_in_summary(api_client):
    created = api_client.post("/api/payments/", NETFLIX, format="json").json()

    response = api_client.patch(f"/api/payments/{created['id']}/", {"status": "paused"}, format="json")

    assert response.status_code == 200
    assert api_client.get("/api/summary/").json()["active_count"] == 0


def test_deleted_payment_returns_404(api_client):
    created = api_client.post("/api/payments/", NETFLIX, format="json").json()

    response = api_client.delete(f"/api/payments/{created['id']}/")

    assert response.status_code == 204
    assert api_client.get(f"/api/payments/{created['id']}/").status_code == 404


def test_unknown_status_is_rejected(api_client):
    created = api_client.post("/api/payments/", NETFLIX, format="json").json()

    response = api_client.patch(f"/api/payments/{created['id']}/", {"status": "deleted"}, format="json")

    assert response.status_code == 400