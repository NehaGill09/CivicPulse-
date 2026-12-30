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
