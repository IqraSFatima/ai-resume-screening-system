from fastapi import APIRouter, HTTPException
from app.services.matching_service import calculate_overall_match

router = APIRouter(prefix="/api", tags=["Matching & Recommendations"])


@router.post("/match")
async def match_resume_to_job(data: dict):
    """
    Calculate match score between a resume and a job.

    Expected input:
    {
        "resume_text": "...",
        "candidate_skills": ["Python", "React"],
        "candidate_experience_years": 3,
        "candidate_education": "Masters",
        "job_description": "...",
        "required_skills": ["Python", "Django"],
        "preferred_skills": ["AWS", "Docker"],
        "experience_min": 2,
        "experience_max": 5,
        "required_education": "Bachelors"
    }
    """
    try:
        # Validate required fields
        if not data.get("resume_text") and not data.get("candidate_skills"):
            raise HTTPException(
                status_code=400,
                detail="Provide at least resume_text or candidate_skills"
            )

        result = calculate_overall_match(
            resume_text=data.get("resume_text", ""),
            candidate_skills=data.get("candidate_skills", []),
            candidate_experience_years=float(data.get("candidate_experience_years", 0)),
            candidate_education=data.get("candidate_education", ""),
            job_description=data.get("job_description", ""),
            required_skills=data.get("required_skills", []),
            preferred_skills=data.get("preferred_skills", []),
            experience_min=float(data.get("experience_min", 0)),
            experience_max=float(data.get("experience_max", 20)),
            required_education=data.get("required_education", "")
        )

        return {
            "success": True,
            "message": "Match calculated successfully",
            "data": result
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Matching error: {str(e)}")


@router.post("/recommend")
async def recommend_jobs(data: dict):
    """
    Recommend jobs for a candidate by scoring against multiple jobs.

    Expected input:
    {
        "resume_text": "...",
        "candidate_skills": ["Python", "React"],
        "candidate_experience_years": 3,
        "candidate_education": "Masters",
        "jobs": [
            {
                "job_id": "123",
                "title": "Python Developer",
                "description": "...",
                "required_skills": ["Python"],
                "preferred_skills": ["Django"],
                "experience_min": 1,
                "experience_max": 4,
                "required_education": "Bachelors"
            }
        ]
    }
    """
    try:
        jobs = data.get("jobs", [])
        if not jobs:
            raise HTTPException(status_code=400, detail="No jobs provided")

        recommendations = []

        for job in jobs:
            result = calculate_overall_match(
                resume_text=data.get("resume_text", ""),
                candidate_skills=data.get("candidate_skills", []),
                candidate_experience_years=float(data.get("candidate_experience_years", 0)),
                candidate_education=data.get("candidate_education", ""),
                job_description=job.get("description", ""),
                required_skills=job.get("required_skills", []),
                preferred_skills=job.get("preferred_skills", []),
                experience_min=float(job.get("experience_min", 0)),
                experience_max=float(job.get("experience_max", 20)),
                required_education=job.get("required_education", "")
            )

            recommendations.append({
                "job_id": job.get("job_id", ""),
                "job_title": job.get("title", ""),
                "overall_score": result["overall_score"],
                "skill_score": result["skill_score"],
                "text_similarity": result["text_similarity"],
                "experience_score": result["experience_score"],
                "education_score": result["education_score"],
                "matched_skills": result["matched_skills"],
                "missing_skills": result["missing_skills"]
            })

        # Sort by overall score descending
        recommendations.sort(key=lambda x: x["overall_score"], reverse=True)

        return {
            "success": True,
            "message": f"Generated {len(recommendations)} recommendations",
            "data": {
                "recommendations": recommendations,
                "total_jobs_evaluated": len(jobs)
            }
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Recommendation error: {str(e)}")