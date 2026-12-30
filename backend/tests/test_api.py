from fastapi.testclient import TestClient
from app.main import app
from app.rag_store import store

client = TestClient(app)


def test_generate_questions_without_resume():
    """Should return an error message if no resume has been uploaded yet."""
    store["chunks"] = []
    response = client.post("/generate-questions")
    assert response.status_code == 200
    assert "error" in response.json()


def test_prep_chat_without_resume():
    """Should ask the user to upload a resume first when the index is empty."""
    store["chunks"] = []
    response = client.post("/prep-chat", json={"question": "What is Python?"})
    assert response.status_code == 200
    data = response.json()
    assert "upload a resume" in data["answer"].lower()
    assert data["sources"] == []


def test_openapi_docs_available():
    """Swagger / OpenAPI schema should load and list core endpoints."""
    response = client.get("/openapi.json")
    assert response.status_code == 200
    paths = response.json().get("paths", {})
    assert "/upload" in paths
    assert "/prep-chat" in paths
    assert "/generate-questions" in paths
    assert "/grade-answer" in paths
    assert "/summary" in paths
