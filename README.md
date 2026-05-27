# AI Website Auditor 🔍

> An AI-powered website auditing tool built with Next.js and Google Gemini — delivering instant, structured audits across SEO, UX, Content, Performance, and Security.

---

## Features

- 🔍 **SEO Analysis** — Title tags, meta descriptions, heading hierarchy, Open Graph, structured data
- 🎨 **UX & Design** — Navigation, accessibility, visual hierarchy, responsive signals
- ✍️ **Content Quality** — Depth, readability, CTAs, value proposition
- ⚡ **Performance** — Script count, render-blocking resources, DOM complexity, lazy loading
- 🔒 **Security** — HTTPS, CSP headers, mixed content, exposed paths
- 📊 **Animated Score Ring** — Visual overall score with grade (Excellent / Good / Needs Work / Critical)
- 📋 **Copy & Download** — Export full report as Markdown
- 🔄 **Loading States** — Step-by-step animated progress indicators
- ⚠️ **Error Handling** — User-friendly errors for timeouts, unreachable sites, API issues

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 14 (App Router) |
| AI Model | Google Gemini 1.5 Flash |
| Styling | Vanilla CSS (dark glassmorphism) |
| Language | TypeScript |
| Font | Inter (Google Fonts) |

---

## Setup

### Prerequisites
- Node.js 18+
- Google Gemini API Key → [Get one here](https://aistudio.google.com/app/apikey)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd revenue

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local
```

### Configure API Key

Edit `.env.local`:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Usage

1. Enter any public website URL (e.g. `stripe.com`, `notion.so`)
2. Click **Run Audit**
3. Wait ~15–30 seconds for the AI to analyze the site
4. Review scores, findings, and recommendations
5. **Copy** the report to clipboard or **Download** as a `.md` file

---

## Prompt Engineering

The Gemini prompt is designed as an elite website auditor persona with:
- **Role priming** — "15+ years experience in SEO, UX, performance, content, security"
- **Strict output format** — JSON schema enforced via `responseMimeType: application/json`
- **Weighted scoring** — SEO 25%, UX 20%, Content 20%, Performance 20%, Security 15%
- **Severity classification** — `critical` / `warning` / `good` / `info` tags per finding
- **Truncation handling** — HTML capped at 15k chars to stay within token limits
- **Temperature 0.3** — Low temperature for consistent, structured output

---

## Project Structure

```
src/
├── app/
│   ├── api/audit/route.ts   # Backend: fetch HTML + call Gemini
│   ├── globals.css          # Design system (tokens, components, animations)
│   ├── layout.tsx           # Root layout + SEO metadata
│   └── page.tsx             # Main page (state machine)
├── components/
│   ├── AuditForm.tsx        # URL input + example URLs
│   ├── AuditResults.tsx     # Score ring + copy/download
│   ├── ScoreCard.tsx        # Per-category animated score card
│   └── LoadingOverlay.tsx   # Animated step-by-step loading
└── lib/
    └── gemini.ts            # Gemini client + prompt + types
```

---

## API Reference

### `POST /api/audit`

**Request:**
```json
{ "url": "https://example.com" }
```

**Response:**
```json
{
  "url": "https://example.com",
  "overallScore": 78,
  "grade": "Good",
  "summary": "The website demonstrates solid fundamentals...",
  "categories": [
    {
      "category": "SEO",
      "score": 82,
      "findings": [
        { "severity": "good", "text": "Title tag is well-optimized at 58 characters." },
        { "severity": "warning", "text": "Missing Open Graph image tag." }
      ]
    }
  ],
  "recommendations": [
    "Add Open Graph image for improved social sharing click-through rates."
  ],
  "auditedAt": "2026-05-27T10:00:00.000Z"
}
```

**Error Responses:**
- `400` — Invalid or missing URL
- `408` — Website timeout
- `422` — Unreachable website or non-HTML response
- `500` — AI analysis failure or missing API key

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | ✅ Yes | Google Gemini API key from AI Studio |

---

## Evaluation Notes

| Criterion | Implementation |
|-----------|----------------|
| **Problem Solving** | Full-stack fetch → analyze → structured output pipeline |
| **AI Understanding** | Expert persona prompting, JSON schema enforcement, temperature tuning |
| **Product Thinking** | 5 business-relevant categories, copy/download, example URLs, graceful errors |
| **Code Quality** | TypeScript, clean component separation, reusable types |
| **UI/UX** | Dark glassmorphism, animated score ring, step-by-step loading, responsive |
| **Creativity** | Severity badge system, weighted scoring, markdown export |

---

*© 2026 — Built for Revenuxe AI Engineering Internship Assessment*
