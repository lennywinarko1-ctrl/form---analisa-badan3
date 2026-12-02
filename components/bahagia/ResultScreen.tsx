"use client";

import { SaveStatusNotice } from "@/components/bahagia/SaveStatusNotice";
import { IMG_BASE } from "@/lib/bahagia-constants";
import type { ResultData, SaveStatus } from "@/types/bahagia";

interface ResultScreenProps {
  resultData: ResultData;
  barAnimate: boolean;
  isSharing: boolean;
  saveStatus: SaveStatus;
  saveError: string | null;
  onRetrySave: () => void;
  onShare: () => void;
  onNext: () => void;
}

export function ResultScreen({
  resultData,
  barAnimate,
  isSharing,
  saveStatus,
  saveError,
  onRetrySave,
  onShare,
  onNext,
}: ResultScreenProps) {
  return (
    <section id="scr-result">
      <div className="card result-card">
        <h2 className="form-title">Rincian Skor</h2>
        <div id="barArea" className="pillar-bars">
          {resultData.rows.map((row) => (
            <div key={row.name} className="pb">
              <div className="pb-head">
                <span>{row.name}</span>
                <span className="sc">
                  {row.score}/{row.max}
                </span>
              </div>
              <div className="pb-track">
                <div
                  className="pb-fill"
                  style={{
                    width: barAnimate
                      ? `${Math.round((row.score / row.max) * 100)}%`
                      : "0%",
                    background: row.color,
                  }}
                />
              </div>
              <div className="pb-note">{row.note}</div>
            </div>
          ))}
        </div>
        <SaveStatusNotice
          status={saveStatus}
          error={saveError}
          onRetry={onRetrySave}
        />
      </div>

      <div className="share-score">
        <div className="share-top">
          <h3 className="share-title">Share Your Score! 💚</h3>
          <p className="share-desc">
            Klik tombol di bawah buat share otomatis ke Instagram, atau
            screenshot manual dan bagikan ke Instagram Story sambil tag
            <br />
            <b>@healthygo_id!</b>
          </p>
          <p className="share-promo">
            ✨ <b>5 orang beruntung</b> akan mendapatkan
            <br />
            <b>FREE 5 Days Lunch &amp; Dinner</b> dari <b>Healthy Go!</b>
          </p>
        </div>
        <img
          className="share-food"
          src={`${IMG_BASE}footer.webp`}
          alt=""
        />
        <div className="share-foot">
          <button
            id="shareIGBtn"
            type="button"
            className="btn share-ig"
            disabled={isSharing}
            onClick={onShare}
          >
            {isSharing ? "Menyiapkan gambar..." : "Share ke Instagram"}
          </button>
          <button type="button" className="btn share-next" onClick={onNext}>
            Selanjutnya
          </button>
        </div>
      </div>
    </section>
  );
}
