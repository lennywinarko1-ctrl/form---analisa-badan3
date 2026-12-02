"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import "./style.css";

type ScreenId =
  | "scr-landing"
  | "scr-data"
  | "scr-snapshot"
  | "scr-quiz"
  | "scr-result"
  | "scr-energy"
  | "scr-program";

type Gender = "F" | "M" | null;
type PillarKey = "nourish" | "move" | "recover" | "hydrate" | "balance";
type StepIconType = "person" | "q" | "check";

interface PillarConfig {
  name: string;
  ic: string;
  desc: string;
  img: string;
  max: number;
  color: string;
  banner: string;
  tint: string;
}

interface Question {
  id: number;
  p: PillarKey;
  t: string;
  plateImg?: string;
  o: [string, number][];
}

interface UserProfile {
  nama: string;
  telp: string;
  usia: string;
  gender: Gender;
  bb: string;
  tb: string;
  lp: string;
  act: string;
}

interface ComputedMetrics {
  imt: number;
  imtCat: string;
  imtScore: number;
  imtTone: string;
  lpOk: boolean;
  lpScore: number;
  bmr: number;
  tdee: number;
}

interface ShareRow {
  name: string;
  score: number;
  max: number;
  note: string;
  pct: number;
  tint: string;
  head: string;
}

const IMG_BASE = "/bahagia-score/images/";
const STORY_W = 1080;
const CARD_W = 540;
const CARD_H = 960;

const PILLARS: Record<PillarKey, PillarConfig> = {
  nourish: {
    name: "Nourish",
    ic: "🥗",
    desc: "Pola Makan",
    img: "pola-makan",
    max: 27,
    color: "#3E8E55",
    banner: "#1F5232",
    tint: "#C9D6CE",
  },
  move: {
    name: "Move",
    ic: "🏃",
    desc: "Latihan Fisik",
    img: "latihan-fisik",
    max: 18,
    color: "#4C9BD1",
    banner: "#21A05C",
    tint: "#DCEBE1",
  },
  recover: {
    name: "Recover",
    ic: "🌙",
    desc: "Pemulihan Tubuh",
    img: "pola-makan",
    max: 18,
    color: "#8A7BC8",
    banner: "#5FD653",
    tint: "#D9EFD5",
  },
  hydrate: {
    name: "Hydrate",
    ic: "💧",
    desc: "Hidrasi Tubuh",
    img: "hidrasi-tubuh",
    max: 13,
    color: "#3FB6C4",
    banner: "#45A8D0",
    tint: "#D5E5F1",
  },
  balance: {
    name: "Balance",
    ic: "🌿",
    desc: "Keseimbangan Fisik & Mental",
    img: "keseimbangan-fisik",
    max: 14,
    color: "#E8A13C",
    banner: "#F79C51",
    tint: "#FBE4D3",
  },
};

const QUESTIONS: Question[] = [
  // ---- NOURISH ----
  {
    id: 1,
    p: "nourish",
    t: "Dalam sehari, berapa kali kamu makan utama?",
    o: [
      ["3 kali/hari", 3],
      ["2 kali/hari", 2],
      ["1 kali/hari atau tidak teratur", 0],
    ],
  },
  {
    id: 2,
    p: "nourish",
    t: "Dalam sehari, berapa kali kamu mengonsumsi sayur?",
    o: [
      ["≥2 kali per hari", 2],
      ["1 kali per hari", 1],
      ["Jarang atau tidak setiap hari", 0],
    ],
  },
  {
    id: 3,
    p: "nourish",
    plateImg: "diet-1",
    t: "Rata-rata, berapa porsi sayur yang kamu makan setiap kali makan utama?",
    o: [
      ["A — Sedikit (±1–2 sendok makan)", 0],
      ["B — Sedang (±¼ piring)", 2],
      ["C — Sesuai Isi Piringku (±½ piring)", 4],
    ],
  },
  {
    id: 4,
    p: "nourish",
    t: "Dalam sehari, berapa kali kamu mengonsumsi buah?",
    o: [
      ["≥2x per hari", 2],
      ["1x per hari", 1],
      ["Jarang", 0],
    ],
  },
  {
    id: 5,
    p: "nourish",
    plateImg: "diet-2",
    t: "Rata-rata, berapa porsi buah yang kamu konsumsi setiap kali makan buah?",
    o: [
      ["A — Sedikit (hanya 1 potong kecil)", 0],
      ["B — Sedang (1 potong sedang)", 2],
      ["C — Sesuai Isi Piringku (±100 gram / 1 porsi buah)", 3],
    ],
  },
  {
    id: 6,
    p: "nourish",
    t: "Apakah setiap makan utama terdapat sumber protein?",
    o: [
      ["Selalu", 3],
      ["Kadang-kadang", 2],
      ["Tidak pernah", 0],
    ],
  },
  {
    id: 7,
    p: "nourish",
    plateImg: "diet-1",
    t: "Rata-rata, berapa porsi lauk berprotein yang kamu makan setiap kali makan utama?",
    o: [
      ["A — Sedikit, hanya 1 potong kecil", 0],
      ["B — Sedang / setengah telapak tangan", 2],
      ["C — Sesuai Isi Piringku (±¼ piring / selebar telapak tangan)", 3],
    ],
  },
  {
    id: 8,
    p: "nourish",
    t: "Apa sumber karbohidrat / makanan pokok yang paling sering kamu konsumsi?",
    o: [
      ["Bervariasi (nasi merah, kentang, ubi, jagung, oatmeal, dll)", 2],
      ["Sebagian besar nasi, sesekali sumber lain", 1],
      ["Selalu hanya nasi putih", 0],
    ],
  },
  {
    id: 9,
    p: "nourish",
    t: "Seberapa sering kamu mengonsumsi makanan ultra-proses (UPF)? Contoh: mie instan, sosis/nugget komersial, keripik kemasan, minuman kemasan manis, biskuit manis.",
    o: [
      ["Hampir tidak pernah / hanya icip", 3],
      ["2–3x seminggu", 2],
      [">4x seminggu", 0],
    ],
  },
  {
    id: 10,
    p: "nourish",
    t: "Seberapa sering kamu mengonsumsi gorengan?",
    o: [
      ["≤2 kali/minggu", 2],
      ["3–5 kali/minggu", 1],
      ["Hampir setiap hari", 0],
    ],
  },
  // ---- MOVE ----
  {
    id: 11,
    p: "move",
    t: "Berapa hari kamu olahraga dalam seminggu?",
    o: [
      ["≥5 hari", 5],
      ["3–4 hari", 4],
      ["1–2 hari", 2],
      ["Tidak pernah", 0],
    ],
  },
  {
    id: 12,
    p: "move",
    t: "Berapa total durasi olahragamu dalam seminggu?",
    o: [
      ["≥150 menit", 5],
      ["90–149 menit", 4],
      ["30–89 menit", 2],
      ["<30 menit", 0],
    ],
  },
  {
    id: 13,
    p: "move",
    t: "Cek aplikasi pedometer di HP / smartwatch — berapa rata-rata langkah kakimu per hari?",
    o: [
      [">8.000 langkah", 4],
      ["6.000–8.000 langkah", 3],
      ["4.000–6.000 langkah", 2],
      ["<4.000 langkah", 0],
    ],
  },
  {
    id: 14,
    p: "move",
    t: "Berapa kali kamu melakukan latihan kekuatan? (angkat beban, bodyweight workout, kalistenik, dll)",
    o: [
      ["≥2x per minggu", 4],
      ["1x per minggu", 2],
      ["Tidak pernah", 0],
    ],
  },
  // ---- RECOVER ----
  {
    id: 15,
    p: "recover",
    t: "Berapa lama durasi tidurmu?",
    o: [
      ["7–9 jam", 5],
      ["6–7 jam", 3],
      ["<6 jam", 0],
    ],
  },
  {
    id: 16,
    p: "recover",
    t: "Jam berapa biasanya kamu tidur?",
    o: [
      ["Sebelum jam 22.30", 3],
      ["22.30–24.00", 2],
      ["Di atas jam 24.00", 0],
    ],
  },
  {
    id: 17,
    p: "recover",
    t: "Apakah setiap bangun tidur kamu merasa segar?",
    o: [
      ["Hampir selalu", 3],
      ["Kadang", 2],
      ["Tidak", 0],
    ],
  },
  {
    id: 18,
    p: "recover",
    t: "Berapa lama kebiasaan screen time-mu sebelum tidur?",
    o: [
      ["<30 menit", 3],
      ["30–60 menit", 2],
      [">60 menit", 0],
    ],
  },
  {
    id: 19,
    p: "recover",
    t: "Di tengah kesibukan sehari-hari, apakah kamu memberi waktu bagi tubuh untuk recovery?",
    o: [
      [
        "Ya, hampir setiap hari (break sejenak, tidur siang, stretching, jalan kaki, relaksasi)",
        4,
      ],
      ["Kadang-kadang, jika ada waktu", 3],
      ["Jarang atau hampir tidak pernah", 0],
    ],
  },
  // ---- HYDRATE ----
  {
    id: 20,
    p: "hydrate",
    t: "Berapa rata-rata air putih yang kamu minum setiap hari?",
    o: [
      [">2.000 ml (±8 gelas @250 ml)", 5],
      ["1.500–2.000 ml", 4],
      ["1.000–1.500 ml", 2],
      ["<1.000 ml", 0],
    ],
  },
  {
    id: 21,
    p: "hydrate",
    t: "Apa warna urine-mu?",
    o: [
      ["Jernih – kuning muda", 4],
      ["Kuning", 2],
      ["Kuning pekat menuju orange", 0],
    ],
  },
  {
    id: 22,
    p: "hydrate",
    t: "Seberapa sering kamu minum minuman berpemanis dalam seminggu?",
    o: [
      ["Tidak", 4],
      ["Terkadang", 2],
      ["Setiap hari", 0],
    ],
  },
  // ---- BALANCE ----
  {
    id: 23,
    p: "balance",
    t: "Ketika sedang stres, bagaimana pola makanmu?",
    o: [
      ["Tetap makan dengan porsi & jadwal teratur", 4],
      ["Nafsu makan sedikit berubah, tapi masih terkendali", 3],
      ["Kadang makan lebih banyak / lebih sedikit dari biasanya", 2],
      [
        "Sering makan berlebihan (binge/emotional eating) atau kehilangan nafsu makan hingga melewatkan waktu makan",
        0,
      ],
    ],
  },
  {
    id: 24,
    p: "balance",
    t: "Setelah mengonsumsi makanan manis, gorengan, atau junk food, bagaimana perasaanmu?",
    o: [
      [
        "Menikmati tanpa rasa bersalah, karena tahu bisa menyeimbangkan pola makan",
        3,
      ],
      ["Kadang merasa bersalah", 2],
      ["Hampir selalu merasa bersalah atau menyesal", 0],
    ],
  },
  {
    id: 25,
    p: "balance",
    t: "Apakah kamu merokok atau menggunakan rokok elektronik (vape)?",
    o: [
      ["Tidak pernah", 3],
      ["Pernah, tetapi sudah berhenti", 2],
      ["Ya, masih menggunakan", 0],
    ],
  },
  {
    id: 26,
    p: "balance",
    t: "Dalam satu minggu terakhir, seberapa sering kamu meluangkan waktu untuk relaksasi / aktivitas yang kamu sukai? (membaca, beribadah, jalan santai, berkebun, musik, quality time keluarga, dll)",
    o: [
      ["Hampir setiap hari", 2],
      ["2–4 kali", 1],
      ["1 kali atau kurang", 0],
    ],
  },
  {
    id: 27,
    p: "balance",
    t: "Selama dua minggu terakhir, seberapa sering kamu merasa stres / kewalahan hingga mengganggu aktivitas sehari-hari?",
    o: [
      ["Hampir tidak pernah", 2],
      ["Kadang-kadang", 1],
      ["Sering", 0],
    ],
  },
];

const TOTAL_STEPS = QUESTIONS.length + 1;

const LABELS = [
  {
    min: 90,
    label: "Sangat BahaGIA",
    emoji: "🌟",
    ring: "#22A05C",
    pose: "dr-gia.png",
    bg: "var(--leaf-soft)",
    color: "var(--green-deep)",
    msg: "Wah, luar biasa! Kebiasaanmu sudah sangat mendukung kesehatan tubuh dan pikiran. Pertahankan konsistensinya dan terus bertumbuh menjadi versi terbaik dirimu! 💚",
  },
  {
    min: 80,
    label: "BahaGIA",
    emoji: "😊",
    ring: "#22A05C",
    pose: "dr-gia.png",
    bg: "var(--leaf-soft)",
    color: "var(--green-deep)",
    msg: "Sebagian besar kebiasaanmu sudah baik. Sedikit lagi menuju versi paling BahaGIA dari dirimu!",
  },
  {
    min: 70,
    label: "Mulai BahaGIA",
    emoji: "🌤️",
    ring: "#E9A23B",
    pose: "dr-gia.png",
    bg: "var(--sun-soft)",
    color: "#8A5E00",
    msg: "Kamu sudah di jalur yang tepat. Konsisten di langkah kecil, hasilnya akan besar.",
  },
  {
    min: 60,
    label: "Sedikit BahaGIA",
    emoji: "🌥️",
    ring: "#E9A23B",
    pose: "dr-gia.png",
    bg: "var(--sun-soft)",
    color: "#8A5E00",
    msg: "Beberapa kebiasaan masih perlu ditingkatkan — mulai dari satu perubahan kecil dulu, ya.",
  },
  {
    min: 0,
    label: "Saatnya Bikin Tubuh Lebih BahaGIA",
    emoji: "🌱",
    ring: "#E5312B",
    pose: "thingking-gia.webp",
    bg: "var(--coral-soft)",
    color: "#B0392C",
    msg: "Yuk mulai dari langkah kecil hari ini! Tubuhmu layak diperlakukan lebih bahagia.",
  },
];

const PILLAR_TIPS: Record<PillarKey, { good: string; bad: string }> = {
  nourish: {
    good: "Pola makanmu sudah baik — komposisi piringmu mendekati Isi Piringku.",
    bad: "Tingkatkan variasi sayur, buah, & protein; kurangi makanan ultra-proses dan gorengan.",
  },
  move: {
    good: "Aktivitas fisikmu sudah konsisten. Keren!",
    bad: "Coba tambah frekuensi gerak — target 150 menit/minggu & >8.000 langkah/hari.",
  },
  recover: {
    good: "Tidur dan pemulihanmu sudah cukup baik.",
    bad: "Perbaiki kualitas tidur: tidur lebih awal & kurangi screen time sebelum tidur.",
  },
  hydrate: {
    good: "Asupan cairanmu sudah baik. Pertahankan agar tubuh tetap terhidrasi optimal!",
    bad: "Tambah asupan air putih (target ±2.000 ml/hari) & kurangi minuman manis.",
  },
  balance: {
    good: "Kamu sudah menjaga keseimbangan fisik & mental dengan baik. Pertahankan kebiasaan positif ini!",
    bad: "Luangkan waktu relaksasi rutin & kelola stres agar pola makan tetap stabil.",
  },
};

const PROGRAMS = [
  {
    title: "Fat Loss Program",
    desc: "Turunkan berat badan tanpa lapar dan menyiksa",
    spec: "(400-500an kcal/meal)",
    img: "fat-loss-program.png",
    href: "https://gass.healthygo.id/cta?p=B77C53D035CD9E63650AD1944E3324B6&divisi=lead&msg=PROMO+ID+%5B_gid_%5D+%25break%25%25break%25Hai+Minthy%2C+aku+mau+tanya+soal+menu+dan+promo+program+Fatloss+dong!%F0%9F%98%8A%25break%25%25break%25%25break%25*mohon+untuk+tidak+menghapus+promo+ID",
  },
  {
    title: "Weight Maintenance Program",
    desc: "Jaga berat badan idealmu tetap stabil",
    spec: "(500-600an kcal/meal)",
    img: "weight-maintenance-program.png",
    href: "https://gass.healthygo.id/cta?p=B77C53D035CD9E63650AD1944E3324B6&divisi=lead&msg=PROMO+ID+%5Bgid%5D%25break%25%25break%25Hai+Minthy%2C+aku+mau+tanya+soal+menu+dan+promo+program+Weight+Maintenance+dong!+%F0%9F%98%8A%25break%25%25break%25*mohon+untuk+tidak+menghapus+promo+ID",
  },
  {
    title: "Lean Muscle Program",
    desc: "Naikkan massa otot dengan porsi double protein",
    spec: "(50-65gr protein/meals)",
    img: "lean-muscle-program.png",
    href: "https://gass.healthygo.id/cta?p=B77C53D035CD9E63650AD1944E3324B6&divisi=lead&msg=PROMO+ID+%5B_gid_%5D%25break%25%25break%25Hai+Minthy%2C+aku+mau+tanya+soal+menu+dan+promo+program+Lean+Muscle+Gain+dong!%F0%9F%98%8A%25break%25%25break%25%25break%25*mohon+untuk+tidak+menghapus+promo+ID",
  },
  {
    title: "Pregnancy Program",
    desc: "Nutrisi ibu & janin dengan asupan karbo & serat",
    spec: "(Menu Matang & Higienis)",
    img: "pregnancy-program.png",
    href: "https://gass.healthygo.id/cta?p=B77C53D035CD9E63650AD1944E3324B6&divisi=lead&msg=PROMO+ID+%5B_gid_%5D%25break%25%25break%25Hai+Minthy%2C+aku+mau+tanya+soal+menu+dan+promo+program+Pregnancy+dong!%F0%9F%98%8A%25break%25%25break%25*mohon+untuk+tidak+menghapus+promo+ID",
  },
  {
    title: "Diabetic & Cholesterol",
    desc: "Jaga angka diabetes & kolesterol tetap aman dengan menu lezat",
    spec: "(Gluten Free & Extra Sayur)",
    img: "diabetic-and-cholesterol.png",
    href: "https://gass.healthygo.id/cta?p=B77C53D035CD9E63650AD1944E3324B6&divisi=lead&msg=PROMO+ID+%5B_gid_%5D+%25break%25%25break%25Hai+Minthy%2C+aku+mau+tanya+soal+menu+dan+promo+program+Diabetes+%2F+Kolesterol+dong!%F0%9F%98%8A%25break%25%25break%25%25break%25*mohon+untuk+tidak+menghapus+promo+ID",
  },
];

function getImtCategory(imt: number) {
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

let html2canvasPromise: Promise<void> | null = null;
function loadHtml2Canvas(): Promise<void> {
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

function shareRingSVG(total: number, color: string) {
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

export default function CekSkorBahagiaPage() {
  const [screen, setScreen] = useState<ScreenId>("scr-landing");
  const [profile, setProfile] = useState<UserProfile>({
    nama: "",
    telp: "",
    usia: "",
    gender: null,
    bb: "",
    tb: "",
    lp: "",
    act: "",
  });
  const [dataError, setDataError] = useState("");
  const [metrics, setMetrics] = useState<ComputedMetrics | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [chosenOptions, setChosenOptions] = useState<Record<number, number>>(
    {}
  );

  const [displayScore, setDisplayScore] = useState(0);
  const [ringAnimate, setRingAnimate] = useState(false);
  const [barAnimate, setBarAnimate] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const shareBlobRef = useRef<Promise<Blob | null> | null>(null);
  const appRef = useRef<HTMLDivElement | null>(null);

  const navigateScreen = (next: ScreenId) => {
    setScreen(next);
    window.scrollTo({ top: 0 });
  };

  const progressMeta = useMemo(() => {
    if (screen === "scr-data" || screen === "scr-snapshot") {
      return {
        visible: true,
        step: 1,
        title: "Step 1",
        sub: "",
        icon: "person" as StepIconType,
        showBack: true,
      };
    }
    if (screen === "scr-quiz") {
      return {
        visible: true,
        step: qIndex + 2,
        title: `Pertanyaan ${qIndex + 1}/${QUESTIONS.length}`,
        sub: "",
        icon: "q" as StepIconType,
        showBack: false,
      };
    }
    if (screen === "scr-result" || screen === "scr-energy") {
      return {
        visible: true,
        step: TOTAL_STEPS,
        title: "Selesai!",
        sub: "",
        icon: "check" as StepIconType,
        showBack: true,
      };
    }
    return {
      visible: false,
      step: 0,
      title: "",
      sub: "",
      icon: "person" as StepIconType,
      showBack: true,
    };
  }, [screen, qIndex]);

  const handleBack = () => {
    if (screen === "scr-data") navigateScreen("scr-landing");
    else if (screen === "scr-snapshot") navigateScreen("scr-data");
    else if (screen === "scr-quiz") {
      if (qIndex > 0) setQIndex((prev) => prev - 1);
      else navigateScreen("scr-snapshot");
    } else if (screen === "scr-program" || screen === "scr-energy") {
      navigateScreen("scr-result");
    } else if (screen === "scr-result") {
      setQIndex(QUESTIONS.length - 1);
      navigateScreen("scr-quiz");
    }
  };

  const handleSubmitData = () => {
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
      setDataError("Lengkapi semua data dulu ya 🙏");
      return;
    }
    if (nama.replace(/[^\p{L}]/gu, "").length < 3) {
      setDataError("Nama minimal 3 huruf ya 🙏");
      return;
    }
    if (!/^\+?[0-9]+$/.test(telp)) {
      setDataError("No telepon hanya boleh diisi angka ya 🙏");
      return;
    }
    if (!Number.isInteger(usia) || usia < 13 || usia > 99) {
      setDataError("Usia harus antara 13–99 tahun ya 🙏");
      return;
    }

    setDataError("");

    // IMT — standar Kemenkes RI
    const heightM = tb / 100;
    const imt = bb / (heightM * heightM);
    const { imtCat, imtScore, imtTone } = getImtCategory(imt);

    // Lingkar pinggang
    const lpOk =
      (profile.gender === "M" && lp < 90) ||
      (profile.gender === "F" && lp < 80);
    const lpScore = lpOk ? 5 : 1;

    // BMR — Mifflin-St Jeor
    const bmr =
      profile.gender === "M"
        ? 10 * bb + 6.25 * tb - 5 * usia + 5
        : 10 * bb + 6.25 * tb - 5 * usia - 161;
    const tdee = bmr * act;

    setMetrics({ imt, imtCat, imtScore, imtTone, lpOk, lpScore, bmr, tdee });
    navigateScreen("scr-snapshot");
  };

  const handleAnswer = (optionIndex: number) => {
    const currentQ = QUESTIONS[qIndex];
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: currentQ.o[optionIndex][1],
    }));
    setChosenOptions((prev) => ({ ...prev, [currentQ.id]: optionIndex }));

    setTimeout(() => {
      if (qIndex < QUESTIONS.length - 1) {
        setQIndex((prev) => prev + 1);
      } else {
        navigateScreen("scr-result");
      }
    }, 220);
  };

  const resultData = useMemo(() => {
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
  }, [answers, metrics]);

  const prepareShareImage = async (): Promise<Blob | null> => {
    if (!resultData || !appRef.current) return null;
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

    appRef.current.appendChild(card);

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
  };

  useEffect(() => {
    if (screen !== "scr-result" || !resultData) {
      const resetId = requestAnimationFrame(() => {
        setRingAnimate(false);
        setBarAnimate(false);
      });
      return () => cancelAnimationFrame(resetId);
    }

    const total = resultData.total;
    const step = Math.max(1, Math.round(total / 40));
    let current = 0;

    const intervalId = setInterval(() => {
      current = Math.min(total, current + step);
      setDisplayScore(current);
      if (current >= total) clearInterval(intervalId);
    }, 30);

    const rafId = requestAnimationFrame(() => {
      setDisplayScore(0);
      setRingAnimate(true);
      requestAnimationFrame(() => setBarAnimate(true));
    });

    const shareTimeout = setTimeout(() => {
      shareBlobRef.current = prepareShareImage();
    }, 1500);

    return () => {
      clearInterval(intervalId);
      cancelAnimationFrame(rafId);
      clearTimeout(shareTimeout);
    };
  }, [screen, resultData]);

  const showShareToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3800);
  };

  const handleShareToInstagram = async () => {
    if (!resultData) return;
    setIsSharing(true);
    try {
      const blob = await (shareBlobRef.current ?? prepareShareImage());
      if (!blob) throw new Error("Failed to generate image");

      const file = new File([blob], "skor-bahagia.png", { type: "image/png" });
      const shareData = {
        files: [file],
        title: "Skor BahaGIA-ku",
        text: `Skor BahaGIA-ku ${resultData.total}/100 — ${resultData.labelObj.label}! Cek skormu juga yuk 💚`,
      };

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share(shareData);
      } else {
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = "skor-bahagia.png";
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        showShareToast(
          "Gambar skor tersimpan! Buka Instagram, lalu upload ke Story kamu ya 💚"
        );
      }
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") {
        showShareToast("Share otomatis gagal. Screenshot manual dulu ya 🙏");
      }
    } finally {
      setIsSharing(false);
    }
  };

  const currentQuestion = QUESTIONS[qIndex];
  const currentPillar = PILLARS[currentQuestion.p];
  const circumference = 2 * Math.PI * 86;
  const ringRotation = resultData
    ? -90 + (360 * (1 - resultData.total / 100)) / 2
    : -90;

  return (
    <div id="bahagia-score-app" ref={appRef}>
      <div className="wrap">
        {/* Topbar (always visible) */}
        <div className="topbar">
          <img
            className="logo-left"
            src={`${IMG_BASE}logo-left.png`}
            alt="Healthy Go × dr. Gia Pratama"
          />
          <img
            className="logo-right"
            src={`${IMG_BASE}logo-right.png`}
            alt="Diet Bikin BahaGia"
          />
        </div>

        {/* Progress Header */}
        {progressMeta.visible && (
          <div id="progressShell" className="progress-shell">
            <div className="progress-row">
              <div id="stepIcon" className="step-icon">
                {progressMeta.icon === "person" && (
                  <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                    <circle cx="12" cy="4" r="2.6" />
                    <path d="M9.4 8h5.2a1.4 1.4 0 0 1 1.4 1.4v4.2a1 1 0 0 1-2 0v-1.2h-.5v7.2a1.1 1.1 0 0 1-2.2 0v-4.3h-.6v4.3a1.1 1.1 0 0 1-2.2 0V12.4h-.5v1.2a1 1 0 0 1-2 0V9.4A1.4 1.4 0 0 1 9.4 8Z" />
                  </svg>
                )}
                {progressMeta.icon === "q" && (
                  <span className="icon-q">?</span>
                )}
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
                      onClick={handleBack}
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
                      width: `${Math.round(
                        (progressMeta.step / TOTAL_STEPS) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 1: LANDING */}
        {screen === "scr-landing" && (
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
                <button
                  type="button"
                  className="lp-cta"
                  onClick={() => navigateScreen("scr-data")}
                >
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
                  Bagikan Hasil Skor &amp; Dapatkan{" "}
                  <b className="lp-red">GRATIS</b>{" "}
                  <b className="lp-red">5 Days Lunch &amp; Dinner</b>{" "}
                  <b>Healthy Go!</b>
                </p>
              </div>
            </div>

            <p className="lp-disclaimer">
              Catatan: Skrining ini hanya berfungsi sebagai edukasi gaya hidup
              sehat dan tidak menggantikan diagnosis medis formal.
            </p>
            <p className="lp-terms">*syarat&amp;ketentuanberlaku</p>
          </section>
        )}

        {/* SCREEN 2: DATA DIRI */}
        {screen === "scr-data" && (
          <section id="scr-data">
            <div className="card">
              <h2 className="form-title">Profile Komposisi Tubuh</h2>
              <p className="sub">
                Isi data dirimu dulu ya untuk menghitung status gizi, BMR, dan
                TDEE kamu.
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
                  onChange={(e) => {
                    setDataError("");
                    setProfile((p) => ({ ...p, nama: e.target.value }));
                  }}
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
                    setDataError("");
                    const val = e.target.value;
                    const plus = val.startsWith("+") ? "+" : "";
                    setProfile((p) => ({
                      ...p,
                      telp: plus + val.replace(/[^0-9]/g, ""),
                    }));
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
                  onChange={(e) => {
                    setDataError("");
                    setProfile((p) => ({
                      ...p,
                      usia: e.target.value.replace(/[^0-9]/g, "").slice(0, 2),
                    }));
                  }}
                />
              </div>

              <div className="field">
                <label>Jenis Kelamin</label>
                <div className="seg">
                  <button
                    type="button"
                    id="gF"
                    className={profile.gender === "F" ? "active" : ""}
                    onClick={() => {
                      setDataError("");
                      setProfile((p) => ({ ...p, gender: "F" }));
                    }}
                  >
                    Perempuan
                  </button>
                  <button
                    type="button"
                    id="gM"
                    className={profile.gender === "M" ? "active" : ""}
                    onClick={() => {
                      setDataError("");
                      setProfile((p) => ({ ...p, gender: "M" }));
                    }}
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
                    onChange={(e) => {
                      setDataError("");
                      setProfile((p) => ({ ...p, bb: e.target.value }));
                    }}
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
                    onChange={(e) => {
                      setDataError("");
                      setProfile((p) => ({ ...p, tb: e.target.value }));
                    }}
                  />
                </div>
              </div>

              <div className="field">
                <label className="label-soft" htmlFor="fLP">
                  Lingkar Pinggang (cm) - normal: laki-laki &lt;90, perempuan
                  &lt;80
                </label>
                <input
                  id="fLP"
                  type="number"
                  min={40}
                  max={200}
                  step="0.1"
                  inputMode="decimal"
                  value={profile.lp}
                  onChange={(e) => {
                    setDataError("");
                    setProfile((p) => ({ ...p, lp: e.target.value }));
                  }}
                />
              </div>

              <div className="field">
                <label className="label-soft" htmlFor="fAct">
                  Tingkat Aktivitas Fisik
                </label>
                <select
                  id="fAct"
                  value={profile.act}
                  onChange={(e) => {
                    setDataError("");
                    setProfile((p) => ({ ...p, act: e.target.value }));
                  }}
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
                  <option value="1.9">
                    Sangat Berat — atlet / kerja fisik
                  </option>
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
                onClick={handleSubmitData}
              >
                Lihat Hasil →
              </button>
            </div>
          </section>
        )}

        {/* SCREEN 3: SNAPSHOT */}
        {screen === "scr-snapshot" && metrics && (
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

                <div
                  className={`stat ${metrics.lpOk ? "imt-green" : "imt-red"}`}
                >
                  <div className="stat-k">Lingkar Pinggang</div>
                  <div className="stat-v">
                    {profile.lp} <span className="u">cm</span>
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
                💡 <b>BMR =</b> energi minimum yang tubuh butuhkan untuk
                menjalankan fungsi vital saat istirahat. Jangan makan di bawah
                BMR ya!
              </div>
              <div id="eduTDEE" className="note">
                💡 <b>TDEE =</b> perkiraan total kebutuhan energi harianmu.
                Untuk turun atau naik berat badan, sesuaikan sekitar 100–500
                kkal dari TDEE.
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
                <button
                  type="button"
                  className="btn btn-red"
                  onClick={handleBack}
                >
                  Ubah data
                </button>
                <button
                  type="button"
                  className="btn btn-green"
                  onClick={() => {
                    setQIndex(0);
                    navigateScreen("scr-quiz");
                  }}
                >
                  Lanjut →
                </button>
              </div>
            </div>
          </section>
        )}

        {/* SCREEN 4: QUIZ */}
        {screen === "scr-quiz" && (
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
                    className={`opt ${
                      chosenOptions[currentQuestion.id] === idx ? "active" : ""
                    }`}
                    onClick={() => handleAnswer(idx)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="btn btn-red"
                style={{ width: "100%" }}
                onClick={handleBack}
              >
                Kembali
              </button>
            </div>
          </section>
        )}

        {/* RESULT HERO (shared on scr-result & scr-energy) */}
        {(screen === "scr-result" || screen === "scr-energy") && resultData && (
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
                        ? circumference -
                          (circumference * resultData.total) / 100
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
        )}

        {/* SCREEN 5: RESULT */}
        {screen === "scr-result" && resultData && (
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
                  <b>FREE 5 Days Lunch &amp; Dinner</b> dari{" "}
                  <b>Healthy Go!</b>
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
                  onClick={handleShareToInstagram}
                >
                  {isSharing ? "Menyiapkan gambar..." : "Share ke Instagram"}
                </button>
                <button
                  type="button"
                  className="btn share-next"
                  onClick={() => navigateScreen("scr-program")}
                >
                  Selanjutnya
                </button>
              </div>
            </div>
          </section>
        )}

        {/* SCREEN 6: ENERGY */}
        {screen === "scr-energy" && metrics && resultData && (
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
                  onClick={() => navigateScreen("scr-program")}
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
                      Setiap langkah kecil yang konsisten akan membawa hasil
                      besar. Mulai hari ini!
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
                      Semua pilar sudah di zona hijau — pertahankan
                      konsistensimu!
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
                Screening ini bukan alat diagnosis penyakit. Hasil digunakan
                sebagai edukasi untuk membantu memahami kebiasaan hidup sehat
                dan menentukan langkah perbaikan yang sesuai.
                <br />
                <b style={{ color: "var(--green-deep)" }}>
                  Diet Bikin BahaGIA — sehat hari ini, bahagia selamanya. 💚
                </b>
              </p>
            </div>
          </section>
        )}

        {/* SCREEN 7: PROGRAM */}
        {screen === "scr-program" && (
          <section id="scr-program">
            <div className="card">
              <h2 className="form-title">
                Rekomendasi Program untuk Skor Kamu
              </h2>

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
                        <span className="btn btn-bright">
                          Pilih Program ini
                        </span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              <div className="result-actions">
                <button
                  type="button"
                  className="btn ghost small"
                  onClick={handleBack}
                >
                  ← Kembali ke Skorku
                </button>
              </div>
            </div>
          </section>
        )}
      </div>

      {toastMsg && (
        <div id="shareToast" className="share-toast show">
          {toastMsg}
        </div>
      )}
    </div>
  );
}