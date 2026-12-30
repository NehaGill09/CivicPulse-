from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

def test_create_and_read_issue():
    payload = {
        "title": "Broken streetlight",
        "description": "The light near the public library is not working.",
        "category": "Lighting",
        "location": "Public library entrance",
        "priority": "Medium",
    }
    created = client.post("/issues", json=payload)
    assert created.status_code == 201
    issue_id = created.json()["id"]
    fetched = client.get(f"/issues/{issue_id}")
    assert fetched.status_code == 200
    assert fetched.json()["title"] == payload["title"]

def test_issue_validation():
    response = client.post("/issues", json={"title": "x"})
    assert response.status_code == 422


def test_update_status_and_stats():
    payload = {
        "title": "Blocked storm drain",
        "description": "Water is collecting around the public drain after rain.",
        "category": "Drainage",
        "location": "Public park entrance",
        "priority": "High",
    }
    created = client.post("/issues", json=payload)
    assert created.status_code == 201
    issue_id = created.json()["id"]

    updated = client.patch(f"/issues/{issue_id}/status", json={"status": "In Progress"})
    assert updated.status_code == 200
    assert updated.json()["status"] == "In Progress"

    filtered = client.get("/issues", params={"status": "In Progress"})
    assert filtered.status_code == 200
    assert any(issue["id"] == issue_id for issue in filtered.json())

    stats = client.get("/stats")
    assert stats.status_code == 200
    assert stats.json()["total"] >= 1
    assert stats.json()["by_status"]["In Progress"] >= 1
