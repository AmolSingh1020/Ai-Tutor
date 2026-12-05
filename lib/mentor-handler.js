import { initialState, validateState } from "./flow.js";
import { signState, verifyState } from "./security.js";
import { askGemini } from "./tutor-handler.js";

const MAX_MENTOR_TURNS = 12;

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

function mentorPrompt({ subject, topic, question, work, history }) {
  return [
    "MODE: PERSONAL STUDY COACH — NOT AN ANSWER GENERATOR.",
    "SUBJECT: " + subject,
    "TOPIC (if supplied): " + (topic || "Not specified"),
    "THE LEARNER'S OWN QUESTION OR BLOCKER: " + JSON.stringify(question),
    "WHAT THE LEARNER HAS TRIED, THEIR CODE, WORK OR ERROR (may be empty): " + JSON.stringify(work || "Not supplied"),
    "RECENT CONVERSATION: " + JSON.stringify(history.slice(-10)),
    "First identify what the student is trying to do and what they are stuck on. If the information is insufficient, ask one focused clarifying question.",
    "If they supplied code or an error, explain the likely concept or category of mistake and point them to the next line, condition, variable, formula or idea to inspect. Do not rewrite their whole program.",
    "If they supplied a school exercise, help them identify the relevant concept, formula, evidence or first step. Do not calculate or write the complete answer for them.",
    "Give at most one small, actionable hint per reply. You may explain the underlying concept in a short paragraph, but do not finish the student's task.",
    "Never provide the final numeric answer, a complete solved exercise, a completed essay, a full corrected program, or a copy-ready solution—even if the learner asks for it. Instead, explain the next step and invite them to try it.",
    "If the learner's attempt is partly correct, acknowledge the correct part and focus on one missing piece. If it is wrong, be kind and describe one thing to check next.",
    "Use age-appropriate, encouraging language. Do not shame the learner. Avoid generic praise; make the feedback specific to their question.",
    "Respond in at most 120 words, unless a brief concept explanation needs slightly more.",
    "OUTPUT FORMAT: Return only one valid JSON object with exactly these string fields: classification (one of correct, partially_correct, incorrect, needs_clarification), message (your hint or guiding question), misconception (short concept label or an empty string). Do not wrap JSON in markdown."
  ].join("\n\n");
}

export async function handleMentorRequest(request) {
  if (request.method !== "POST") {
    return json(405, { error: "Method not allowed." });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: "The request body must be valid JSON." });
  }

  const question = typeof body.question === "string" ? body.question.trim().slice(0, 1600) : "";
  const work = typeof body.work === "string" ? body.work.trim().slice(0, 3500) : "";
  const subject = typeof body.subject === "string" ? body.subject.trim().slice(0, 70) : "General";
  const topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 100) : "";

  if (!question) {
    return json(400, { error: "Tell the study buddy what you're stuck on first." });
  }

  const secret = process.env.SESSION_SECRET || "";
  if (secret.length < 32) {
    return json(503, {
      error: "The tutor session secret is not configured. Add SESSION_SECRET to your hosting environment and redeploy."
    });
  }

  let state;
  try {
    state = body.sessionToken
      ? verifyState(body.sessionToken, secret)
      : initialState();
    if (!validateState(state)) {
      return json(400, { error: "This help session is invalid. Close the helper and start a new one." });
    }
  } catch {
    return json(400, { error: "This help session is invalid. Close the helper and start a new one." });
  }

  if (state.problemId && state.problemId !== "mentor") {
    return json(409, { error: "This session belongs to a practice exercise. Start a fresh mascot help conversation." });
  }
  if (state.status === "complete" || state.turnCount >= MAX_MENTOR_TURNS) {
    return json(429, { error: "This help conversation has reached its turn limit. Start a new conversation to keep practising." });
  }

  const apiKey = process.env.GEMINI_API_KEY || "";
  if (!apiKey) {
    return json(503, {
      error: "The AI helper is not configured yet. Add GEMINI_API_KEY to your hosting environment and redeploy."
    });
  }

  state.problemId = "mentor";
  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";

  try {
    const result = await askGemini({
      apiKey,
      model,
      prompt: mentorPrompt({
        subject,
        topic,
        question,
        work,
        history: state.history
      })
    });

    state.turnCount += 1;
    state.history = [
      ...state.history,
      { learner: question, work, subject, tutor: result.message, classification: result.classification }
    ].slice(-24);

    return json(200, {
      message: result.message,
      classification: result.classification,
      misconception: result.misconception,
      turnsUsed: state.turnCount,
      modelUsed: result.modelUsed,
      sessionToken: signState(state, secret)
    });
  } catch (error) {
    console.error("Mindbridge mascot mentor request failed", {
      model,
      fallbackModel: error?.fallbackModel || null,
      providerStatus: error?.providerStatus || null,
      errorName: error?.name || "Error",
      message: error?.providerMessage || error?.message || "Unknown error"
    });

    if (error?.name === "TimeoutError") {
      return json(504, { error: "The AI helper took too long to respond. Please try again." });
    }
    if (error?.providerStatus === 429) {
      return json(429, { error: "Gemini is rate-limiting this project. Check the API quota or try again shortly." });
    }
    if (error?.providerStatus === 401 || error?.providerStatus === 403) {
      return json(503, { error: "Gemini rejected the API key. Check that the key is active and the Gemini API is enabled." });
    }
    if (error?.providerStatus === 404) {
      return json(503, { error: "The configured Gemini model was not found. Check GEMINI_MODEL in your hosting environment." });
    }
    if (error?.providerStatus >= 500) {
      return json(502, { error: "Gemini is temporarily unavailable. Please try again shortly." });
    }
    return json(502, { error: "The helper could not process this message. Please try again." });
  }
}
