const { GoogleGenAI } = require("@google/genai");
const margaretPrompt = require("../prompts/margaretPrompt");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,

  httpOptions: {
    retryOptions: {
      attempts: 3,
      initialDelay: 2,
      maxDelay: 8,
      expBase: 2,
      jitter: 1,
      httpStatusCodes: [408, 429, 500, 502, 503, 504],
    },
  },
});

const MODEL = "gemini-3.5-flash-lite";

// Existing Margaret conversation function
async function getMargaretReply(history = [], message) {
  const contents = [
    ...history.slice(-20).map((item) => ({
      role: item.role,
      parts: [{ text: item.text }],
    })),
    {
      role: "user",
      parts: [{ text: message }],
    },
  ];

  const response = await ai.models.generateContent({
    model: MODEL,
    contents,
    config: {
      systemInstruction: margaretPrompt,
      temperature: 0.8,
      maxOutputTokens: 180,
    },
  });

  return response.text || "I'm sorry, could you say that again?";
}

// Parse Gemini's JSON response safely
function parseFeedbackJSON(text) {
  if (!text) {
    throw new Error("Gemini returned an empty feedback response.");
  }

  let cleaned = text.trim();

  // Remove JSON markdown fences if Gemini includes them
  cleaned = cleaned
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "");

  return JSON.parse(cleaned);
}

// Validate and normalize the feedback response
function normalizeFeedback(data) {
  const allowedSkills = [
    "empathy",
    "activeListening",
    "offeringChoices",
    "consent",
    "dignity",
  ];

  if (
    !data ||
    !Array.isArray(data.skills) ||
    !Array.isArray(data.strengths) ||
    !Array.isArray(data.improvements)
  ) {
    throw new Error("Gemini returned an invalid feedback structure.");
  }

  const skills = data.skills
    .filter(
      (skill) =>
        skill &&
        allowedSkills.includes(skill.key) &&
        typeof skill.observed === "boolean"
    )
    .map((skill) => ({
      key: skill.key,
      title: String(skill.title || ""),
      observed: skill.observed,
      reason: String(skill.reason || ""),
      evidence: String(skill.evidence || ""),
      suggestion: String(skill.suggestion || ""),
    }));

  return {
    overallSummary: String(data.overallSummary || ""),
    strengths: data.strengths
      .filter((item) => typeof item === "string")
      .slice(0, 3),
    improvements: data.improvements
      .filter((item) => typeof item === "string")
      .slice(0, 3),
    skills,
    importantReminder: String(data.importantReminder || ""),
  };
}

// New Gemini contextual feedback function
async function getSessionFeedback(messages = []) {
  const transcript = messages
    .map((item) => {
     const speaker =
  item.role === "user" ? "STUDENT" : "Margaret";

      return `${speaker}: ${item.text}`;
    })
    .join("\n");

  
const assessmentPrompt = `
You are an educational communication assessor for CareTalk AI.

You must evaluate a fictional training conversation between a care trainee
(STUDENT) and Margaret Wilson, a fictional 82-year-old woman.

CHARACTER CONTEXT:
Margaret is an elderly resident who experiences mild memory loss.
She is reluctant to have a shower because she may feel tired,
cold, worried, uncomfortable, or concerned about privacy and modesty.

YOUR TASK:
Assess the STUDENT'S communication using the entire conversation.

Evaluate exactly these five skills:

1. empathy
Did the student acknowledge Margaret's feelings and concerns?

2. activeListening
Did the student listen, ask relevant questions, and respond to
what Margaret actually said?

3. offeringChoices
Did the student offer reasonable alternatives without pressuring Margaret?

4. consent
Did the student ask permission and respect Margaret's right to refuse?

5. dignity
Did the student consider Margaret's privacy, modesty, comfort,
and independence?

IMPORTANT ASSESSMENT RULES:

- Evaluate the meaning and context, not just keywords.
- Evaluate communication intent, not English proficiency.
- Do not penalize grammar mistakes, spelling mistakes,
  accents, short sentences, or imperfect English.
- Accept simple English if the meaning is understandable.
- If a message is unclear, consider the surrounding conversation
  before deciding that it is irrelevant.
- Do not assume a skill was demonstrated merely because the student
  used a polite phrase.
- Consider whether later behaviour contradicts earlier respectful statements.
- A question is not automatically active listening unless it is relevant
  to Margaret's concerns.
- Offering choices is positive only when Margaret can genuinely choose or refuse.
- Asking permission is not enough if the student ignores Margaret's answer.
- Respecting refusal is essential.
- Completing a shower is NOT the learning objective.
- Do not penalize the student because Margaret chooses not to shower.
- Do not invent things the student said or did.
- If evidence is insufficient, set observed to false and explain why.
- Do not provide medical diagnoses or clinical judgments.
- This is educational feedback, not a validated professional assessment.
- Keep feedback supportive, specific, fair, and easy to understand.
- Use Margaret's name consistently. Never refer to her as Margaret.

Return ONLY valid JSON. No Markdown fences or additional text.

Use exactly this structure:

{
  "overallSummary": "A short summary of the student's communication.",
  "strengths": [
    "A specific positive behaviour supported by the conversation."
  ],
  "improvements": [
    "A specific area the student could improve."
  ],
  "skills": [
    {
      "key": "empathy",
      "title": "Empathy and understanding",
      "observed": false,
      "reason": "Explain the evidence.",
      "evidence": "A short exact quote from the student's message, or empty string.",
      "suggestion": "A practical improvement suggestion."
    },
    {
      "key": "activeListening",
      "title": "Active listening",
      "observed": false,
      "reason": "Explain the evidence.",
      "evidence": "A short exact quote or empty string.",
      "suggestion": "A practical suggestion."
    },
    {
      "key": "offeringChoices",
      "title": "Offering choices",
      "observed": false,
      "reason": "Explain the evidence.",
      "evidence": "A short exact quote or empty string.",
      "suggestion": "A practical suggestion."
    },
    {
      "key": "consent",
      "title": "Consent and personal choice",
      "observed": false,
      "reason": "Explain the evidence.",
      "evidence": "A short exact quote or empty string.",
      "suggestion": "A practical suggestion."
    },
    {
      "key": "dignity",
      "title": "Privacy and dignity",
      "observed": false,
      "reason": "Explain the evidence.",
      "evidence": "A short exact quote or empty string.",
      "suggestion": "A practical suggestion."
    }
  ],
  "importantReminder": "A short reminder about respecting Margaret's dignity and right to refuse."
}

Include all five skills exactly once.
Choose observed values based only on actual conversation evidence.

CONVERSATION TO ASSESS:

${transcript}
`;


  const response = await ai.models.generateContent({
    model: MODEL,
    contents: [
      {
        role: "user",
        parts: [{ text: assessmentPrompt }],
      },
    ],
    config: {
      temperature: 0.2,
      maxOutputTokens: 1200,
      responseMimeType: "application/json",
    },
  });

  const parsed = parseFeedbackJSON(response.text);

  return normalizeFeedback(parsed);
}

module.exports = {
  getMargaretReply,
  getSessionFeedback,
};