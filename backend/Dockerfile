FROM python:3.13-slim


WORKDIR /app

# Install system dependencies needed by PyMuPDF / PyTorch / FAISS
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies first (for faster Docker layer caching)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy your backend application code
COPY app/ ./app/

# Keep OpenMP single-threaded for stable FAISS execution on CPU
ENV OMP_NUM_THREADS=1

# Hugging Face Spaces uses port 7860 by default; Render/Railway override via $PORT
ENV PORT=7860
EXPOSE 7860

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT}"]

