"use client";

import { useState, useRef, FormEvent } from "react";

interface AuditFormProps {
  onSubmit: (url: string) => void;
  isLoading: boolean;
}

const EXAMPLE_URLS = ["stripe.com", "notion.so", "linear.app", "vercel.com"];

export default function AuditForm({ onSubmit, isLoading }: AuditFormProps) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmed = url.trim();
    if (!trimmed) {
      setError("Please enter a website URL to audit.");
      inputRef.current?.focus();
      return;
    }

    onSubmit(trimmed);
  };

  const handleExampleClick = (exampleUrl: string) => {
    setUrl(exampleUrl);
    setError("");
  };

  return (
    <div className="audit-form">
      <form onSubmit={handleSubmit}>
        <div className="audit-form__wrapper">
          <div className="audit-form__input-group">
            <svg
              className="audit-form__icon"
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
            >
              <circle cx="9" cy="9" r="7.5" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M9 1.5C9 1.5 7 5 7 9s2 7.5 2 7.5M9 1.5C9 1.5 11 5 11 9s-2 7.5-2 7.5M1.5 9h15"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <input
              ref={inputRef}
              id="url-input"
              type="text"
              className="audit-form__input"
              placeholder="Enter website URL (e.g. stripe.com)"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError("");
              }}
              disabled={isLoading}
              autoComplete="url"
              spellCheck={false}
            />
          </div>
          <button
            id="btn-audit"
            type="submit"
            className="audit-form__btn"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span className="audit-form__btn-spinner" />
                Analyzing…
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M14 8A6 6 0 112 8a6 6 0 0112 0z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M10.5 8L13 8M13 8l-2-2M13 8l-2 2"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Run Audit
              </>
            )}
          </button>
        </div>

        {error && (
          <p className="audit-form__error" role="alert">
            {error}
          </p>
        )}
      </form>

      {/* Example URLs */}
      {!isLoading && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            marginTop: "0.75rem",
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              fontSize: "0.8rem",
              color: "var(--text-muted)",
            }}
          >
            Try:
          </span>
          {EXAMPLE_URLS.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => handleExampleClick(ex)}
              style={{
                background: "var(--bg-glass)",
                border: "1px solid var(--border-glass)",
                borderRadius: "var(--radius-full)",
                color: "var(--text-secondary)",
                fontSize: "0.78rem",
                padding: "0.2rem 0.65rem",
                cursor: "pointer",
                fontFamily: "var(--font-sans)",
                transition: "all var(--transition-fast)",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.color =
                  "var(--accent-purple-light)";
                (e.currentTarget as HTMLButtonElement).style.borderColor =
                  "var(--border-glow)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.color =
                  "var(--text-secondary)";
                (e.currentTarget as HTMLButtonElement).style.borderColor =
                  "var(--border-glass)";
              }}
            >
              {ex}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
