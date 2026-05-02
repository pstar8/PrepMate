# Candid 🎙️
**AI-powered interview coaching — record, transcribe, and get real feedback in seconds.**

Candid lets you record yourself answering interview questions directly in the browser. It sends your audio through an automated pipeline that transcribes your speech, analyses it with Claude, and returns structured feedback on your clarity, filler word usage, and delivery — all without leaving the page.

---

## How It Works

```
Browser (mic recording)
    → n8n Webhook
    → Groq Whisper (transcription)
    → Claude API (feedback analysis)
    → Google Sheets (session logging)
    → Respond to Webhook
    → Frontend (renders feedback)
```

---

## Stack

| Layer | Tool |
|---|---|
| Frontend | Vanilla HTML, CSS, JavaScript |
| Automation | n8n (self-hosted / cloud) |
| Transcription | Groq Whisper (`whisper-large-v3`) |
| AI Feedback | Anthropic Claude API |
| Session Logging | Google Sheets |
| Deployment | Vercel |

---

## Features

- **In-browser recording** — no file uploads, no installs. Uses the native MediaRecorder API.
- **Live timer + waveform animation** while recording
- **Structured feedback** — filler word counts, clarity rating, and improvement suggestions
- **Transcript display** — see exactly what was transcribed alongside the feedback
- **Session logging** — every session is stored in Google Sheets with a timestamp
- **Glass-morphism UI** — Figtree + Cormorant Garamond typography, cream/lavender/blush palette

---

## Project Structure

```
candid/
├── index.html       # Main UI
├── script.js        # Recording logic, webhook call, feedback rendering
├── style.css        # All styling
└── README.md
```

---

## n8n Workflow Setup

The backend is an n8n workflow with the following nodes in order:

1. **Webhook** — receives the audio file via POST (`multipart/form-data`, field name: `data`). Set Respond Mode to *Using Respond to Webhook Node*. Enable CORS in the node settings.
2. **Transcribe Request** — HTTP Request node POSTing to Groq's transcription endpoint (`https://api.groq.com/openai/v1/audio/transcriptions`). Model: `whisper-large-v3`. Auth via `Authorization: Bearer` header.
3. **Claude Request** — HTTP Request node POSTing to the Anthropic API. Passes the transcript and returns feedback with filler word counts, clarity ratings, and suggestions.
4. **Feedback Report** — Edit Fields node that formats the transcript and feedback into a clean report object.
5. **Append Row in Sheet** — Google Sheets node that logs Transcript, Feedback, and Timestamp per session.
6. **Respond to Webhook** — returns the feedback JSON back to the frontend.

> **Important:** Make sure the workflow is set to **Published** (active) in n8n before testing from the frontend. Use the **Production URL** from the Webhook node, not the test URL.

---

## Environment & Keys Needed

| Service | Where to get it |
|---|---|
| Groq API Key | [console.groq.com](https://console.groq.com) — free tier available |
| Anthropic API Key | [console.anthropic.com](https://console.anthropic.com) |
| Google Sheets | Connect via n8n's built-in Google Sheets OAuth |

---

## Running Locally

No build step needed. Just open `index.html` in a browser — or serve it with any static server:

```bash
npx serve .
```

Make sure the `WEBHOOK_URL` constant at the top of `script.js` points to your n8n production webhook URL.

---

## Deploying to Vercel

1. Push the project to a GitHub repo
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. No build configuration needed — Vercel will detect it as a static site
4. Deploy

---

## Known Gotchas

- **Test URL vs Production URL** — n8n gives every webhook two URLs. The test URL only works when you're manually running in the editor. Always use the production URL in your frontend.
- **Pinned data in n8n** — if any node has pinned test data, it will skip real execution during testing. Always unpin before doing end-to-end tests.
- **CORS** — browsers enforce CORS, Postman doesn't. Enable Allowed Origins in the Webhook node settings if your frontend is on a different domain.
- **Groq model name** — Groq uses `whisper-large-v3`, not `whisper-1` (that's OpenAI's naming).

---

## Built By

**Dara** — [royaldara.app.n8n.cloud](https://royaldara.app.n8n.cloud)

Built as part of a personal project exploring AI tooling for career development.
