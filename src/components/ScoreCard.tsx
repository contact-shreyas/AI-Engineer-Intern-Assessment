"use client";

import { useEffect, useRef } from "react";
import type { CategoryResult } from "@/lib/gemini";

interface ScoreCardProps {
  data: CategoryResult;
  index: number;
}

const CATEGORY_META: Record<string, { icon: string; key: string }> = {
  SEO: { icon: "🔍", key: "seo" },
  "UX & Design": { icon: "🎨", key: "ux" },
  "Content Quality": { icon: "✍️", key: "content" },
  Performance: { icon: "⚡", key: "performance" },
  Security: { icon: "🔒", key: "security" },
};

function getScoreTier(score: number): "high" | "mid" | "low" {
  if (score >= 75) return "high";
  if (score >= 50) return "mid";
  return "low";
}

export default function ScoreCard({ data, index }: ScoreCardProps) {
  const barRef = useRef<HTMLDivElement>(null);
  const tier = getScoreTier(data.score);
  const meta = CATEGORY_META[data.category] || { icon: "📊", key: "seo" };

  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    // Delay so CSS transition fires after mount
    const t = setTimeout(() => {
      el.style.width = `${data.score}%`;
    }, 100 + index * 80);
    return () => clearTimeout(t);
  }, [data.score, index]);

  return (
    <div
      className="score-card"
      style={{ animationDelay: `${0.1 + index * 0.08}s` }}
    >
      <div className="score-card__header">
        <div className="score-card__title-group">
          <div className={`score-card__icon score-card__icon--${meta.key}`}>
            {meta.icon}
          </div>
          <span className="score-card__title">{data.category}</span>
        </div>
        <span className={`score-card__score score-card__score--${tier}`}>
          {data.score}
        </span>
      </div>

      <div className="score-card__bar">
        <div
          ref={barRef}
          className={`score-card__bar-fill score-card__bar-fill--${tier}`}
          style={{ width: "0%" }}
        />
      </div>

      <div className="score-card__findings">
        {data.findings.map((finding, i) => (
          <div key={i} className="finding">
            <span className={`finding__tag finding__tag--${finding.severity}`}>
              {finding.severity}
            </span>
            <span>{finding.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
