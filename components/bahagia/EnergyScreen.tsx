"use client";

import { PILLAR_TIPS } from "@/lib/bahagia-constants";
import type { ComputedMetrics, ResultData } from "@/types/bahagia";

interface EnergyScreenProps {
  metrics: ComputedMetrics;
  resultData: ResultData;
  onGoToPrograms: () => void;
}

export function EnergyScreen({
  metrics,
  resultData,
  onGoToPrograms,
}: EnergyScreenProps) {
  return (
    <section id="scr-energy">
      <div className="card result-card">
        <h2 className="form-title">Kebutuhan Energimu</h2>
        <div id="energyGrid" className="energy-grid">
          <div className="energy">
            <div className="energy-k">BMR</div>
            <div className="energy-v">
              {Math.round(metrics.bmr).toLocaleString("id-ID")}
            </div>
            <div className="energy-u">Kkal / hari</div>
            <div className="energy-b">batas minimal makanmu</div>
          </div>
          <div className="energy">
            <div className="energy-k">TDEE</div>
            <div className="energy-v">
              {Math.round(metrics.tdee).toLocaleString("id-ID")}
            </div>
            <div className="energy-u">Kkal / hari</div>
            <div className="energy-b">kebutuhan harianmu</div>
          </div>
        </div>

        <div className="promo">
          <h3>Rekomendasi Menu untuk Skor Kamu</h3>
          <p>
            Menu seimbang, enak, dan praktis untuk meningkatkan skor
            kesehatanmu!
          </p>
          <button
            type="button"
            className="btn btn-bright"
            style={{ width: "100%" }}
            onClick={onGoToPrograms}
          >
            Cek Program &amp; Special Diskonmu di sini!
          </button>
        </div>

        <h2 className="sub-title">💪 Kekuatanmu</h2>
        <div id="strengthArea">
          {resultData.strengths.length > 0 ? (
            resultData.strengths.map((r) => (
              <div key={r.k} className="insight good">
                ✅{" "}
                <span>
                  <b>{r.P.name}</b> — {PILLAR_TIPS[r.k].good}
                </span>
              </div>
            ))
          ) : (
            <div className="insight good">
              🌱{" "}
              <span>
                Setiap langkah kecil yang konsisten akan membawa hasil besar.
                Mulai hari ini!
              </span>
            </div>
          )}
        </div>

        <h2 className="sub-title">🌱 Area yang Bisa Ditingkatkan</h2>
        <div id="improveArea">
          {resultData.improves.length > 0 ? (
            resultData.improves.map((r) => (
              <div key={r.k} className="insight improve">
                💡{" "}
                <span>
                  <b>{r.P.name}</b> — {PILLAR_TIPS[r.k].bad}
                </span>
              </div>
            ))
          ) : (
            <div className="insight improve">
              🎉{" "}
              <span>
                Semua pilar sudah di zona hijau — pertahankan konsistensimu!
              </span>
            </div>
          )}
        </div>

        <div className="result-actions">
          <button
            type="button"
            className="btn ghost small"
            onClick={() => window.location.reload()}
          >
            ↻ Ulangi Screening
          </button>
        </div>

        <p className="foot-note">
          Screening ini bukan alat diagnosis penyakit. Hasil digunakan sebagai
          edukasi untuk membantu memahami kebiasaan hidup sehat dan menentukan
          langkah perbaikan yang sesuai.
          <br />
          <b style={{ color: "var(--green-deep)" }}>
            Diet Bikin BahaGIA — sehat hari ini, bahagia selamanya. 💚
          </b>
        </p>
      </div>
    </section>
  );
}
