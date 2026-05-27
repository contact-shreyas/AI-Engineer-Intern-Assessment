"use client";

import { useState, useEffect, useRef } from "react";
import type { AuditResult } from "@/lib/gemini";
import AuditForm from "@/components/AuditForm";
import AuditResults from "@/components/AuditResults";
import LoadingOverlay from "@/components/LoadingOverlay";

type AppState = "idle" | "loading" | "success" | "error";

export default function HomePage() {
  const [state, setState] = useState<AppState>("idle");
  const [result, setResult] = useState<AuditResult | null>(null);
  const [apiError, setApiError] = useState<string>("");
  const [isRateLimit, setIsRateLimit] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startCountdown = (seconds: number) => {
    setCountdown(seconds);
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, []);

  const handleAudit = async (url: string) => {
    setState("loading");
    setApiError("");
    setIsRateLimit(false);
    setResult(null);

    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();

      if (!res.ok) {
        const errMsg = data.error || "Something went wrong. Please try again.";
        setApiError(errMsg);
        if (res.status === 429) {
          setIsRateLimit(true);
          startCountdown(30);
        }
        setState("error");
        return;
      }

      setResult(data);
      setState("success");
    } catch {
      setApiError("Network error. Please check your connection and try again.");
      setState("error");
    }
  };

  const handleReset = () => {
    setState("idle");
    setResult(null);
    setApiError("");
    setIsRateLimit(false);
    setCountdown(0);
    if (countdownRef.current) clearInterval(countdownRef.current);
  };

  return (
    <main className="app-container">
      {/* ===== HEADER ===== */}
      <header className="header">
        <h1 className="header__title">AI Website Auditor</h1>
        <p className="header__subtitle">
          Get an instant, AI-powered audit of any website across SEO, UX,
          Content, Performance &amp; Security.
        </p>
      </header>

      {/* ===== FORM ===== */}
      {state !== "success" && (
        <AuditForm onSubmit={handleAudit} isLoading={state === "loading"} />
      )}

      {/* ===== LOADING ===== */}
      {state === "loading" && <LoadingOverlay />}

      {/* ===== ERROR ===== */}
      {state === "error" && (
        <div
          style={{
            padding: "1.5rem",
            background: isRateLimit
              ? "rgba(245, 158, 11, 0.08)"
              : "rgba(239, 68, 68, 0.08)",
            border: `1px solid ${isRateLimit ? "rgba(245,158,11,0.25)" : "rgba(239,68,68,0.2)"}`,
            borderRadius: "var(--radius-lg)",
            marginBottom: "1.5rem",
            animation: "fadeInUp 0.3s ease-out",
          }}
          role="alert"
        >
          <p
            style={{
              color: isRateLimit ? "#fcd34d" : "#fca5a5",
              fontWeight: 600,
              marginBottom: "0.4rem",
              fontSize: "0.95rem",
            }}
          >
            {isRateLimit ? "⏳ Rate Limit Reached" : "⚠️ Audit Failed"}
          </p>
          <p
            style={{
              color: isRateLimit ? "#fbbf24" : "#f87171",
              fontSize: "0.875rem",
              lineHeight: 1.6,
            }}
          >
            {apiError}
          </p>
          {isRateLimit && countdown > 0 && (
            <p
              style={{
                marginTop: "0.5rem",
                fontSize: "0.8rem",
                color: "var(--text-muted)",
              }}
            >
              Auto-retry available in{" "}
              <span style={{ color: "#fcd34d", fontWeight: 700 }}>
                {countdown}s
              </span>
            </p>
          )}
          <button
            id="btn-retry"
            onClick={handleReset}
            disabled={isRateLimit && countdown > 0}
            style={{
              marginTop: "1rem",
              padding: "0.5rem 1.25rem",
              background: isRateLimit
                ? "rgba(245,158,11,0.15)"
                : "rgba(239, 68, 68, 0.15)",
              border: `1px solid ${isRateLimit ? "rgba(245,158,11,0.3)" : "rgba(239,68,68,0.3)"}`,
              borderRadius: "var(--radius-sm)",
              color: isRateLimit ? "#fcd34d" : "#fca5a5",
              fontSize: "0.85rem",
              fontFamily: "var(--font-sans)",
              cursor: isRateLimit && countdown > 0 ? "not-allowed" : "pointer",
              opacity: isRateLimit && countdown > 0 ? 0.5 : 1,
              transition: "opacity 0.2s",
            }}
          >
            {isRateLimit && countdown > 0 ? `Wait ${countdown}s…` : "Try Again"}
          </button>
        </div>
      )}

      {/* ===== RESULTS ===== */}
      {state === "success" && result && (
        <AuditResults result={result} onReset={handleReset} />
      )}

      {/* ===== FEATURE HINTS (idle only) ===== */}
      {state === "idle" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "0.75rem",
            animation: "fadeInUp 0.6s ease-out 0.3s both",
          }}
        >
          {[
            { icon: "🔍", label: "SEO Analysis", desc: "Title, meta, headings & more" },
            { icon: "🎨", label: "UX & Design", desc: "Accessibility & hierarchy" },
            { icon: "✍️", label: "Content Quality", desc: "Depth, clarity & CTAs" },
            { icon: "⚡", label: "Performance", desc: "Scripts, assets & DOM" },
            { icon: "🔒", label: "Security", desc: "HTTPS, headers & risks" },
          ].map((feature) => (
            <div
              key={feature.label}
              style={{
                padding: "1.25rem",
                background: "var(--bg-card)",
                border: "1px solid var(--border-glass)",
                borderRadius: "var(--radius-lg)",
                textAlign: "center",
                backdropFilter: "blur(20px)",
              }}
            >
              <div style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>
                {feature.icon}
              </div>
              <div
                style={{
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  color: "var(--text-primary)",
                  marginBottom: "0.25rem",
                }}
              >
                {feature.label}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                {feature.desc}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ===== FOOTER ===== */}
      <footer className="footer">
        <p>
          Built with Next.js &amp; Google Gemini ·{" "}
          <a
            href="https://github.com/contact-shreyas/AI-Engineer-Intern-Assessment"
            target="_blank"
            rel="noopener noreferrer"
          >
            View on GitHub
          </a>
        </p>
      </footer>
    </main>
  );
}
