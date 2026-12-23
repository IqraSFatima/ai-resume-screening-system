# AI-Based Resume Screening and Job Recommendation System

A full-stack, role-based recruitment and career matching web application combining a **React.js** frontend, a **Node.js / Express + MongoDB** REST API, and a dedicated **Python FastAPI** NLP & matching microservice.

Developed as an **MCA (3rd Semester) Mini Project** — Academic Session **2026–27**.

---

## Project Overview

Recruiters often receive dozens or hundreds of resumes for a single opening, making manual screening slow and inconsistent, while candidates apply without knowing how well their profile matches a job or which skills are missing.

This system provides a transparent, three-tier decision-support workflow for both **Candidates** and **Recruiters**:
- Automated PDF resume text extraction and skill recognition via **PyMuPDF + NLTK**
- Repeatable **4-factor weighted suitability scoring** with **TF-IDF cosine similarity**
- Ranked job recommendations for candidates and ranked candidate lists for recruiters
- Full application pipeline tracking with interactive **Recharts** analytics
- Optional **Google Gemini** match explanations and resume improvement tips, backed by a resilient **Rule-Based Fallback Engine**

> **Scope Note:** This application is an assisting decision-support tool and does not replace human hiring judgment or parse scanned image-only PDFs without OCR.

---

## Architecture (3 Services)

```text
React Frontend (Bootstrap 5 + Recharts + Axios)
        │  REST API + JWT Bearer Auth
        ▼
Node.js / Express 5 Backend (MongoDB / Mongoose + Multer + Gemini Service)
        │  Multipart FormData / JSON
        ▼
Python FastAPI AI Service (PyMuPDF + NLTK + scikit-learn TF-IDF)
```

### Weighted Matching Formula

Each candidate–job pair is scored out of **100**:

| Factor | Weight | Method |
| :--- | :---: | :--- |
| **Skill Match** | `40%` | 70% required skills + 30% preferred skills overlap |
| **Text Similarity (NLP)** | `25%` | NLTK preprocessing + TF-IDF (unigram/bigram) cosine similarity |
| **Experience Match** | `20%` | Full score within range; proportional below min; 80% above max |
| **Education Fit** | `15%` | Ranked degree comparison (`Diploma` → `Bachelors` → `Masters` → `PhD`) |

---

## Key Features

### Candidate Portal
- Register/login with JWT authentication & bcryptjs password hashing
- Maintain structured profile (skills, education, experience, location, summary)
- Upload PDF resumes (up to 5 MB) with automated skill/text extraction and profile syncing
- Browse & filter active jobs, inspect 4-factor match breakdown, matched/missing skill badges
- View ranked **AI Recommended Jobs** sorted by suitability score
- Request match explanations & resume improvement tips (Gemini AI / rule-based fallback)
- Apply to jobs and track application statuses

### Recruiter Portal
- Interactive dashboard with **Recharts** bar and donut charts
- Create, edit, and manage job postings with required/preferred skills and criteria
- View **AI-ranked candidates** per job with transparent sub-score breakdowns
- Review candidate profiles, resumes (only for applicants to their own jobs), and update application pipeline statuses

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, React Router 7, Bootstrap 5.3, React-Bootstrap, Axios, Recharts, React-Toastify |
| **Backend** | Node.js (≥ 20.19), Express 5, MongoDB / Mongoose 9, JWT, bcryptjs, Multer, `@google/generative-ai` |
| **AI / NLP Service** | Python 3.14, FastAPI, Uvicorn, PyMuPDF (`fitz`), NLTK, scikit-learn, NumPy, SciPy |
| **Cloud Blueprint** | Render (`render.yaml` — Static Site + Node Web Service + Python Web Service) + MongoDB Atlas |

---

## Project Structure

```text
ai-resume-system/
├── ai-service/               # Python FastAPI NLP & matching microservice (Port 8000)
│   ├── app/
│   │   ├── routers/          # resume_router.py, matching_router.py
│   │   ├── services/         # matching_service.py (TF-IDF + 4-factor scoring)
│   │   └── utils/            # nlp_utils.py (NLTK cleaning, tokenization, lemmatization)
│   ├── main.py               # FastAPI entrypoint & /health check
│   ├── requirements.txt
│   └── .python-version       # Pins Python 3.14.10 for cloud deployment
├── backend/                  # Express 5 + MongoDB REST API (Port 5000)
│   ├── config/               # db.js, multer.js (auto-creates uploads/)
│   ├── controllers/          # Auth, Candidate, Resume, Job, Application, Recommendation, Dashboard, AI
│   ├── middleware/           # auth.js, roleCheck.js, errorHandler.js
│   ├── models/               # User, CandidateProfile, Job, Resume, Application, MatchResult
│   ├── routes/               # Modular Express route files
│   ├── seeds/seed.js         # Demo accounts, profiles & 5 sample jobs
│   ├── services/             # aiService.js, geminiService.js (with fallback engine)
│   ├── server.js
│   └── package.json
├── frontend/                 # React SPA (Port 3000)
│   ├── public/
│   ├── src/
│   │   ├── components/       # Navbar, Footer, ProtectedRoute
│   │   ├── context/          # AuthContext
│   │   ├── pages/            # Landing, Auth, Candidate (7 pages), Recruiter (7 pages)
│   │   └── services/         # api.js (env-driven baseURL + JWT interceptor), authService.js
│   └── package.json
├── render.yaml               # Render Blueprint for deploying all 3 services
├── .gitignore
└── README.md
```

---

## Demo Accounts (Seeded via `backend/seeds/seed.js`)

| Role | Name | Email | Password | Profile |
| :--- | :--- | :--- | :--- | :--- |
| **Recruiter** | Demo Recruiter | `recruiter@demo.com` | `password123` | Manages 5 sample jobs & ranked applicants |
| **Candidate** | Arjun Sharma | `arjun@demo.com` | `password123` | Full Stack (MCA, 3 yrs exp, Bangalore) |
| **Candidate** | Priya Patel | `priya@demo.com` | `password123` | ML / NLP Engineer (MTech, 4 yrs exp, Hyderabad) |
| **Candidate** | Rahul Verma | `rahul@demo.com` | `password123` | Entry-level Analytics (BCA, 0 yrs exp, Mumbai) |

> **Important:** Run `node seeds/seed.js` **only once** on a fresh database — it clears existing `users`, `candidateprofiles`, and `jobs` collections before inserting demo data. Do **not** add it to a production start command.

---

## Local Setup & Execution

### Prerequisites
- **Node.js** `20.19+` (recommended `22.x LTS`)
- **Python** `3.10+` (tested on `3.14.4`)
- **MongoDB** (Atlas connection string or local `mongod` on `127.0.0.1:27017`)

### 1. Start AI Service (`ai-service/`, Port `8000`)
```bash
cd ai-service
python -m venv venv
# Windows: venv\Scripts\activate   |   Linux/macOS: source venv/bin/activate
pip install -r requirements.txt
python main.py
# Verify: http://127.0.0.1:8000/health
```

### 2. Configure & Start Backend (`backend/`, Port `5000`)
Create `backend/.env`:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_strong_random_secret
JWT_EXPIRE=7d
AI_SERVICE_URL=http://localhost:8000
GEMINI_API_KEY=
```
Then install dependencies, seed once, and run:
```bash
cd backend
npm install
node seeds/seed.js   # Run once on a fresh DB
npm start
# Verify: http://localhost:5000/api/health
```

### 3. Start Frontend (`frontend/`, Port `3000`)
```bash
cd frontend
npm install --legacy-peer-deps
npm start
# Open: http://localhost:3000
```

---

## Cloud Deployment (MongoDB Atlas + Render)

1. **Create a fresh MongoDB Atlas M0 cluster (Free):**
   - Add a database user, allow Network Access (`0.0.0.0/0` for cloud hosting), and copy the `mongodb+srv://...` URI.
   - Seed the Atlas DB **once** locally from `backend/` using your new `MONGODB_URI` (`node seeds/seed.js`).
2. **Deploy all 3 services on [Render](https://render.com):**
   - You can use **New + → Blueprint** with [`render.yaml`](./render.yaml) (or create 3 services manually):
     1. **`iqra-resume-ai-service`** (Python Web Service, Root: `ai-service`) → wait until live & copy its URL.
     2. **`iqra-resume-backend`** (Node Web Service, Root: `backend`) → set `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRE=7d`, `AI_SERVICE_URL` (the AI service HTTPS URL), and optional `GEMINI_API_KEY`. Copy its URL.
     3. **`iqra-resume-frontend`** (Static Site, Root: `frontend`) → Build: `npm install --legacy-peer-deps && CI=false npm run build`, Publish: `build`, Env: `REACT_APP_API_URL=https://<backend-url>.onrender.com/api`, Rewrite Rule: `/* → /index.html`.

> **Free-Tier Notes:** Render free web services sleep after ~15 min of inactivity (30–60s cold start), so open the AI service `/health`, backend `/api/health`, and frontend URL a few minutes before a live demo. Parsed resume text & skills are persisted in MongoDB, while raw PDF files on Render's ephemeral disk reset on container restarts.

---

## Testing Summary

Verified across live FastAPI, Express, MongoDB, and React processes via a 16-case automated Python `unittest` suite (`16/16 passed in 1.688s`) covering health checks, PDF parsing & file-type validation, word-boundary skill extraction, NLTK preprocessing, 4-factor scoring math, recommendation ranking, JWT auth, negative `400`/`401`/`403` security guards, recruiter RBAC isolation, and AI fallback behavior.

---

## Known Limitations & Future Scope

- Scanned image-based PDFs require OCR (planned: Tesseract OCR)
- TF-IDF captures lexical overlap rather than semantic similarity (planned: transformer embeddings)
- Upgrade optional Gemini integration from `@google/generative-ai` / `gemini-1.5-flash` to the latest Gemini SDK/model
- Migrate `frontend/` bundler from legacy `react-scripts` (`5.0.1`) to Vite for native React 19 support
- Add automated email notifications, interview scheduling, and cloud object storage (e.g. S3/Cloudinary) for uploaded PDFs

---

## Academic Details

- **Student:** Iqra S Fatima (Roll No. `2509960140030`)
- **Course:** Master of Computer Applications (MCA), 3rd Semester (`2025–2027` Batch)
- **Institution:** Techno Institute of Management Sciences, Lucknow (affiliated to AKTU, Lucknow)
- **Project Guide:** Er. Ashish Nigam, Associate Professor, Dept. of Computer Applications
- **Internship Organization:** Sahara Public School, Lucknow (`04-06-2026` to `16-07-2026`)
- **GitHub:** [@IqraSFatima](https://github.com/IqraSFatima)
