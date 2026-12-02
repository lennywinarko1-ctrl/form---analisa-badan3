"use client";

import { IMG_BASE } from "@/lib/bahagia-constants";

interface LandingScreenProps {
  onStart: () => void;
}

export function LandingScreen({ onStart }: LandingScreenProps) {
  return (
    <section id="scr-landing">
      <h1 className="lp-title">
        Seberapa Baha<span className="lp-gia">GIA</span>
        <br />
        Tubuhmu, Yuk!
      </h1>

      <p className="lp-sub">
        Temukan seberapa bahagia
        <br />
        tubuhmu di sini
      </p>

      <div className="lp-visual">
        <div className="lp-circle" aria-hidden="true" />
        <img
          className="lp-char"
          src={`${IMG_BASE}main-gia-1.png`}
          alt="dr. Gia Pratama"
        />
      </div>

      <div className="lp-pattern-zone">
        <div className="lp-cta-wrap">
          <button type="button" className="lp-cta" onClick={onStart}>
            Mulai Cek Skor →
          </button>
        </div>

        <div className="lp-promo">
          <div className="lp-promo-img-wrap">
            <img
              className="lp-promo-img"
              src={`${IMG_BASE}footer.webp`}
              alt="Paket menu Healthy Go"
            />
          </div>
          <p className="lp-promo-text">
            Bagikan Hasil Skor &amp; Dapatkan <b className="lp-red">GRATIS</b>{" "}
            <b className="lp-red">5 Days Lunch &amp; Dinner</b>{" "}
            <b>Healthy Go!</b>
          </p>
        </div>
      </div>

      <p className="lp-disclaimer">
        Catatan: Skrining ini hanya berfungsi sebagai edukasi gaya hidup sehat
        dan tidak menggantikan diagnosis medis formal.
      </p>
      <p className="lp-terms">*syarat&amp;ketentuanberlaku</p>
    </section>
  );
}
