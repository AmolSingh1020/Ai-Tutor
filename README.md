# Mindbridge — Teach, Don't Tell

Mindbridge is an AI-guided learning companion for programming and school subjects. Learners attempt exercises, receive feedback on their reasoning, use progressive hints, and review worked explanations.

## Current starter library

- Programming: Python, Java and C++
- Mathematics: linear equations
- Science: Physics, Chemistry and Biology
- Social Sciences: History and Geography
- Language: English grammar
- Computer Science: Data Structures and Algorithms

The current set is a starter collection of authored exercises, not a complete school curriculum.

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

Run `npm run dev` for the Vite site. To test the API route locally, run Netlify Dev (`npx netlify dev`) or use Vercel's local development command. The browser calls the shared route `/api/tutor`.

## Deploy

The repository supports both Netlify and Vercel:

- **Netlify:** The `netlify.toml` rewrite sends `/api/tutor` to the Netlify Function.
- **Vercel:** The `api/tutor.js` serverless function serves `/api/tutor` directly.

On whichever host you use, add these under the project's environment variables and make them available to server functions:

- `GEMINI_API_KEY`: your Google Gemini API key.
- `SESSION_SECRET`: a random secret of at least 32 characters.
- `GEMINI_MODEL`: optional; defaults to `gemini-3.8-flash`.

Redeploy after adding or changing environment variables.

## Tutor API

POST to `/api/tutor` with:

```json
{
  "problemId": "py-1",
  "action": "attempt",
  "message": "My explanation or code",
  "sessionToken": null
}
```

Supported actions are `attempt`, `hint`, and `solution`. Send the `sessionToken` returned by each successful request with the next action. Attempts and hints are limited per signed practice session. Worked solutions are stored with the authored exercise on the server.

## Current limitations

- The library is a small starter set, not yet a comprehensive curriculum for every grade and syllabus.
- Gemini evaluates free-text explanations, so its assessment may occasionally need correction.
- Progress is currently held in the browser session; student accounts and persistent cross-device progress are not implemented.
- A production AI response requires a valid Gemini key, a session secret and a working serverless deployment. The tutor endpoint returns actionable configuration errors and logs provider failures without logging credentials.
