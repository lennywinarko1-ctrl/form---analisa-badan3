"use client";

import { IMG_BASE } from "@/lib/bahagia-constants";
import type { PillarConfig, Question } from "@/types/bahagia";

interface QuizScreenProps {
  currentQuestion: Question;
  currentPillar: PillarConfig;
  chosenOptionIndex: number | undefined;
  onAnswer: (optionIndex: number) => void;
  onBack: () => void;
}

export function QuizScreen({
  currentQuestion,
  currentPillar,
  chosenOptionIndex,
  onAnswer,
  onBack,
}: QuizScreenProps) {
  return (
    <section id="scr-quiz">
      <div className="card">
        <div id="pillarBanner" className="pillar-banner">
          <div className="pillar-ic">
            <img
              src={`${IMG_BASE}${currentPillar.img}.png`}
              alt={currentPillar.desc}
            />
          </div>
          <div
            className="pillar-name"
            style={{ background: currentPillar.banner }}
          >
            {currentPillar.desc}
          </div>
        </div>

        <div id="qText" className="qtext">
          {currentQuestion.t}
        </div>

        <div id="plateArea">
          {currentQuestion.plateImg && (
            <div className="plate-img">
              <img
                src={`${IMG_BASE}${currentQuestion.plateImg}.webp`}
                alt="Perbandingan porsi A, B, dan C"
                loading="lazy"
              />
            </div>
          )}
        </div>

        <div id="optArea" className="opts">
          {currentQuestion.o.map(([label], idx) => (
            <button
              key={label}
              type="button"
              className={`opt ${chosenOptionIndex === idx ? "active" : ""}`}
              onClick={() => onAnswer(idx)}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-red"
          style={{ width: "100%" }}
          onClick={onBack}
        >
          Kembali
        </button>
      </div>
    </section>
  );
}
