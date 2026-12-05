# Mindbridge — AI Learning Companion

**Teach, Don't Tell.** A guided AI learning prototype that helps students reason through a Binary Search exercise instead of immediately handing over the answer.

## Features
- React + Vite responsive learning interface
- Netlify serverless tutor endpoint powered by Google Gemini
- Application-controlled three-turn flow and two-hint maximum
- Progressive hints, clarification, and worked-solution reveal
- HMAC-signed session state and rule-based fallback

## Setup
Requires Node.js 18.18+ and npm.

```bash
npm install
cp .env.example .env
```
Set `GEMINI_API_KEY` and a random `SESSION_SECRET` of at least 32 characters in `.env`. Keep the key server-side; never use a `VITE_` prefix.

```bash
npm run dev
```
Open the local URL printed by Netlify Dev (normally http://localhost:8888).

## Test and build
```bash
npm test
npm run build
```

## Deploy to Netlify
Import this repository into Netlify. It reads `netlify.toml` automatically. Add `GEMINI_API_KEY`, `GEMINI_MODEL`, and `SESSION_SECRET` as Netlify environment variables, then deploy.

## Learning exercise
Array: [3, 8, 12, 17, 23, 31, 38, 42, 56], target: 31. Expected midpoint indices: 4, 6, 5. Target is found at index 5 after three inspections.

## Limitations
This is a hackathon prototype with one fixed Binary Search problem and English-language tutoring. Gemini evaluation is probabilistic and the hint filter is not a complete semantic guarantee.