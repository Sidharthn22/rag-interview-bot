import os

# Prevent OpenMP/MKL/tokenizer deadlocks on Windows + CPU
os.environ["TOKENIZERS_PARALLELISM"] = "false"
os.environ["OMP_NUM_THREADS"] = "1"

import fitz  # PyMuPDF
import faiss
import numpy as np
from sentence_transformers import SentenceTransformer

# Loads once when the server starts (free, runs locally on your laptop)
embedder = SentenceTransformer("all-MiniLM-L6-v2")

# Temporary in-memory storage (wiped & replaced on every new upload)
store = {
    "index": None,
    "chunks": [],
    "level": "Fresher",
    "jd_text": ""
}

def extract_pdf_text(file_bytes: bytes) -> str:
    doc = fitz.open(stream=file_bytes, filetype="pdf")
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
    embeddings = embedder.encode(
        sentences,
        normalize_embeddings=True,
        batch_size=32,
        show_progress_bar=False,
    )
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
    vectors = embedder.encode(
        all_chunks,
        normalize_embeddings=True,
        batch_size=32,
        show_progress_bar=False,
    ).astype("float32")
    index = faiss.IndexFlatIP(vectors.shape[1])
    index.add(vectors)

    store["index"] = index
    store["chunks"] = all_chunks
    return len(all_chunks)

def retrieve(query: str, top_k: int = 4) -> list[str]:
    if store["index"] is None or not store["chunks"]:
        return []
    q_vec = embedder.encode(
        [query],
        normalize_embeddings=True,
        show_progress_bar=False,
    ).astype("float32")
    _, indices = store["index"].search(q_vec, min(top_k, len(store["chunks"])))
    return [store["chunks"][i] for i in indices[0]]
