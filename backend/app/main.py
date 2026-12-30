import os
import json
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from google.genai import types
from app.rag_store import extract_pdf_text, build_index, retrieve, store

# Load GEMINI_API_KEY from .env
load_dotenv()
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
MODEL_NAME = "gemini-3.5-flash-lite"


app = FastAPI(title="AI Interview Prep & RAG Bot")

# Allow your React frontend to talk to this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Your 10 fixed HR questions (unchanged across all experience levels)
HR_QUESTIONS = [
    "Tell me about yourself and walk me through your resume.",
    "Why are you interested in this role and our company?",
    "What is your greatest strength and how does it help in this role?",
    "Tell me about a weakness you have and what you are doing to improve it.",
    "Describe a challenging project or problem you faced and how you solved it.",
    "How do you handle tight deadlines or pressure?",
    "Tell me about a time you worked in a team and faced a disagreement.",
    "Where do you see yourself in the next 3 to 5 years?",
    "Why should we hire you over other candidates?",
    "Do you have any questions for us?"
]

# Domain-agnostic difficulty scaling for the 20 AI-generated technical questions
DIFFICULTY_GUIDE = {
    "fresher": """
LEVEL: FRESHER (0-1 years).
First identify the candidate's exact field/domain from the resume (e.g., Software, Biotech, Civil, Mechanical, Electrical, Finance, etc.).
Generate 20 domain-specific questions using this breakdown:
1. 6 questions on CORE BASICS & FUNDAMENTALS (definitions, basic formulas, syntax, lab protocols, standard tools, or foundational principles of their field).
2. 6 questions on SIMPLE DIFFERENCES & COMPARISONS (e.g., comparing two common methods, materials, concepts, tools, or processes relevant to their resume).
3. 8 questions on THEIR PROJECTS, LABS, INTERNSHIPS, OR COURSEWORK (asking what they did, which tools/methods/materials they used, and what results they got).
AVOID: Complex large-scale system/plant/structural design, enterprise architecture, or senior management/leadership scenarios.
""",
    "mid-level": """
LEVEL: MID-LEVEL (2-4 years).
First identify the candidate's exact field/domain from the resume.
Generate 20 domain-specific questions using this breakdown:
1. 6 questions on PRACTICAL EXECUTION & TROUBLESHOOTING (applying domain methods in real work, diagnosing common failures, quality checks, testing, or debugging).
2. 6 questions on OPTIMIZATION, STANDARDS & EFFICIENCY (improving performance, cost/material/time efficiency, safety/compliance standards, or process reliability).
3. 8 questions on REAL-WORLD PROJECT DECISIONS & TRADE-OFFS (why they selected a specific tool, material, assay, framework, or approach over alternatives, and what challenges they solved).
AVOID: Pure textbook definitions or entry-level beginner questions.
""",
    "senior": """
LEVEL: SENIOR (5+ years).
First identify the candidate's exact field/domain from the resume.
Generate 20 domain-specific questions using this breakdown:
1. 7 questions on END-TO-END DESIGN, SCALABILITY & STRATEGY (large-scale planning, scaling processes/systems, major technical/engineering workflows, or regulatory strategy).
2. 6 questions on RISK, SAFETY, RELIABILITY & BOTTLENECKS (handling critical failures, compliance/risk mitigation, root-cause analysis at scale, and lifecycle optimization).
3. 7 questions on ARCHITECTURE/DESIGN TRADE-OFFS & LEADERSHIP (cross-team decisions, cost vs quality trade-offs, mentoring juniors, and driving domain standards).
AVOID: Basic definitions, entry-level procedures, or simple textbook recall.
""",
}

# Request shapes for JSON endpoints
class ChatRequest(BaseModel):
    question: str

class GradeRequest(BaseModel):
    question: str
    user_answer: str
    q_type: str = "technical"  # "technical" or "hr"

class SummaryRequest(BaseModel):
    tech_score: int
    hr_score: int

@app.post("/upload")
def upload_resume(
    resume: UploadFile = File(...),
    jd_text: str = Form(""),
    level: str = Form("Fresher")
):
    print("1. Received upload:", resume.filename, flush=True)
    pdf_bytes = resume.file.read()
    print("2. Read bytes:", len(pdf_bytes), flush=True)

    resume_text = extract_pdf_text(pdf_bytes)
    print("3. Extracted text length:", len(resume_text), flush=True)

    chunk_count = build_index(resume_text, jd_text, level)
    print("4. Built index with chunks:", chunk_count, flush=True)

    return {
        "status": "ready",
        "chunks_created": chunk_count,
        "level": level
    }

@app.post("/prep-chat")
async def prep_chat(req: ChatRequest):
    matches = retrieve(req.question, top_k=4)
    if not matches:
        return {"answer": "Please upload a resume and job description first.", "sources": []}

    context = "\n\n".join(matches)
    prompt = f"""You are a strict AI Interview & Career Preparation Coach for a {store['level']} candidate.

You may ONLY answer questions related to:
1. The candidate's resume, projects, labs, internships, education, or certifications.
2. Domain-specific technical doubts, core concepts, theories, tools, formulas, lab/field procedures, or industry standards relevant to the candidate's field (even if not explicitly listed in the resume).
3. Job descriptions, interview preparation, HR/behavioral advice, or what extra skills/certifications to learn to stand out as a top candidate.

STRICT REFUSAL RULE:
If the user's question is unrelated to any of the topics above (for example: groceries, prices, movies, weather, sports, cooking, general trivia, or random chat):
- Do NOT answer the question.
- Do NOT explain or give general facts about the off-topic subject.
- Respond ONLY with:
  OUT_OF_SCOPE: I can only help with your resume, technical doubts, interview prep, and skills to learn for your career. Please ask a relevant question!

Context:
{context}

Question: {req.question}
"""
    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt
    )
    answer = response.text.strip()

    if answer.startswith("OUT_OF_SCOPE:"):
        clean_answer = answer.replace("OUT_OF_SCOPE:", "").strip()
        return {"answer": clean_answer, "sources": []}

    return {"answer": answer, "sources": matches}

@app.post("/generate-questions")
async def generate_questions():
    if not store["chunks"]:
        return {"error": "No resume uploaded yet."}

    raw_level = (store.get("level") or "Fresher").strip().lower()
    if "senior" in raw_level:
        level_key = "senior"
    elif "mid" in raw_level:
        level_key = "mid-level"
    else:
        level_key = "fresher"

    level_guide = DIFFICULTY_GUIDE[level_key]
    print(f"Generating 20 technical questions for level: {store.get('level')} -> {level_key}", flush=True)

    # Grab up to first 12 chunks as profile overview
    context = "\n".join(store["chunks"][:12])
    prompt = f"""You are an expert interviewer hiring a {level_key.upper()} candidate.
Based on the candidate's resume and job description below, generate exactly 20 domain-specific technical interview questions.

STRICT DIFFICULTY & FORMAT BREAKDOWN:
{level_guide}

Rules:
- Name the candidate's actual projects, internships, labs, tools, methods, or domain skills from the context wherever relevant.
- Every single one of the 20 questions MUST match the {level_key.upper()} level above.
- Return ONLY a valid JSON array of 20 strings, with no extra text or markdown.

Context:
{context}
"""
    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0.4,
            response_mime_type="application/json"
        )
    )
    tech_questions = json.loads(response.text)
    return {
        "technical_questions": tech_questions[:20],
        "hr_questions": HR_QUESTIONS
    }

@app.post("/grade-answer")
async def grade_answer(req: GradeRequest):
    matches = retrieve(req.question, top_k=3)
    context = "\n".join(matches) if matches else "No extra context."

    if req.q_type == "technical":
        rubric = "Technical Accuracy (0-5), Completeness (0-3), Clarity (0-2)."
    else:
        rubric = "Relevance (0-4), Structure/Confidence (0-3), Resume Alignment (0-3)."

    prompt = f"""You are a strict but fair interview evaluator for a {store['level']} candidate.
Grade the answer using this rubric (total out of 10): {rubric}

Question: {req.question}
Candidate's Answer: {req.user_answer}
Relevant Resume/JD Context: {context}

Return ONLY valid JSON with these exact keys:
- "score": integer from 0 to 10
- "feedback": short 1-sentence reason for the score
- "better_answer": if score >= 8, say "Your answer looks good! Continue with this." and optionally add 1 tiny tip. If score < 8, write a clear, strong suggested answer.
"""
    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0.1,
            response_mime_type="application/json"
        )
    )
    return json.loads(response.text)

@app.post("/summary")
async def generate_summary(req: SummaryRequest):
    total = req.tech_score + req.hr_score
    prompt = f"""A {store['level']} candidate finished a mock interview.
Technical score: {req.tech_score} / 200
HR score: {req.hr_score} / 100
Total score: {total} / 300

Write a short 3 to 4 line summary: comment on their overall performance, mention which section was stronger vs needs work, and end with a slight motivating line."""
    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt
    )
    return {"total": total, "summary": response.text}
