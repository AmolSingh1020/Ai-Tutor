# Mindbridge — AI Learning Companion

**Teach, Don't Tell.** A guided AI learning prototype that helps students reason through a Binary Search exercise instead of immediately handing over the answer.

## Features
- Responsive React + Vite interface
- Netlify serverless tutor endpoint powered by Google Gemini
- Application-controlled three-turn learning flow and progressive hints
- HMAC-signed session state and rule-based fallback

## Setup
Requires Node.js 18.18+ and npm.

```bash
npm install
cp .env.example .env
```
Add `GEMINI_API_KEY` and a random `SESSION_SECRET` of at least 32 characters to `.env`. Never expose the Gemini key in browser code or use a `VITE_` prefix.

```bash
npm run dev
```
Open the local URL printed by Netlify Dev (normally http://localhost:8888).

## Deploy
Import this repository into Netlify and set `GEMINI_API_KEY`, `GEMINI_MODEL`, and `SESSION_SECRET` in site environment variables. The included `netlify.toml` configures the build and function directories.

## Demo problem
Array `[3, 8, 12, 17, 23, 31, 38, 42, 56]`, target `31`. Expected midpoint indices are 4, 6, 5; target index 5 after three inspections.

## Prototype limitations
One fixed Binary Search problem, English-only tutoring, and no persistent learner history. AI evaluation is probabilistic; backend code owns the turn/hint limits.