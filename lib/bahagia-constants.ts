import type {
  PillarConfig,
  PillarKey,
  ProgramItem,
  Question,
  ResultLabel,
} from "@/types/bahagia";

export const SCHEMA_VERSION = "v1" as const;
export const IMG_BASE = "/bahagia-score/images/";
export const STORY_W = 1080;
export const CARD_W = 540;
export const CARD_H = 960;

export const ACTIVITY_LABELS: Record<string, string> = {
  "1.2": "Sedentary — banyak duduk",
  "1.375": "Ringan — olahraga 1–2x/minggu / jalan kaki ringan",
  "1.55": "Sedang — olahraga intensif 3–5x/minggu",
  "1.725": "Berat — olahraga intensif 6–7x/minggu",
  "1.9": "Sangat Berat — atlet / kerja fisik",
};

export const PILLARS: Record<PillarKey, PillarConfig> = {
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

export const QUESTIONS: Question[] = [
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

export const TOTAL_STEPS = QUESTIONS.length + 1;

export const LABELS: ResultLabel[] = [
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

export const PILLAR_TIPS: Record<PillarKey, { good: string; bad: string }> = {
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

export const PROGRAMS: ProgramItem[] = [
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
