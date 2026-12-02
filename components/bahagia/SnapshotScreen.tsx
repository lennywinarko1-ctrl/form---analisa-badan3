"use client";

import type { ComputedMetrics } from "@/types/bahagia";

interface SnapshotScreenProps {
  metrics: ComputedMetrics;
  waistCircumference: string;
  onBack: () => void;
  onStartQuiz: () => void;
}

export function SnapshotScreen({
  metrics,
  waistCircumference,
  onBack,
  onStartQuiz,
}: SnapshotScreenProps) {
  return (
    <section id="scr-snapshot">
      <div className="card">
        <h2 className="form-title">Profile Komposisi Tubuh</h2>
        <p className="sub">Status gizi &amp; kebutuhan energimu</p>

        <div id="snapGrid" className="stat-grid">
          <div className={`stat ${metrics.imtTone}`}>
            <div className="stat-k">IMT (Indeks Massa Tubuh)</div>
            <div className="stat-v">
              {metrics.imt.toFixed(1)} <span className="u">kg/m²</span>
            </div>
            <div className="stat-b">{metrics.imtCat}</div>
          </div>

          <div className={`stat ${metrics.lpOk ? "imt-green" : "imt-red"}`}>
            <div className="stat-k">Lingkar Pinggang</div>
            <div className="stat-v">
              {waistCircumference} <span className="u">cm</span>
            </div>
            <div className="stat-b">
              {metrics.lpOk ? "Ideal" : "Melebihi Batas"}
            </div>
          </div>

          <div className="stat stat-neutral">
            <div className="stat-k">BMR</div>
            <div className="stat-v">
              {Math.round(metrics.bmr).toLocaleString("id-ID")}
            </div>
            <div className="stat-b">Kkal / Hari</div>
          </div>

          <div className="stat stat-neutral">
            <div className="stat-k">TDEE</div>
            <div className="stat-v">
              {Math.round(metrics.tdee).toLocaleString("id-ID")}
            </div>
            <div className="stat-b">Kkal / Hari</div>
          </div>
        </div>

        <div id="eduBMR" className="note">
          💡 <b>BMR =</b> energi minimum yang tubuh butuhkan untuk menjalankan
          fungsi vital saat istirahat. Jangan makan di bawah BMR ya!
        </div>
        <div id="eduTDEE" className="note">
          💡 <b>TDEE =</b> perkiraan total kebutuhan energi harianmu. Untuk
          turun atau naik berat badan, sesuaikan sekitar 100–500 kkal dari TDEE.
        </div>

        <div id="snapScoreLine" className="note note-score">
          <div className="score-head">
            ⭐ <b>Skor Profile Komposisi :</b>{" "}
            <span className="score-value">
              {metrics.imtScore + metrics.lpScore}/10
            </span>
          </div>
          <div className="score-sub">
            Lanjut, yuk! Masih ada 90 poin dari 5 pilar BahaGIA.
          </div>
        </div>

        <div className="btn-row">
          <button type="button" className="btn btn-red" onClick={onBack}>
            Ubah data
          </button>
          <button type="button" className="btn btn-green" onClick={onStartQuiz}>
            Lanjut →
          </button>
        </div>
      </div>
    </section>
  );
}
