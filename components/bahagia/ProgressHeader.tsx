"use client";

import { TOTAL_STEPS } from "@/lib/bahagia-constants";
import type { ProgressMeta } from "@/types/bahagia";

interface ProgressHeaderProps {
  progressMeta: ProgressMeta;
  onBack: () => void;
}

export function ProgressHeader({ progressMeta, onBack }: ProgressHeaderProps) {
  if (!progressMeta.visible) return null;

  return (
    <div id="progressShell" className="progress-shell">
      <div className="progress-row">
        <div id="stepIcon" className="step-icon">
          {progressMeta.icon === "person" && (
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
              <circle cx="12" cy="4" r="2.6" />
              <path d="M9.4 8h5.2a1.4 1.4 0 0 1 1.4 1.4v4.2a1 1 0 0 1-2 0v-1.2h-.5v7.2a1.1 1.1 0 0 1-2.2 0v-4.3h-.6v4.3a1.1 1.1 0 0 1-2.2 0V12.4h-.5v1.2a1 1 0 0 1-2 0V9.4A1.4 1.4 0 0 1 9.4 8Z" />
            </svg>
          )}
          {progressMeta.icon === "q" && <span className="icon-q">?</span>}
          {progressMeta.icon === "check" && (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M4.5 12.5l5 5 10-11"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>

        <div className="progress-main">
          <div className="step-top-row">
            <span className="step-title">
              <span id="stepName">{progressMeta.title}</span>
              {progressMeta.sub && (
                <span id="stepSub" className="step-sub">
                  {progressMeta.sub}
                </span>
              )}
            </span>
            {progressMeta.showBack && (
              <button
                type="button"
                id="stepBack"
                className="step-back"
                aria-label="Kembali"
                onClick={onBack}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M15 6l-6 6 6 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}
          </div>
          <div className="track">
            <div
              id="progressFill"
              className="fill"
              style={{
                width: `${Math.round((progressMeta.step / TOTAL_STEPS) * 100)}%`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
