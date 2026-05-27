import { GoogleGenerativeAI } from "@google/generative-ai";

export interface AuditFinding {
  severity: "critical" | "warning" | "good" | "info";
  text: string;
}

export interface CategoryResult {
  category: string;
  score: number;
  findings: AuditFinding[];
}

export interface AuditResult {
  url: string;
  overallScore: number;
  grade: string;
  summary: string;
  categories: CategoryResult[];
  recommendations: string[];
  auditedAt: string;
}

// Compact prompt to minimise input tokens on the free tier
const AUDIT_PROMPT = `You are an expert website auditor. Analyze the HTML of the given URL across 5 categories and return ONLY a valid JSON object — no markdown, no explanation.

Categories & weights:
1. SEO (25%) — title, meta description, h1-h6, alt text, OG tags, canonical
2. UX & Design (20%) — navigation, ARIA, CTA clarity, layout, responsiveness
3. Content Quality (20%) — depth, readability, value proposition, CTAs
4. Performance (20%) — script/stylesheet count, lazy loading, DOM size, inline JS/CSS
5. Security (15%) — HTTPS, CSP hints, mixed content, form targets, exposed paths

Scoring: 90-100 Excellent | 70-89 Good | 50-69 Needs Work | 0-49 Critical
Overall = weighted average of all 5 category scores.

Return ONLY this JSON (no extra text):
{
  "overallScore": <0-100>,
  "grade": "<Excellent|Good|Needs Work|Critical>",
  "summary": "<2-3 sentence assessment>",
  "categories": [
    {
      "category": "<name>",
      "score": <0-100>,
      "findings": [
        { "severity": "<critical|warning|good|info>", "text": "<concise finding>" }
      ]
    }
  ],
  "recommendations": ["<actionable recommendation>"]
}

Rules: 3-5 findings per category, 5-7 recommendations ordered by impact. Be specific about actual elements in the HTML.`;

export async function auditWebsite(
  url: string,
  htmlContent: string
): Promise<AuditResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 8192,
      responseMimeType: "application/json",
    },
  });

  // Strip script/style content to cut tokens dramatically, keep structure
  const stripped = htmlContent
    .replace(/<script[\s\S]*?<\/script>/gi, "<script>[removed]</script>")
    .replace(/<style[\s\S]*?<\/style>/gi, "<style>[removed]</style>")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  // Hard cap at 8k chars
  const truncatedHtml =
    stripped.length > 8000
      ? stripped.substring(0, 8000) + "<!-- [truncated] -->"
      : stripped;

  const userMessage = `URL: ${url}\n\nHTML:\n${truncatedHtml}`;

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  let result;
  let attempts = 0;
  const maxAttempts = 3;
  let backoffMs = 2000;

  while (attempts < maxAttempts) {
    try {
      result = await model.generateContent([AUDIT_PROMPT, userMessage]);
      break;
    } catch (err: unknown) {
      attempts++;
      const errMsg = err instanceof Error ? err.message : String(err || "");
      const isTransient =
        errMsg.includes("503") ||
        errMsg.includes("Service Unavailable") ||
        errMsg.includes("429") ||
        errMsg.includes("Too Many Requests") ||
        errMsg.includes("RESOURCE_EXHAUSTED") ||
        errMsg.includes("quota");

      if (isTransient && attempts < maxAttempts) {
        console.warn(`Transient Gemini error: "${errMsg}". Retrying in ${backoffMs}ms (attempt ${attempts}/${maxAttempts})...`);
        await sleep(backoffMs);
        backoffMs *= 2;
      } else {
        throw err;
      }
    }
  }

  if (!result) {
    throw new Error("Failed to get response from Gemini AI after retries.");
  }

  const response = result.response;
  const text = response.text();

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(text);
  } catch {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      parsed = JSON.parse(jsonMatch[0]);
    } else {
      throw new Error("Failed to parse AI response as JSON");
    }
  }

  return {
    url,
    overallScore: parsed.overallScore as number,
    grade: parsed.grade as string,
    summary: parsed.summary as string,
    categories: parsed.categories as CategoryResult[],
    recommendations: parsed.recommendations as string[],
    auditedAt: new Date().toISOString(),
  };
}
