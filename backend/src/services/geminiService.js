import { GoogleGenerativeAI } from '@google/generative-ai';
import { AppError } from '../utils/AppError.js';

// Initialize Gemini AI
let genAI = null;
let model = null;

function initGemini() {
  if (!process.env.GEMINI_API_KEY) {
    return false;
  }
  try {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    model = genAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
      generationConfig: {
        temperature: 0.1,
        topP: 0.8,
        topK: 40,
        maxOutputTokens: 2048,
      },
    });
    return true;
  } catch (err) {
    console.error('Failed to initialize Gemini AI:', err.message);
    return false;
  }
}

// Check if AI is available
export function isAIEnabled() {
  if (!genAI || !model) {
    return initGemini();
  }
  return true;
}

// Extract text from base64 PDF/image
export async function extractTextFromFile(base64Data, mimeType) {
  if (!isAIEnabled()) {
    throw new AppError('AI service not configured. Set GEMINI_API_KEY in .env', 503);
  }

  try {
    const result = await model.generateContent([
      {
        inlineData: {
          mimeType,
          data: base64Data,
        },
      },
      {
        text: `Extract ALL text content from this document. Return only the extracted text, no explanations.

        If this is a CV/Resume, extract: name, email, phone, education, skills, work experience, certifications.
        If this is a diploma/certificate (ijazah), extract: name, institution, degree, graduation date, honors.

        Be thorough and accurate.`
      },
    ]);

    const response = await result.response;
    return response.text().trim();
  } catch (err) {
    console.error('Text extraction error:', err);
    throw new AppError(`Failed to extract text from document: ${err.message}`, 500);
  }
}

// Screen CV against job requirements
export async function screenCV(cvText, jobData) {
  if (!isAIEnabled()) {
    return {
      score: 0,
      passed: false,
      reason: 'AI screening not available',
      details: {}
    };
  }

  const prompt = `You are an expert ATS (Applicant Tracking System) screener. Analyze this CV against the job requirements.

JOB DETAILS:
Title: ${jobData.title}
Department: ${jobData.department}
Description: ${jobData.description}
Responsibilities: ${jobData.responsibilities}
Qualifications: ${jobData.qualifications}
Employment Type: ${jobData.employment_type}
Location: ${jobData.location}

CV CONTENT:
${cvText}

SCORING CRITERIA (0-100 each):
1. Education Match - Does education meet minimum requirements?
2. Skills Match - How many required skills does candidate have?
3. Experience Relevance - Is work experience relevant to this role?
4. Qualifications Match - Does candidate meet stated qualifications?
5. Overall Fit - General suitability for the role

Return ONLY valid JSON in this exact format:
{
  "score": 75,
  "passed": true,
  "education": { "score": 80, "reason": "..." },
  "skills": { "score": 70, "reason": "..." },
  "experience": { "score": 75, "reason": "..." },
  "qualifications": { "score": 80, "reason": "..." },
  "overallFit": { "score": 75, "reason": "..." },
  "strengths": ["strength1", "strength2"],
  "gaps": ["gap1", "gap2"],
  "recommendation": "INTERVIEW / REJECT / CONSIDER"
}`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().trim();

    // Parse JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Invalid AI response format');
    }

    const screening = JSON.parse(jsonMatch[0]);

    // Validate required fields
    const required = ['score', 'passed', 'education', 'skills', 'experience', 'qualifications', 'overallFit', 'recommendation'];
    for (const field of required) {
      if (!(field in screening)) {
        screening[field] = field === 'recommendation' ? 'CONSIDER' : (field === 'passed' ? false : 0);
      }
    }

    // Ensure passed is boolean based on threshold
    const minScore = parseInt(process.env.AI_MIN_QUALIFICATION_SCORE) || 60;
    screening.passed = screening.score >= minScore;

    return screening;
  } catch (err) {
    console.error('CV screening error:', err);
    return {
      score: 0,
      passed: false,
      reason: `Screening failed: ${err.message}`,
      details: {}
    };
  }
}

// Screen ijazah/diploma
export async function screenIjazah(ijazahText, jobData) {
  if (!isAIEnabled()) {
    return {
      valid: false,
      score: 0,
      reason: 'AI screening not available',
      details: {}
    };
  }

  const prompt = `You are verifying an academic diploma/certificate (ijazah) for a job application.

JOB REQUIREMENTS:
Title: ${jobData.title}
Department: ${jobData.department}
Qualifications: ${jobData.qualifications}

IJAZAH CONTENT:
${ijazahText}

CHECLIST (score each 0-100):
1. Authenticity - Does this appear to be a legitimate diploma format?
2. Relevance - Does the degree/major match job requirements?
3. Level - Is the education level sufficient (S1/S2/S3)?
4. Institution - Is the institution recognized?
5. Completeness - Are all key fields present (name, institution, degree, date)?

Return ONLY valid JSON:
{
  "valid": true,
  "score": 85,
  "authenticity": { "score": 90, "reason": "..." },
  "relevance": { "score": 80, "reason": "..." },
  "level": { "score": 95, "reason": "..." },
  "institution": { "score": 90, "reason": "..." },
  "completeness": { "score": 85, "reason": "..." },
  "extracted": {
    "name": "John Doe",
    "institution": "Universitas Indonesia",
    "degree": "S1 Ilmu Komputer",
    "graduationDate": "2020-01-15",
    "honors": "Cum Laude"
  },
  "issues": []
}`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().trim();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Invalid AI response format');
    }

    const screening = JSON.parse(jsonMatch[0]);

    // Validate
    const required = ['valid', 'score', 'extracted', 'issues'];
    for (const field of required) {
      if (!(field in screening)) {
        screening[field] = field === 'valid' ? false : (field === 'issues' ? [] : 0);
      }
    }

    screening.valid = screening.valid && screening.score >= 50;

    return screening;
  } catch (err) {
    console.error('Ijazah screening error:', err);
    return {
      valid: false,
      score: 0,
      reason: `Screening failed: ${err.message}`,
      extracted: {},
      issues: ['Screening error']
    };
  }
}

// Combined screening for application
export async function screenApplication(applicationData) {
  const { cvText, ijazahText, jobData } = applicationData;

  const [cvResult, ijazahResult] = await Promise.all([
    cvText ? screenCV(cvText, jobData) : Promise.resolve({ score: 0, passed: false, reason: 'No CV provided' }),
    ijazahText ? screenIjazah(ijazahText, jobData) : Promise.resolve({ valid: true, score: 100, reason: 'No ijazah required' })
  ]);

  // Combined score (CV: 70%, Ijazah: 30%)
  const combinedScore = Math.round(cvResult.score * 0.7 + ijazahResult.score * 0.3);
  const minScore = parseInt(process.env.AI_MIN_QUALIFICATION_SCORE) || 60;
  const autoReject = process.env.AI_AUTO_REJECT_ENABLED === 'true';

  return {
    combinedScore,
    passed: combinedScore >= minScore,
    autoReject: autoReject && combinedScore < minScore,
    cv: cvResult,
    ijazah: ijazahResult,
    recommendation: combinedScore >= minScore ? 'INTERVIEW' : (combinedScore >= 40 ? 'CONSIDER' : 'REJECT'),
    screenedAt: new Date().toISOString(),
  };
}

export { initGemini };