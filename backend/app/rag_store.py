import os
from dotenv import load_dotenv

load_dotenv()  # Loads GEMINI_API_KEY from backend/.env locally

# Prevent OpenMP/MKL deadlocks on CPU
os.environ["OMP_NUM_THREADS"] = "1"

import pymupdf  # Replaces deprecated fitz import
import faiss
import numpy as np
from google import genai
from google.genai import types

# Uses GEMINI_API_KEY from your Render environment variables (or local .env)
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

# Temporary in-memory storage (wiped & replaced on every new upload)
store = {
    "index": None,
    "chunks": [],
    "level": "Fresher",
    "jd_text": ""
}

def _embed_texts(texts: list[str]) -> np.ndarray:
    """Embed text using Gemini API (tiny RAM footprint, no PyTorch)."""
    if not texts:
        return np.empty((0, 768), dtype="float32")

    vectors = []
    # Batch in groups of 100 to stay safely within API batch limits
    batch_size = 100
    for i in range(0, len(texts), batch_size):
        batch = texts[i : i + batch_size]
        response = client.models.embed_content(
            model="gemini-embedding-001",
            contents=batch,
            config=types.EmbedContentConfig(output_dimensionality=768),
        )
        vectors.extend([e.values for e in response.embeddings])

    arr = np.array(vectors, dtype="float32")
    faiss.normalize_L2(arr)
    return arr

def extract_pdf_text(file_bytes: bytes) -> str:
    doc = pymupdf.open(stream=file_bytes, filetype="pdf")
    full_text = []
    for page_num, page in enumerate(doc, start=1):
        text = page.get_text("text").strip()
        if text:
            full_text.append(f"[Page {page_num}]\n{text}")
    return "\n\n".join(full_text)

def semantic_chunk(text: str, threshold: float = 0.45) -> list[str]:
    sentences = [s.strip() for s in text.replace("\n", ". ").split(". ") if len(s.strip()) > 15]
    if not sentences:
        return []

    print(f"Encoding {len(sentences)} sentences...", flush=True)
    embeddings = _embed_texts(sentences)
    chunks = []
    current_chunk = [sentences[0]]

    for i in range(1, len(sentences)):
        sim = float(np.dot(embeddings[i - 1], embeddings[i]))
        if sim < threshold:
            chunks.append(". ".join(current_chunk))
            current_chunk = [sentences[i]]
        else:
            current_chunk.append(sentences[i])

    if current_chunk:
        chunks.append(". ".join(current_chunk))
    return chunks

def build_index(resume_text: str, jd_text: str, level: str):
    # Clear old data first (stateless behavior)
    store["chunks"] = []
    store["index"] = None
    store["level"] = level
    store["jd_text"] = jd_text

    resume_chunks = [f"[RESUME] {c}" for c in semantic_chunk(resume_text)]
    jd_chunks = [f"[JOB DESCRIPTION] {c}" for c in semantic_chunk(jd_text)] if jd_text.strip() else []
    all_chunks = resume_chunks + jd_chunks

    if not all_chunks:
        return 0

    print(f"Encoding {len(all_chunks)} chunks for FAISS...", flush=True)
    vectors = _embed_texts(all_chunks)
    index = faiss.IndexFlatIP(vectors.shape[1])
    index.add(vectors)

    store["index"] = index
    store["chunks"] = all_chunks
    return len(all_chunks)

def retrieve(query: str, top_k: int = 4) -> list[str]:
    if store["index"] is None or not store["chunks"]:
        return []
    q_vec = _embed_texts([query])
    _, indices = store["index"].search(q_vec, min(top_k, len(store["chunks"])))
    return [store["chunks"][i] for i in indices[0] if i != -1]
