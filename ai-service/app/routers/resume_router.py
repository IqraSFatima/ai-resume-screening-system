from fastapi import APIRouter, UploadFile, File, HTTPException
import fitz
import re
from app.utils.nlp_utils import clean_text, preprocess_text, extract_ngrams
from app.services.matching_service import extract_skills

router = APIRouter(prefix="/api", tags=["Resume Processing"])


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract text from PDF using PyMuPDF"""
    try:
        text = ""
        pdf_document = fitz.open(stream=file_bytes, filetype="pdf")
        if pdf_document.page_count == 0:
            return ""
        for page_num in range(pdf_document.page_count):
            page = pdf_document[page_num]
            text += page.get_text("text") + "\n"
        pdf_document.close()
        return text.strip()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"PDF extraction failed: {str(e)}")


def extract_education_keywords(text: str) -> list:
    education_terms = [
        "bachelor", "master", "phd", "doctorate", "b.tech", "m.tech",
        "bca", "mca", "b.sc", "m.sc", "b.e", "m.e", "mba", "bba",
        "diploma", "degree", "university", "college", "institute",
        "education", "graduation", "cgpa", "gpa"
    ]
    text_lower = text.lower()
    return list(set(t.title() for t in education_terms if t in text_lower))


def extract_experience_keywords(text: str) -> list:
    experience_terms = [
        "experience", "intern", "internship", "trainee", "developer",
        "engineer", "analyst", "manager", "lead", "senior", "junior",
        "fresher", "years", "worked", "working", "project", "projects"
    ]
    text_lower = text.lower()
    return list(set(t.title() for t in experience_terms if t in text_lower))


@router.post("/parse-resume")
async def parse_resume(file: UploadFile = File(...)):
    """Extract text and analyze resume using enhanced NLP"""

    if not file.filename.lower().endswith(('.pdf', '.docx')):
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files supported")

    file_bytes = await file.read()
    if len(file_bytes) == 0:
        raise HTTPException(status_code=400, detail="File is empty")

    if file.filename.lower().endswith('.pdf'):
        raw_text = extract_text_from_pdf(file_bytes)
    else:
        raw_text = "DOCX support coming soon"

    if not raw_text or len(raw_text.strip()) < 10:
        return {
            "extracted_text": "",
            "parsed_data": {"skills": [], "education": [], "experience": [], "summary": ""},
            "message": "Could not extract meaningful text from PDF."
        }

    # Enhanced NLP pipeline
    cleaned = clean_text(raw_text)
    processed = preprocess_text(raw_text)  # Full NLP pipeline
    skills = extract_skills(cleaned)
    education = extract_education_keywords(cleaned)
    experience = extract_experience_keywords(cleaned)

    return {
        "extracted_text": cleaned,
        "processed_text": processed,
        "parsed_data": {
            "skills": skills,
            "education": education,
            "experience": experience,
            "summary": cleaned[:500]
        },
        "text_length": len(cleaned),
        "message": "Resume parsed successfully with NLP"
    }


@router.post("/extract-skills")
async def extract_skills_endpoint(data: dict):
    """Extract skills from provided text"""
    text = data.get("text", "")
    if not text:
        raise HTTPException(status_code=400, detail="No text provided")

    skills = extract_skills(text)
    return {"skills": skills, "total_found": len(skills)}


@router.post("/analyze-resume")
async def analyze_resume(data: dict):
    """Full resume analysis with NLP"""
    text = data.get("text", "")
    if not text:
        raise HTTPException(status_code=400, detail="No text provided")

    cleaned = clean_text(text)
    processed = preprocess_text(text)
    skills = extract_skills(cleaned)
    education = extract_education_keywords(cleaned)
    experience = extract_experience_keywords(cleaned)

    return {
        "skills": skills,
        "education": education,
        "experience": experience,
        "processed_text": processed,
        "summary": cleaned[:500],
        "text_length": len(cleaned)
    }