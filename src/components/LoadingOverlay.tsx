"use client";

import { useState, useEffect, useRef } from "react";

const LOADING_STEPS = [
  "Fetching website content",
  "Analyzing HTML structure",
  "Running SEO evaluation",
  "Assessing UX & accessibility",
  "Evaluating content quality",
  "Checking performance signals",
  "Auditing security posture",
  "Generating report",
];

export default function LoadingOverlay() {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < LOADING_STEPS.length - 1) {
          setCompletedSteps((c) => [...c, prev]);
          return prev + 1;
        }
        return prev;
      });
    }, 2000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="loading-overlay">
      <div className="loading__card">
        <div className="loading__orb-container">
          <div className="loading__orb" />
          <div className="loading__orb-ring" />
        </div>
        <p className="loading__title">Analyzing your website</p>
        <p className="loading__subtitle">
          AI is running a comprehensive audit…
        </p>

        <div className="loading__steps">
          {LOADING_STEPS.map((step, i) => {
            const isDone = completedSteps.includes(i);
            const isActive = i === currentStep;
            return (
              <div
                key={step}
                className={`loading__step${isActive ? " loading__step--active" : ""}${isDone ? " loading__step--done" : ""}`}
              >
                <span className="loading__step-icon">
                  {isDone ? (
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path
                        d="M2.5 7L5.5 10L11.5 4"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : isActive ? (
                    <span
                      className="loading__step-dot"
                      style={{ animation: "pulse 1.5s ease-in-out infinite" }}
                    />
                  ) : (
                    <span className="loading__step-dot" style={{ opacity: 0.3 }} />
                  )}
                </span>
                {step}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
