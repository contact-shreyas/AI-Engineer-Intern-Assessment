import { NextRequest, NextResponse } from "next/server";
import { auditWebsite } from "@/lib/gemini";

function isValidUrl(urlString: string): boolean {
  try {
    const url = new URL(urlString);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function normalizeUrl(url: string): string {
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    return "https://" + url;
  }
  return url;
}

function getAiErrorMessage(err: unknown): { message: string; status: number } {
  let msg = "";
  let status = 500;

  if (err instanceof Error) {
    msg = err.message;
  } else if (typeof err === "object" && err !== null) {
    const errObj = err as Record<string, unknown>;
    msg = String(errObj.message || errObj.statusText || "");
    if (typeof errObj.status === "number") {
      status = errObj.status;
    }
  } else {
    msg = String(err || "");
  }

  const lowercaseMsg = msg.toLowerCase();

  if (lowercaseMsg.includes("gemini_api_key") || lowercaseMsg.includes("not set")) {
    return {
      message: "API key not configured. Add GEMINI_API_KEY to your .env.local file.",
      status: 500,
    };
  }
  if (lowercaseMsg.includes("api_key_invalid") || lowercaseMsg.includes("not valid") || lowercaseMsg.includes("invalid api key")) {
    return {
      message: "Invalid Gemini API key. Please check your GEMINI_API_KEY value.",
      status: 500,
    };
  }
  if (
    lowercaseMsg.includes("429") ||
    lowercaseMsg.includes("too many requests") ||
    lowercaseMsg.includes("resource_exhausted") ||
    lowercaseMsg.includes("quota") ||
    status === 429
  ) {
    return {
      message:
        "Gemini API rate limit reached (free tier). Please wait 30 seconds and try again.",
      status: 429,
    };
  }
  if (
    lowercaseMsg.includes("503") ||
    lowercaseMsg.includes("service unavailable") ||
    lowercaseMsg.includes("high demand") ||
    status === 503
  ) {
    return {
      message:
        "Gemini API is temporarily overloaded due to high demand. Please try again in a few seconds.",
      status: 503,
    };
  }
  if (lowercaseMsg.includes("404") || lowercaseMsg.includes("not found")) {
    return {
      message: "Gemini model unavailable. Please check your API key permissions.",
      status: 500,
    };
  }
  if (lowercaseMsg.includes("parse") || lowercaseMsg.includes("json")) {
    return {
      message: "AI returned an unexpected response format. Please try again.",
      status: 500,
    };
  }

  return { message: msg || "AI analysis failed. Please try again in a moment.", status };
}

export async function POST(request: NextRequest) {
  let url: string = "";

  try {
    const body = await request.json();
    url = normalizeUrl((body.url || "").trim());

    if (!url || !isValidUrl(url)) {
      return NextResponse.json(
        { error: "Please provide a valid website URL (e.g. https://stripe.com)" },
        { status: 400 }
      );
    }
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  // Fetch the website HTML
  let htmlContent: string;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,*/*;q=0.9",
        "Accept-Language": "en-US,en;q=0.9",
        "Cache-Control": "no-cache",
      },
    });
    clearTimeout(timeout);

    if (!response.ok) {
      return NextResponse.json(
        {
          error: `Website returned HTTP ${response.status}. Make sure the URL is publicly accessible (not behind login or firewall).`,
        },
        { status: 422 }
      );
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("html")) {
      return NextResponse.json(
        { error: "URL does not return an HTML page. Please enter a website URL." },
        { status: 422 }
      );
    }

    htmlContent = await response.text();

    if (!htmlContent || htmlContent.trim().length < 50) {
      return NextResponse.json(
        { error: "Website returned an empty page. Please try a different URL." },
        { status: 422 }
      );
    }
  } catch (fetchError: unknown) {
    if (fetchError instanceof Error && fetchError.name === "AbortError") {
      return NextResponse.json(
        { error: "Website timed out after 15s. It may be slow or blocking requests." },
        { status: 408 }
      );
    }
    return NextResponse.json(
      {
        error:
          "Could not reach the website. It may be blocking automated access, require login, or be offline. Try a public URL like stripe.com.",
      },
      { status: 422 }
    );
  }

  // Run the AI audit
  try {
    const auditResult = await auditWebsite(url, htmlContent);
    return NextResponse.json(auditResult);
  } catch (aiError: unknown) {
    console.error("AI audit error:", aiError);
    const { message, status } = getAiErrorMessage(aiError);
    return NextResponse.json({ error: message }, { status });
  }
}
