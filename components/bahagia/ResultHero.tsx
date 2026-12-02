import { IMG_BASE } from "@/lib/bahagia-constants";
import type { ResultData } from "@/types/bahagia";

interface ResultHeroProps {
  resultData: ResultData;
  displayScore: number;
  ringAnimate: boolean;
}

export function ResultHero({
  resultData,
  displayScore,
  ringAnimate,
}: ResultHeroProps) {
  const circumference = 2 * Math.PI * 86;
  const ringRotation = -90 + (360 * (1 - resultData.total / 100)) / 2;

  return (
    <div id="resultHero" className="result-hero">
      <p className="result-tagline">Skor tubuh kamu adalah…</p>
      <div className="score-row">
        <div className="score-ring">
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <circle
              cx="100"
              cy="100"
              r="86"
              fill="#fff"
              stroke="#D9D9D9"
              strokeWidth="15"
            />
            <circle
              id="ringArc"
              cx="100"
              cy="100"
              r="86"
              fill="none"
              stroke={resultData.labelObj.ring}
              strokeWidth="15"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={
                ringAnimate
                  ? circumference - (circumference * resultData.total) / 100
                  : circumference
              }
              transform={`rotate(${ringRotation} 100 100)`}
              style={{ transition: "stroke-dashoffset 1.2s ease" }}
            />
          </svg>
          <div className="score-num">
            <span
              id="finalScore"
              className="n"
              style={{ color: resultData.labelObj.ring }}
            >
              {displayScore}
            </span>
            <span className="of">100</span>
            <span
              id="resultLabel"
              className="lbl"
              style={{ color: resultData.labelObj.ring }}
            >
              {resultData.labelObj.label}
            </span>
          </div>
        </div>

        <img
          id="giaPose"
          className="gia-point"
          src={`${IMG_BASE}${resultData.labelObj.pose}`}
          alt="dr. Gia Pratama"
        />
      </div>
    </div>
  );
}
