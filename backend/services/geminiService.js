const { GoogleGenerativeAI } = require('@google/generative-ai');

const apiKey = process.env.GEMINI_API_KEY;
let genAI = null;
let model = null;

// Initialize Gemini only if a valid key is provided
if (apiKey && apiKey !== 'your_gemini_api_key_here' && apiKey.trim() !== '') {
  try {
    genAI = new GoogleGenerativeAI(apiKey);
    model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  } catch (err) {
    console.warn('⚠️ Gemini AI initialization failed, will use fallback generator.');
  }
}

// ─── HELPER: Fallback Generator (Rule-based) ─────────────
const generateFallbackMatchExplanation = (jobTitle, company, score, matchedSkills, missingSkills) => {
  const matchedStr = matchedSkills.length > 0 ? matchedSkills.join(', ') : 'foundational qualifications';
  const missingStr = missingSkills.length > 0 ? missingSkills.join(', ') : 'none (complete match)';

  return `Based on our NLP screening analysis:
1. **Strengths:** The candidate demonstrates strong alignment in key required areas: ${matchedStr}.
2. **Skill Gaps:** To maximize compatibility for the ${jobTitle} position at ${company}, developing competencies in ${missingStr} is recommended.
3. **Assessment:** With an estimated suitability score of ${score}%, this candidate is considered ${score >= 70 ? 'a strong match' : score >= 50 ? 'a moderate match with potential' : 'an entry-level match requiring additional training'}.`;
};

const generateFallbackResumeTips = (skills, totalExp) => {
  const topSkills = skills.slice(0, 4).join(', ') || 'technical tools';
  return `Resume Enhancement Recommendations:
1. **Highlight Projects:** Add measurable outcomes (e.g., performance gains, user counts) for projects built with ${topSkills}.
2. **Experience Framing:** ${totalExp > 0 ? 'Structure job bullets using the Action-Verb + Task + Impact format.' : 'Highlight academic coursework, open-source contributions, and practical internships.'}
3. **Keyword Optimization:** Ensure industry-standard keywords and certifications are clearly visible in the header section.`;
};

// ─── 1. EXPLAIN MATCH ─────────────────────────────────────
const explainMatch = async ({ jobTitle, company, score, matchedSkills = [], missingSkills = [] }) => {
  if (!model) {
    return {
      explanation: generateFallbackMatchExplanation(jobTitle, company, score, matchedSkills, missingSkills),
      isAIGenerated: false,
      provider: 'Rule-Based Fallback Engine'
    };
  }

  try {
    const prompt = `You are an expert technical recruiter. Provide a concise, 3-bullet-point evaluation of a job match.
Job Title: ${jobTitle}
Company: ${company}
Overall Match Score: ${score}%
Matched Skills: ${matchedSkills.join(', ') || 'None'}
Missing/Gap Skills: ${missingSkills.join(', ') || 'None'}

Format your response with exactly 3 clear markdown bullet points:
- Strengths & Relevance
- Skill Gaps to Address
- Final Recommendation`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return {
      explanation: text,
      isAIGenerated: true,
      provider: 'Google Gemini 1.5 Flash'
    };
  } catch (error) {
    console.error('Gemini API Error (explainMatch):', error.message);
    return {
      explanation: generateFallbackMatchExplanation(jobTitle, company, score, matchedSkills, missingSkills),
      isAIGenerated: false,
      provider: 'Rule-Based Fallback Engine (API Timeout/Quota)'
    };
  }
};

// ─── 2. RESUME IMPROVEMENT TIPS ───────────────────────────
const getResumeTips = async ({ skills = [], experienceYears = 0, summary = '' }) => {
  if (!model) {
    return {
      suggestions: generateFallbackResumeTips(skills, experienceYears),
      isAIGenerated: false,
      provider: 'Rule-Based Fallback Engine'
    };
  }

  try {
    const prompt = `You are a resume reviewer. Analyze this candidate's profile and give 3 actionable, specific bullet points on how they can improve their resume:
Candidate Skills: ${skills.join(', ') || 'General IT skills'}
Total Experience: ${experienceYears} years
Summary: ${summary || 'Not provided'}

Keep it strictly to 3 bullet points, constructive and professional.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return {
      suggestions: text,
      isAIGenerated: true,
      provider: 'Google Gemini 1.5 Flash'
    };
  } catch (error) {
    console.error('Gemini API Error (getResumeTips):', error.message);
    return {
      suggestions: generateFallbackResumeTips(skills, experienceYears),
      isAIGenerated: false,
      provider: 'Rule-Based Fallback Engine (API Timeout/Quota)'
    };
  }
};

module.exports = { explainMatch, getResumeTips };