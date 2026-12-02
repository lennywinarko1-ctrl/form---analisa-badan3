"use client";

import { IMG_BASE, PROGRAMS } from "@/lib/bahagia-constants";

interface ProgramScreenProps {
  onBack: () => void;
}

export function ProgramScreen({ onBack }: ProgramScreenProps) {
  return (
    <section id="scr-program">
      <div className="card">
        <h2 className="form-title">Rekomendasi Program untuk Skor Kamu</h2>

        <div className="prog-list">
          {PROGRAMS.map((prog) => (
            <div key={prog.title} className="prog">
              <img
                className="prog-img"
                src={`${IMG_BASE}${prog.img}`}
                alt=""
              />
              <div className="prog-body">
                <h3>{prog.title}</h3>
                <p>{prog.desc}</p>
                <p className="prog-spec">{prog.spec}</p>
                <a
                  className="prog-cta"
                  target="_blank"
                  rel="noopener noreferrer"
                  href={prog.href}
                >
                  <span className="btn btn-bright">Pilih Program ini</span>
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="result-actions">
          <button type="button" className="btn ghost small" onClick={onBack}>
            ← Kembali ke Skorku
          </button>
        </div>
      </div>
    </section>
  );
}
