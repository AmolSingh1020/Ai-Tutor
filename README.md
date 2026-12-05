# Mindbridge — Teach, Don't Tell

Mindbridge is an AI-guided learning companion for programming and school subjects. Learners attempt exercises, receive feedback on their reasoning, use progressive hints, and review worked explanations. The floating mascot opens an 80%-viewport guided study room for students' own questions, code and errors. It coaches each attempt with hints and reveals a worked solution after three unsuccessful attempts.

## Current starter library

- Programming: Python, Java and C++
- Mathematics: linear equations
- Science: Physics, Chemistry and Biology
- Social Sciences: History and Geography
- Language: English grammar
- Computer Science: Data Structures and Algorithms
- Dedicated Binary Search track: 10 exercises covering sorted input, midpoint calculation, range updates, tracing, missing targets, duplicates, complexity and boundary debugging

The current set contains 130 authored starter exercises across 13 learning areas; it is not a complete school curriculum.

## Local setup

Requires Node.js 20+ and npm.

```bash
npm install
cp .env.example .env
```

Add these values to `.env`:

```text
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=gemini-3.8-flash
SESSION_SECRET=replace_with_a_random_secret_at_least_32_characters
```

Never put the Gemini key in browser code or use a `VITE_` prefix. Never commit your real `.env` file.

Run `npm run dev` for the Vite site. To test serverless API routes locally, use Vercel's local development command (`vercel dev`) or Netlify Dev (`npx netlify dev`). The browser calls `/api/tutor` for fixed exercises and `/api/mentor` for the mascot helper.

## Deploy

The repository supports both Netlify and Vercel:

- **Netlify:** The `netlify.toml` rewrite sends `/api/tutor` to the Netlify Function. Configure `/api/mentor` using a Netlify Function if deploying there.
- **Vercel:** The `api/tutor.js` and `api/mentor.js` serverless functions handle the respective routes.

On whichever host you use, add these environment variables for server functions:

- `GEMINI_API_KEY`: your Google Gemini API key.
- `SESSION_SECRET`: a random secret of at least 32 characters.
- `GEMINI_MODEL`: optional; defaults to `gemini-3.8-flash` for the fixed-exercise tutor.\n- `GEMINI_MENTOR_MODEL`: optional; defaults to `gemini-3.5-flash-lite` for quicker mascot responses. The mascot automatically falls back to `gemini-3.8-flash` when the primary model has a retryable availability failure.

Redeploy after adding or changing environment variables.

## Fixed exercise tutor API

POST to `/api/tutor` with a `problemId`, `action`, learner `message`, and the previous `sessionToken`. Supported actions are `attempt`, `hint`, and `solution`.

## Mascot study buddy

The mascot opens a guided study room with two modes. Tutor hints are deliberately short: Solve mode gives one specific clue and one next action (normally no more than 25 words); Analyse mode gives compact strengths, issues and one suggested improvement. Only the final worked-solution review may be longer:

- **Solve the Question:** Start with a hint, then submit attempts. The tutor gives progressive hints and reveals a worked solution after three unsuccessful attempts.
- **Analyse the Answer:** Submit the original question and your completed answer or code. The tutor checks correctness, identifies what is right, points out the first important error or omission, and suggests a specific improvement. You can submit revised versions for re-analysis.

Start a conversation with `POST /api/mentor` using `action: "start"`, `mode: "solve" | "analyse"`, a `subject`, and the student's own `question`. In analyse mode, `work` is required and contains the submitted answer. In solve mode, `work` is optional and may contain an initial attempt.

Continue with `action: "attempt"`, the same `mode`, the learner's latest work in `work`, and the returned `sessionToken`. The server tracks three attempts or answer versions. A correct submission can finish the session early; a third unsuccessful version triggers a worked-solution review, which is not recorded as an independently solved question. Binary Search has dedicated checks for sorted input, midpoint calculations, boundary updates, tracing, termination, and off-by-one errors.

## Current limitations

- The library is a starter set, not a comprehensive curriculum for every grade or syllabus.
- Gemini evaluates free-text explanations, so its assessment may occasionally need correction.
- Progress is currently held in the browser session; student accounts and persistent cross-device progress are not implemented.
- A production AI response requires a valid Gemini key, a session secret and a working serverless deployment.