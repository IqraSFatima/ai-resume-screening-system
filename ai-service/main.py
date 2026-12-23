from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import os
from dotenv import load_dotenv

from app.routers import resume_router, matching_router

load_dotenv()

app = FastAPI(
    title="AI Resume Screening Service",
    description="NLP-based resume processing, matching, and recommendation API",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume_router.router)
app.include_router(matching_router.router)


@app.get("/health")
def health_check():
    # Test NLP imports
    try:
        from app.utils.nlp_utils import preprocess_text
        test = preprocess_text("Python developer with machine learning experience")
        nlp_status = "OK"
    except Exception as e:
        nlp_status = f"Error: {str(e)}"

    try:
        from app.services.matching_service import calculate_text_similarity
        sim = calculate_text_similarity("python developer", "python developer needed")
        matching_status = "OK"
    except Exception as e:
        matching_status = f"Error: {str(e)}"

    return {
        "status": "OK",
        "service": "resume-screening-ai",
        "nlp_pipeline": nlp_status,
        "matching_engine": matching_status,
        "endpoints": [
            "/api/parse-resume",
            "/api/extract-skills",
            "/api/analyze-resume",
            "/api/match",
            "/api/recommend"
        ]
    }


if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)