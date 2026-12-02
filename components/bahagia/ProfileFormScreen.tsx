"use client";

import type { UserProfile } from "@/types/bahagia";

interface ProfileFormScreenProps {
  profile: UserProfile;
  dataError: string;
  onUpdateField: <K extends keyof UserProfile>(
    field: K,
    value: UserProfile[K]
  ) => void;
  onSubmit: () => void;
}

export function ProfileFormScreen({
  profile,
  dataError,
  onUpdateField,
  onSubmit,
}: ProfileFormScreenProps) {
  return (
    <section id="scr-data">
      <div className="card">
        <h2 className="form-title">Profile Komposisi Tubuh</h2>
        <p className="sub">
          Isi data dirimu dulu ya untuk menghitung status gizi, BMR, dan TDEE
          kamu.
        </p>

        <div className="field">
          <label htmlFor="fNama">Nama</label>
          <input
            id="fNama"
            type="text"
            placeholder="Nama"
            minLength={3}
            autoComplete="off"
            value={profile.nama}
            onChange={(e) => onUpdateField("nama", e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="fTelp">
            No Telepon{" "}
            <span className="field-hint">
              (Cantumkan nomor telepon aktif untuk klaim hadiah)
            </span>
          </label>
          <input
            id="fTelp"
            type="tel"
            placeholder="No Telepon"
            inputMode="numeric"
            pattern="\+?[0-9]*"
            autoComplete="tel"
            value={profile.telp}
            onChange={(e) => {
              const val = e.target.value;
              const plus = val.startsWith("+") ? "+" : "";
              onUpdateField("telp", plus + val.replace(/[^0-9]/g, ""));
            }}
          />
        </div>

        <div className="field">
          <label htmlFor="fUsia">Usia (Tahun)</label>
          <input
            id="fUsia"
            type="number"
            min={13}
            max={99}
            placeholder="Usia"
            inputMode="numeric"
            value={profile.usia}
            onChange={(e) =>
              onUpdateField(
                "usia",
                e.target.value.replace(/[^0-9]/g, "").slice(0, 2)
              )
            }
          />
        </div>

        <div className="field">
          <label>Jenis Kelamin</label>
          <div className="seg">
            <button
              type="button"
              id="gF"
              className={profile.gender === "F" ? "active" : ""}
              onClick={() => onUpdateField("gender", "F")}
            >
              Perempuan
            </button>
            <button
              type="button"
              id="gM"
              className={profile.gender === "M" ? "active" : ""}
              onClick={() => onUpdateField("gender", "M")}
            >
              Laki-laki
            </button>
          </div>
        </div>

        <div className="two-col">
          <div className="field">
            <label htmlFor="fBB">Berat Badan (Kg)</label>
            <input
              id="fBB"
              type="number"
              min={25}
              max={250}
              step="0.1"
              placeholder="Berat Badan"
              inputMode="decimal"
              value={profile.bb}
              onChange={(e) => onUpdateField("bb", e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="fTB">Tinggi Badan (cm)</label>
            <input
              id="fTB"
              type="number"
              min={120}
              max={230}
              step="0.1"
              placeholder="Tinggi Badan"
              inputMode="decimal"
              value={profile.tb}
              onChange={(e) => onUpdateField("tb", e.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <label className="label-soft" htmlFor="fLP">
            Lingkar Pinggang (cm) - normal: laki-laki &lt;90, perempuan &lt;80
          </label>
          <input
            id="fLP"
            type="number"
            min={40}
            max={200}
            step="0.1"
            inputMode="decimal"
            value={profile.lp}
            onChange={(e) => onUpdateField("lp", e.target.value)}
          />
        </div>

        <div className="field">
          <label className="label-soft" htmlFor="fAct">
            Tingkat Aktivitas Fisik
          </label>
          <select
            id="fAct"
            value={profile.act}
            onChange={(e) => onUpdateField("act", e.target.value)}
          >
            <option value="">Pilih tingkat aktivitasmu…</option>
            <option value="1.2">Sedentary — banyak duduk</option>
            <option value="1.375">
              Ringan — olahraga 1–2x/minggu / jalan kaki ringan
            </option>
            <option value="1.55">
              Sedang — olahraga intensif 3–5x/minggu
            </option>
            <option value="1.725">
              Berat — olahraga intensif 6–7x/minggu
            </option>
            <option value="1.9">Sangat Berat — atlet / kerja fisik</option>
          </select>
        </div>

        {dataError && (
          <p id="dataErr" className="err" style={{ display: "block" }}>
            {dataError}
          </p>
        )}

        <button
          type="button"
          className="btn btn-outline"
          style={{ width: "100%" }}
          onClick={onSubmit}
        >
          Lihat Hasil →
        </button>
      </div>
    </section>
  );
}
