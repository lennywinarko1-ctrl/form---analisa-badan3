import {
  ACTIVITY_LABELS,
  CARD_H,
  CARD_W,
  IMG_BASE,
  LABELS,
  PILLARS,
  PILLAR_TIPS,
  QUESTIONS,
  SCHEMA_VERSION,
  STORY_W,
} from "@/lib/bahagia-constants";
import type {
  ComputedMetrics,
  PillarConfig,
  PillarKey,
  ResultData,
  SaveResultPayload,
  ShareRow,
  UserProfile,
} from "@/types/bahagia";

export function getImtCategory(imt: number) {
  if (imt < 17)
    return { imtCat: "Kurus Tingkat Berat", imtScore: 1, imtTone: "imt-red" };
  if (imt < 18.5)
    return {
      imtCat: "Kurus Tingkat Ringan",
      imtScore: 3,
      imtTone: "imt-amber",
    };
  if (imt <= 25)
    return { imtCat: "Normal", imtScore: 5, imtTone: "imt-green" };
  if (imt <= 27)
    return {
      imtCat: "Gemuk Tingkat Ringan",
      imtScore: 3,
      imtTone: "imt-orange",
    };
  return {
    imtCat: "Gemuk Tingkat Berat (Obese)",
    imtScore: 1,
    imtTone: "imt-red",
  };
}

export function validateAndComputeProfile(profile: UserProfile): {
  error?: string;
  metrics?: ComputedMetrics;
} {
  const nama = profile.nama.trim();
  const telp = profile.telp.trim();
  const usia = +profile.usia;
  const bb = +profile.bb;
  const tb = +profile.tb;
  const lp = +profile.lp;
  const act = +profile.act;

  if (
    !nama ||
    !telp ||
    !usia ||
    !profile.gender ||
    !bb ||
    !tb ||
    !lp ||
    !act
  ) {
    return { error: "Lengkapi semua data dulu ya 🙏" };
  }
  if (nama.replace(/[^\p{L}]/gu, "").length < 3) {
    return { error: "Nama minimal 3 huruf ya 🙏" };
  }
  if (!/^\+?[0-9]+$/.test(telp)) {
    return { error: "No telepon hanya boleh diisi angka ya 🙏" };
  }
  if (!Number.isInteger(usia) || usia < 13 || usia > 99) {
    return { error: "Usia harus antara 13–99 tahun ya 🙏" };
  }

  // IMT — standar Kemenkes RI
  const heightM = tb / 100;
  const imt = bb / (heightM * heightM);
  const { imtCat, imtScore, imtTone } = getImtCategory(imt);

  // Lingkar pinggang
  const lpOk =
    (profile.gender === "M" && lp < 90) || (profile.gender === "F" && lp < 80);
  const lpScore = lpOk ? 5 : 1;

  // BMR — Mifflin-St Jeor
  const bmr =
    profile.gender === "M"
      ? 10 * bb + 6.25 * tb - 5 * usia + 5
      : 10 * bb + 6.25 * tb - 5 * usia - 161;
  const tdee = bmr * act;

  return {
    metrics: { imt, imtCat, imtScore, imtTone, lpOk, lpScore, bmr, tdee },
  };
}

export function computeResultData(
  answers: Record<number, number>,
  metrics: ComputedMetrics | null
): ResultData | null {
  if (!metrics) return null;

  const sums: Record<PillarKey, number> = {
    nourish: 0,
    move: 0,
    recover: 0,
    hydrate: 0,
    balance: 0,
  };
  QUESTIONS.forEach((q) => {
    sums[q.p] += answers[q.id] || 0;
  });

  const bodyScore = metrics.imtScore + metrics.lpScore;
  const total =
    bodyScore + Object.values(sums).reduce((acc, val) => acc + val, 0);
  const labelObj =
    LABELS.find((l) => total >= l.min) || LABELS[LABELS.length - 1];

  const rows = [
    {
      key: null as PillarKey | null,
      name: "Komposisi Tubuh",
      score: bodyScore,
      max: 10,
      color: "var(--gia)",
      note:
        bodyScore >= 8
          ? "Status gizi & lingkar pinggangmu sudah ideal. Pertahankan ya!"
          : "Status gizi / lingkar pinggang bisa dioptimalkan lewat pola makan & gerak.",
    },
    ...(Object.entries(PILLARS) as [PillarKey, PillarConfig][]).map(
      ([key, pillar]) => ({
        key,
        name: pillar.desc,
        score: sums[key],
        max: pillar.max,
        color: pillar.banner,
        note:
          sums[key] / pillar.max >= 0.75
            ? PILLAR_TIPS[key].good
            : PILLAR_TIPS[key].bad,
      })
    ),
  ];

  const ranked = (Object.entries(PILLARS) as [PillarKey, PillarConfig][])
    .map(([k, P]) => ({ k, P, pct: sums[k] / P.max, score: sums[k] }))
    .sort((a, b) => b.pct - a.pct);

  const strengths = ranked.filter((r) => r.pct >= 0.75).slice(0, 3);
  const improves = [...ranked]
    .sort((a, b) => a.pct - b.pct)
    .filter((r) => r.pct < 0.75)
    .slice(0, 3);

  const shareRows: ShareRow[] = rows.map((r) => ({
    name: r.name,
    score: r.score,
    max: r.max,
    note: r.note,
    pct: Math.round((r.score / r.max) * 100),
    tint: r.key ? PILLARS[r.key].tint : "#FAD9DC",
    head: r.key ? "#1F5232" : "#E5312B",
  }));

  return { total, labelObj, rows, strengths, improves, shareRows };
}

let html2canvasPromise: Promise<void> | null = null;

export function loadHtml2Canvas(): Promise<void> {
  if (
    typeof window !== "undefined" &&
    (window as unknown as { html2canvas?: unknown }).html2canvas
  ) {
    return Promise.resolve();
  }
  if (html2canvasPromise) return html2canvasPromise;
  html2canvasPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src =
      "https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js";
    script.onload = () => resolve();
    script.onerror = reject;
    document.head.appendChild(script);
  });
  return html2canvasPromise;
}

export function shareRingSVG(total: number, color: string) {
  const radius = 86;
  const circumference = 2 * Math.PI * radius;
  const rotation = -90 + (360 * (1 - total / 100)) / 2;
  return `<svg viewBox="0 0 200 200" aria-hidden="true">
    <circle cx="100" cy="100" r="${radius}" fill="#fff" stroke="#D9D9D9" stroke-width="15"/>
    <circle cx="100" cy="100" r="${radius}" fill="none" stroke="${color}" stroke-width="15"
      stroke-linecap="round" stroke-dasharray="${circumference.toFixed(1)}"
      stroke-dashoffset="${(circumference - (circumference * total) / 100).toFixed(1)}"
      transform="rotate(${rotation.toFixed(2)} 100 100)"/>
  </svg>`;
}

export async function generateShareImageBlob(
  resultData: ResultData,
  hostEl: HTMLElement | null
): Promise<Blob | null> {
  if (!hostEl) return null;
  await loadHtml2Canvas();
  await document.fonts.ready;

  const card = document.createElement("div");
  card.className = "share-card";
  const ringColor = resultData.labelObj.ring;
  const pose = resultData.labelObj.pose;

  card.innerHTML = `
      <div class="sc-bg"></div>
      <div class="sc-inner">
        <div class="sc-logos">
          <img src="${IMG_BASE}logo-left.png" alt="">
          <img src="${IMG_BASE}logo-right.png" alt="">
        </div>
        <img class="sc-headline" src="${IMG_BASE}score.webp" alt="Skor Tubuh Kamu Adalah">
        <div class="sc-hero">
          <div class="sc-ring">
            ${shareRingSVG(resultData.total, ringColor)}
            <div class="sc-num" style="color:${ringColor}">
              <span class="n">${resultData.total}</span>
              <span class="of">100</span>
              <span class="lbl">${resultData.labelObj.label}</span>
            </div>
          </div>
          <img class="sc-gia sc-gia--${pose.split(".")[0]}" src="${IMG_BASE}${pose}" alt="">
        </div>
        <div class="sc-panel">
          <div class="sc-grid">
            ${resultData.shareRows
              .map(
                (r) => `
              <div class="sc-tile" style="background:${r.tint}">
                <div class="sc-tile-head" style="background:${r.head}">${r.name}</div>
                <div class="sc-tile-score">${r.pct}<span class="pc">%</span></div>
                <div class="sc-tile-note">${r.note}</div>
              </div>`
              )
              .join("")}
          </div>
        </div>
      </div>`;

  hostEl.appendChild(card);

  const imgs = Array.from(card.querySelectorAll("img"));
  await Promise.all(
    imgs.map((img) =>
      img.complete && img.naturalWidth
        ? Promise.resolve()
        : new Promise<void>((res) => {
            img.onload = () => res();
            img.onerror = () => res();
          })
    )
  );
  await new Promise<void>((resolve) =>
    requestAnimationFrame(() => resolve())
  );

  try {
    const html2canvasFn = (
      window as unknown as {
        html2canvas: (
          el: HTMLElement,
          opts: Record<string, unknown>
        ) => Promise<HTMLCanvasElement>;
      }
    ).html2canvas;

    const canvas = await html2canvasFn(card, {
      scale: STORY_W / CARD_W,
      width: CARD_W,
      height: CARD_H,
      useCORS: true,
      backgroundColor: "#f7f2e7",
      onclone: (clonedDoc: Document) => clonedDoc.fonts.ready,
    });

    return await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png")
    );
  } finally {
    card.remove();
  }
}

export function generateSubmissionId(date = new Date()): string {
  const yyyy = String(date.getFullYear());
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  let suffix = "";
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(4);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < 4; i++) {
      suffix += chars[bytes[i] % chars.length];
    }
  } else {
    for (let i = 0; i < 4; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
  }

  return `BG-${yyyy}${mm}${dd}-${suffix}`;
}

export function buildSaveResultPayload(
  profile: UserProfile,
  metrics: ComputedMetrics,
  resultData: ResultData,
  chosenOptions: Record<number, number>,
  submissionId: string
): SaveResultPayload | null {
  if (!profile.gender) return null;

  const findScore = (key: PillarKey | null) =>
    resultData.rows.find((row) => row.key === key)?.score ?? 0;

  const answers: Record<number, number> = {};
  for (const question of QUESTIONS) {
    const selectedIdx = chosenOptions[question.id];
    if (
      typeof selectedIdx !== "number" ||
      !Number.isInteger(selectedIdx) ||
      selectedIdx < 0 ||
      selectedIdx >= question.o.length
    ) {
      return null;
    }
    answers[question.id] = selectedIdx;
  }

  return {
    submissionId,
    schemaVersion: SCHEMA_VERSION,
    submittedAt: new Date().toISOString(),
    answers,
    profile: {
      nama: profile.nama.trim(),
      telp: profile.telp.trim(),
      usia: Number(profile.usia),
      gender: profile.gender,
      genderLabel: profile.gender === "F" ? "Perempuan" : "Laki-laki",
      bb: Number(profile.bb),
      tb: Number(profile.tb),
      lp: Number(profile.lp),
      activityMultiplier: Number(profile.act),
      activityLabel: ACTIVITY_LABELS[profile.act] ?? profile.act,
    },
    metrics: {
      imt: Number(metrics.imt.toFixed(1)),
      imtCat: metrics.imtCat,
      imtScore: metrics.imtScore,
      lpOk: metrics.lpOk,
      lpScore: metrics.lpScore,
      bmr: Math.round(metrics.bmr),
      tdee: Math.round(metrics.tdee),
    },
    scores: {
      total: resultData.total,
      category: resultData.labelObj.label,
      bodyScore: findScore(null),
      nourish: findScore("nourish"),
      move: findScore("move"),
      recover: findScore("recover"),
      hydrate: findScore("hydrate"),
      balance: findScore("balance"),
    },
    insights: {
      strengths: resultData.strengths.map((item) => item.P.name),
      improves: resultData.improves.map((item) => item.P.name),
    },
  };
}
