/**
 * Gemini API integration for AI Resume Generator
 */

const GeminiAPI = (() => {
  const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

  function getApiKey() {
    return localStorage.getItem('gemini_api_key') || '';
  }

  function setApiKey(key) {
    localStorage.setItem('gemini_api_key', key.trim());
  }

  function buildPrompt(data) {
    return `You are a professional resume writer. Generate a polished, ATS-friendly resume based on the following details. The resume should be tailored to the target job description provided.

IMPORTANT FORMATTING RULES:
- Return ONLY valid JSON, no markdown code fences, no extra text.
- Use the exact JSON structure shown below.
- For bullet points in descriptions, return them as array items.
- Keep content concise, impactful, and use strong action verbs.
- Quantify achievements where possible.
- Tailor skills and descriptions to match the target job description.

CANDIDATE DETAILS:
Name: ${data.fullName}
Email: ${data.email}
Phone: ${data.phone}
Location: ${data.location}
LinkedIn: ${data.linkedin || 'N/A'}
Portfolio: ${data.portfolio || 'N/A'}

WORK EXPERIENCE:
${data.experience.map((exp, i) => `
Experience ${i + 1}:
- Title: ${exp.title}
- Company: ${exp.company}
- Duration: ${exp.duration}
- Description: ${exp.description}
`).join('')}

EDUCATION:
${data.education.map((edu, i) => `
Education ${i + 1}:
- Degree: ${edu.degree}
- Institution: ${edu.institution}
- Year: ${edu.year}
- Details: ${edu.details || 'N/A'}
`).join('')}

SKILLS:
- Technical: ${data.technicalSkills}
- Soft Skills: ${data.softSkills || 'N/A'}
- Certifications: ${data.certifications || 'N/A'}

TARGET JOB DESCRIPTION:
${data.jobDescription}

Return JSON in this exact format:
{
  "summary": "A 2-3 sentence professional summary tailored to the job",
  "experience": [
    {
      "title": "Job Title",
      "company": "Company Name",
      "duration": "Start – End",
      "bullets": ["Achievement 1", "Achievement 2", "Achievement 3"]
    }
  ],
  "education": [
    {
      "degree": "Degree Name",
      "institution": "School Name",
      "year": "Year range",
      "details": "GPA, honors, etc. or null"
    }
  ],
  "skills": {
    "technical": ["Skill1", "Skill2"],
    "soft": ["Skill1", "Skill2"],
    "certifications": ["Cert1"]
  }
}`;
  }

  async function generateResume(formData) {
    const apiKey = getApiKey();
    if (!apiKey) {
      throw new Error('Please enter your Gemini API key first.');
    }

    const prompt = buildPrompt(formData);

    const response = await fetch(`${API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 4096,
        }
      })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      if (response.status === 400) {
        throw new Error('Invalid API key. Please check your Gemini API key.');
      }
      throw new Error(err.error?.message || `API error: ${response.status}`);
    }

    const result = await response.json();
    const text = result.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      throw new Error('No response from Gemini. Please try again.');
    }

    // Clean potential markdown code fences from response
    const cleaned = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();

    try {
      return JSON.parse(cleaned);
    } catch {
      throw new Error('AI returned invalid format. Please try again.');
    }
  }

  return { getApiKey, setApiKey, generateResume };
})();
