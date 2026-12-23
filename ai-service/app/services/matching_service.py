from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np
from app.utils.nlp_utils import preprocess_text, clean_text

# ─── Skill Dictionary ───────────────────────
SKILL_DATABASE = {
    "programming_languages": [
        "python", "java", "javascript", "c++", "c#", "ruby", "go",
        "typescript", "php", "swift", "kotlin", "rust", "scala", "r",
        "c", "perl", "matlab", "dart", "lua", "haskell"
    ],
    "web_development": [
        "html", "css", "react", "angular", "vue", "node.js", "express",
        "django", "flask", "spring boot", "next.js", "bootstrap",
        "tailwind", "jquery", "svelte", "nuxt.js", "gatsby",
        "webpack", "sass", "less", "graphql", "rest api"
    ],
    "databases": [
        "mysql", "postgresql", "mongodb", "sqlite", "oracle", "redis",
        "elasticsearch", "cassandra", "firebase", "dynamodb",
        "mariadb", "sql server", "nosql", "sql"
    ],
    "data_science_ml": [
        "machine learning", "deep learning", "tensorflow", "pytorch",
        "scikit-learn", "pandas", "numpy", "nlp", "computer vision",
        "data analysis", "statistics", "matplotlib", "keras",
        "data science", "regression", "classification", "clustering",
        "neural networks", "cnn", "rnn", "transformer", "bert",
        "opencv", "seaborn", "jupyter", "anaconda"
    ],
    "cloud_devops": [
        "aws", "azure", "gcp", "docker", "kubernetes", "ci/cd",
        "jenkins", "terraform", "linux", "git", "github", "gitlab",
        "ansible", "prometheus", "grafana", "nginx", "heroku",
        "netlify", "vercel", "mlops"
    ],
    "tools_other": [
        "jira", "agile", "scrum", "rest api", "graphql", "microservices",
        "testing", "selenium", "jest", "mocha", "postman", "figma",
        "adobe xd", "excel", "power bi", "tableau", "hadoop",
        "spark", "kafka", "rabbitmq"
    ]
}

# Flatten skills
ALL_SKILLS = []
for skills in SKILL_DATABASE.values():
    ALL_SKILLS.extend(skills)


# ─── Education Level Mapping ────────────────
EDUCATION_LEVELS = {
    "phd": 4, "doctorate": 4,
    "masters": 3, "master": 3, "mtech": 3, "mca": 3, "msc": 3, "mba": 3, "m.e": 3,
    "bachelors": 2, "bachelor": 2, "btech": 2, "bca": 2, "bsc": 2, "be": 2, "b.e": 2, "bba": 2,
    "diploma": 1,
    "": 0
}


def extract_skills(text: str) -> list:
    """Extract skills from text using dictionary matching"""
    import re
    text_lower = text.lower()
    matched = []

    for skill in ALL_SKILLS:
        if len(skill) <= 3:
            # Word boundary match for short skills
            pattern = r'\b' + re.escape(skill) + r'\b'
            if re.search(pattern, text_lower):
                matched.append(skill.title())
        else:
            if skill in text_lower:
                matched.append(skill.title())

    # Remove duplicates preserving order
    seen = set()
    unique = []
    for s in matched:
        key = s.lower()
        if key not in seen:
            seen.add(key)
            unique.append(s)

    return unique


def calculate_skill_score(candidate_skills: list, required_skills: list, preferred_skills: list) -> dict:
    """
    Calculate skill match score.
    Required skills carry 70% weight, preferred skills 30%.
    """
    # Normalize all skills to lowercase for comparison
    cand_lower = {s.lower() for s in candidate_skills}
    req_lower = {s.lower() for s in required_skills}
    pref_lower = {s.lower() for s in preferred_skills}

    # Required skill match
    if len(req_lower) > 0:
        req_matched = cand_lower.intersection(req_lower)
        req_score = len(req_matched) / len(req_lower)
    else:
        req_matched = set()
        req_score = 1.0  # No requirements = full score

    # Preferred skill match
    if len(pref_lower) > 0:
        pref_matched = cand_lower.intersection(pref_lower)
        pref_score = len(pref_matched) / len(pref_lower)
    else:
        pref_matched = set()
        pref_score = 0.5  # No preferences = neutral score

    # Combined skill score (70% required + 30% preferred)
    combined = (0.7 * req_score + 0.3 * pref_score) * 100

    # Identify matched and missing skills
    all_required = req_lower.union(pref_lower)
    matched_skills = [s for s in candidate_skills if s.lower() in all_required]
    missing_skills = [s.title() for s in req_lower if s not in cand_lower]

    return {
        "score": round(min(combined, 100), 2),
        "required_match_ratio": round(req_score, 2),
        "preferred_match_ratio": round(pref_score, 2),
        "matched_skills": matched_skills,
        "missing_skills": missing_skills
    }


def calculate_text_similarity(resume_text: str, job_description: str) -> float:
    """
    Calculate text similarity using TF-IDF + Cosine Similarity.
    Returns a score between 0 and 100.
    """
    if not resume_text or not job_description:
        return 0.0

    # Preprocess both texts
    processed_resume = preprocess_text(resume_text)
    processed_job = preprocess_text(job_description)

    if not processed_resume or not processed_job:
        return 0.0

    try:
        # Create TF-IDF vectors
        vectorizer = TfidfVectorizer(
            max_features=5000,
            ngram_range=(1, 2),  # Unigrams and bigrams
            stop_words='english'
        )

        # Fit and transform both documents
        tfidf_matrix = vectorizer.fit_transform([processed_resume, processed_job])

        # Calculate cosine similarity
        similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]

        return round(similarity * 100, 2)
    except Exception as e:
        print(f"TF-IDF Error: {e}")
        return 0.0


def calculate_experience_score(candidate_years: float, min_years: float, max_years: float) -> float:
    """
    Calculate experience match score.
    - Within range: 100
    - Below minimum: proportional
    - Above maximum: 80 (overqualified but relevant)
    """
    if min_years == 0 and max_years == 0:
        return 100.0

    if candidate_years < min_years:
        if min_years == 0:
            return 100.0
        score = (candidate_years / min_years) * 100
        return round(min(score, 100), 2)
    elif candidate_years > max_years:
        return 80.0  # Overqualified
    else:
        return 100.0  # Within range


def calculate_education_score(candidate_edu: str, required_edu: str) -> float:
    """
    Calculate education match score based on level comparison.
    """
    cand_level = EDUCATION_LEVELS.get(candidate_edu.lower().strip(), 0)
    req_level = EDUCATION_LEVELS.get(required_edu.lower().strip(), 0)

    if req_level == 0:
        return 100.0  # No requirement

    if cand_level >= req_level:
        return 100.0
    elif cand_level == req_level - 1:
        return 60.0
    else:
        return 30.0


def calculate_overall_match(
    resume_text: str,
    candidate_skills: list,
    candidate_experience_years: float,
    candidate_education: str,
    job_description: str,
    required_skills: list,
    preferred_skills: list,
    experience_min: float,
    experience_max: float,
    required_education: str
) -> dict:
    """
    Calculate the overall match score using weighted combination.

    Weights:
    - Skill Match:       40%
    - Text Similarity:   25%
    - Experience Match:  20%
    - Education Match:   15%
    """
    # 1. Skill Score (40%)
    skill_result = calculate_skill_score(candidate_skills, required_skills, preferred_skills)
    skill_score = skill_result["score"]

    # 2. Text Similarity (25%)
    text_score = calculate_text_similarity(resume_text, job_description)

    # 3. Experience Score (20%)
    exp_score = calculate_experience_score(candidate_experience_years, experience_min, experience_max)

    # 4. Education Score (15%)
    edu_score = calculate_education_score(candidate_education, required_education)

    # Weighted overall score
    overall = (
        0.40 * skill_score +
        0.25 * text_score +
        0.20 * exp_score +
        0.15 * edu_score
    )

    return {
        "overall_score": round(min(overall, 100), 2),
        "skill_score": skill_score,
        "text_similarity": text_score,
        "experience_score": exp_score,
        "education_score": edu_score,
        "matched_skills": skill_result["matched_skills"],
        "missing_skills": skill_result["missing_skills"],
        "weights": {
            "skills": 0.40,
            "text_similarity": 0.25,
            "experience": 0.20,
            "education": 0.15
        }
    }