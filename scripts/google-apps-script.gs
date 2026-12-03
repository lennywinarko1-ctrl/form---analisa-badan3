/**
 * Google Apps Script Web App for Cek Skor BahaGIA
 *
 * Relational 3-Tab Architecture:
 * 1. "Submissions"        — 1 row per screening (24 summary cols + Submission_ID, Schema_Version, Answer_Vector).
 * 2. "Master_Questions"   — Auto-seeded 27-question catalog (v1) with option texts & scores.
 * 3. "Submission_Answers" — 27 relational answer rows per submission written in a single batch setValues().
 *
 * Telegram Integration:
 * - Reads TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID from Script Properties.
 * - Sends HTML summary with clickable WhatsApp link and grouped Red Flags (scores 0–2, with 🔴 bold highlight for score 0).
 * - Wrapped in try/catch so Telegram failures never block Google Sheets persistence.
 */

const SUBMISSIONS_SHEET_NAME = "Submissions";
const MASTER_QUESTIONS_SHEET_NAME = "Master_Questions";
const SUBMISSION_ANSWERS_SHEET_NAME = "Submission_Answers";
const EXPECTED_SCHEMA_VERSION = "v1";
const PILLAR_ORDER = ["Nourish", "Move", "Recover", "Hydrate", "Balance"];

const SUBMISSIONS_HEADERS = [
  "Timestamp",
  "Nama",
  "No Telepon",
  "Usia",
  "Jenis Kelamin",
  "Berat Badan (Kg)",
  "Tinggi Badan (cm)",
  "Lingkar Pinggang (cm)",
  "Tingkat Aktivitas",
  "IMT",
  "Kategori IMT",
  "Status Lingkar Pinggang",
  "BMR (Kkal)",
  "TDEE (Kkal)",
  "Total Skor BahaGIA",
  "Kategori Skor",
  "Komposisi Tubuh (/10)",
  "Pola Makan - Nourish (/27)",
  "Latihan Fisik - Move (/18)",
  "Pemulihan Tubuh - Recover (/18)",
  "Hidrasi Tubuh - Hydrate (/13)",
  "Keseimbangan - Balance (/14)",
  "Kekuatan",
  "Area Peningkatan",
  "Submission_ID",
  "Schema_Version",
  "Answer_Vector",
];

const MASTER_QUESTIONS_HEADERS = [
  "Schema_Version",
  "Question_ID",
  "Pillar",
  "Question_Text",
  "Opt_0_Text",
  "Opt_0_Score",
  "Opt_1_Text",
  "Opt_1_Score",
  "Opt_2_Text",
  "Opt_2_Score",
  "Opt_3_Text",
  "Opt_3_Score",
];

const SUBMISSION_ANSWERS_HEADERS = [
  "Submission_ID",
  "Schema_Version",
  "Question_ID",
  "Option_Index",
  "Score",
];

// Mirrors QUESTIONS in lib/bahagia-constants.ts (schemaVersion: "v1")
const MASTER_QUESTIONS_V1 = [
  // ---- NOURISH ----
  {
    id: 1,
    pillar: "Nourish",
    t: "Dalam sehari, berapa kali kamu makan utama?",
    flagLabels: {
      2: "Makan utama 2x/hari",
      0: "Makan utama 1x/hari atau tidak teratur",
    },
    o: [
      ["3 kali/hari", 3],
      ["2 kali/hari", 2],
      ["1 kali/hari atau tidak teratur", 0],
    ],
  },
  {
    id: 2,
    pillar: "Nourish",
    t: "Dalam sehari, berapa kali kamu mengonsumsi sayur?",
    flagLabels: {
      2: "Konsumsi sayur ≥2x/hari",
      1: "Konsumsi sayur 1x/hari",
      0: "Jarang / tidak makan sayur setiap hari",
    },
    o: [
      ["≥2 kali per hari", 2],
      ["1 kali per hari", 1],
      ["Jarang atau tidak setiap hari", 0],
    ],
  },
  {
    id: 3,
    pillar: "Nourish",
    t: "Rata-rata, berapa porsi sayur yang kamu makan setiap kali makan utama?",
    flagLabels: {
      0: "Porsi sayur sedikit (±1–2 sdm)",
      2: "Porsi sayur sedang (±¼ piring)",
    },
    o: [
      ["A — Sedikit (±1–2 sendok makan)", 0],
      ["B — Sedang (±¼ piring)", 2],
      ["C — Sesuai Isi Piringku (±½ piring)", 4],
    ],
  },
  {
    id: 4,
    pillar: "Nourish",
    t: "Dalam sehari, berapa kali kamu mengonsumsi buah?",
    flagLabels: {
      2: "Konsumsi buah ≥2x/hari",
      1: "Konsumsi buah 1x/hari",
      0: "Jarang mengonsumsi buah",
    },
    o: [
      ["≥2x per hari", 2],
      ["1x per hari", 1],
      ["Jarang", 0],
    ],
  },
  {
    id: 5,
    pillar: "Nourish",
    t: "Rata-rata, berapa porsi buah yang kamu konsumsi setiap kali makan buah?",
    flagLabels: {
      0: "Porsi buah sedikit (1 potong kecil)",
      2: "Porsi buah sedang (1 potong sedang)",
    },
    o: [
      ["A — Sedikit (hanya 1 potong kecil)", 0],
      ["B — Sedang (1 potong sedang)", 2],
      ["C — Sesuai Isi Piringku (±100 gram / 1 porsi buah)", 3],
    ],
  },
  {
    id: 6,
    pillar: "Nourish",
    t: "Apakah setiap makan utama terdapat sumber protein?",
    flagLabels: {
      2: "Sumber protein makan utama: kadang-kadang",
      0: "Tidak ada sumber protein saat makan utama",
    },
    o: [
      ["Selalu", 3],
      ["Kadang-kadang", 2],
      ["Tidak pernah", 0],
    ],
  },
  {
    id: 7,
    pillar: "Nourish",
    t: "Rata-rata, berapa porsi lauk berprotein yang kamu makan setiap kali makan utama?",
    flagLabels: {
      0: "Porsi lauk protein sedikit (1 potong kecil)",
      2: "Porsi lauk protein sedang (½ telapak tangan)",
    },
    o: [
      ["A — Sedikit, hanya 1 potong kecil", 0],
      ["B — Sedang / setengah telapak tangan", 2],
      ["C — Sesuai Isi Piringku (±¼ piring / selebar telapak tangan)", 3],
    ],
  },
  {
    id: 8,
    pillar: "Nourish",
    t: "Apa sumber karbohidrat / makanan pokok yang paling sering kamu konsumsi?",
    flagLabels: {
      2: "Karbohidrat bervariasi",
      1: "Karbohidrat sebagian besar nasi",
      0: "Karbohidrat selalu hanya nasi putih",
    },
    o: [
      ["Bervariasi (nasi merah, kentang, ubi, jagung, oatmeal, dll)", 2],
      ["Sebagian besar nasi, sesekali sumber lain", 1],
      ["Selalu hanya nasi putih", 0],
    ],
  },
  {
    id: 9,
    pillar: "Nourish",
    t: "Seberapa sering kamu mengonsumsi makanan ultra-proses (UPF)? Contoh: mie instan, sosis/nugget komersial, keripik kemasan, minuman kemasan manis, biskuit manis.",
    flagLabels: {
      2: "Makanan ultra-proses (UPF) 2–3x/minggu",
      0: "Makanan ultra-proses (UPF) >4x/minggu",
    },
    o: [
      ["Hampir tidak pernah / hanya icip", 3],
      ["2–3x seminggu", 2],
      [">4x seminggu", 0],
    ],
  },
  {
    id: 10,
    pillar: "Nourish",
    t: "Seberapa sering kamu mengonsumsi gorengan?",
    flagLabels: {
      2: "Konsumsi gorengan ≤2x/minggu",
      1: "Konsumsi gorengan 3–5x/minggu",
      0: "Konsumsi gorengan hampir setiap hari",
    },
    o: [
      ["≤2 kali/minggu", 2],
      ["3–5 kali/minggu", 1],
      ["Hampir setiap hari", 0],
    ],
  },
  // ---- MOVE ----
  {
    id: 11,
    pillar: "Move",
    t: "Berapa hari kamu olahraga dalam seminggu?",
    flagLabels: {
      2: "Olahraga 1–2 hari/minggu",
      0: "Tidak pernah berolahraga",
    },
    o: [
      ["≥5 hari", 5],
      ["3–4 hari", 4],
      ["1–2 hari", 2],
      ["Tidak pernah", 0],
    ],
  },
  {
    id: 12,
    pillar: "Move",
    t: "Berapa total durasi olahragamu dalam seminggu?",
    flagLabels: {
      2: "Durasi olahraga 30–89 menit/minggu",
      0: "Durasi olahraga <30 menit/minggu",
    },
    o: [
      ["≥150 menit", 5],
      ["90–149 menit", 4],
      ["30–89 menit", 2],
      ["<30 menit", 0],
    ],
  },
  {
    id: 13,
    pillar: "Move",
    t: "Cek aplikasi pedometer di HP / smartwatch — berapa rata-rata langkah kakimu per hari?",
    flagLabels: {
      2: "Langkah kaki 4.000–6.000/hari",
      0: "Langkah kaki <4.000 langkah/hari",
    },
    o: [
      [">8.000 langkah", 4],
      ["6.000–8.000 langkah", 3],
      ["4.000–6.000 langkah", 2],
      ["<4.000 langkah", 0],
    ],
  },
  {
    id: 14,
    pillar: "Move",
    t: "Berapa kali kamu melakukan latihan kekuatan? (angkat beban, bodyweight workout, kalistenik, dll)",
    flagLabels: {
      2: "Latihan kekuatan 1x/minggu",
      0: "Tidak pernah latihan kekuatan",
    },
    o: [
      ["≥2x per minggu", 4],
      ["1x per minggu", 2],
      ["Tidak pernah", 0],
    ],
  },
  // ---- RECOVER ----
  {
    id: 15,
    pillar: "Recover",
    t: "Berapa lama durasi tidurmu?",
    flagLabels: {
      0: "Durasi tidur <6 jam/hari",
    },
    o: [
      ["7–9 jam", 5],
      ["6–7 jam", 3],
      ["<6 jam", 0],
    ],
  },
  {
    id: 16,
    pillar: "Recover",
    t: "Jam berapa biasanya kamu tidur?",
    flagLabels: {
      2: "Tidur jam 22.30–24.00",
      0: "Tidur di atas jam 24.00",
    },
    o: [
      ["Sebelum jam 22.30", 3],
      ["22.30–24.00", 2],
      ["Di atas jam 24.00", 0],
    ],
  },
  {
    id: 17,
    pillar: "Recover",
    t: "Apakah setiap bangun tidur kamu merasa segar?",
    flagLabels: {
      2: "Bangun tidur terasa segar: kadang",
      0: "Tidak merasa segar saat bangun tidur",
    },
    o: [
      ["Hampir selalu", 3],
      ["Kadang", 2],
      ["Tidak", 0],
    ],
  },
  {
    id: 18,
    pillar: "Recover",
    t: "Berapa lama kebiasaan screen time-mu sebelum tidur?",
    flagLabels: {
      2: "Screen time sebelum tidur 30–60 menit",
      0: "Screen time sebelum tidur >60 menit",
    },
    o: [
      ["<30 menit", 3],
      ["30–60 menit", 2],
      [">60 menit", 0],
    ],
  },
  {
    id: 19,
    pillar: "Recover",
    t: "Di tengah kesibukan sehari-hari, apakah kamu memberi waktu bagi tubuh untuk recovery?",
    flagLabels: {
      0: "Jarang / tidak pernah memberi waktu recovery",
    },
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
    pillar: "Hydrate",
    t: "Berapa rata-rata air putih yang kamu minum setiap hari?",
    flagLabels: {
      2: "Minum air putih 1.000–1.500 ml/hari",
      0: "Minum air putih <1.000 ml/hari",
    },
    o: [
      [">2.000 ml (±8 gelas @250 ml)", 5],
      ["1.500–2.000 ml", 4],
      ["1.000–1.500 ml", 2],
      ["<1.000 ml", 0],
    ],
  },
  {
    id: 21,
    pillar: "Hydrate",
    t: "Apa warna urine-mu?",
    flagLabels: {
      2: "Warna urine kuning",
      0: "Warna urine kuning pekat menuju oranye",
    },
    o: [
      ["Jernih – kuning muda", 4],
      ["Kuning", 2],
      ["Kuning pekat menuju orange", 0],
    ],
  },
  {
    id: 22,
    pillar: "Hydrate",
    t: "Seberapa sering kamu minum minuman berpemanis dalam seminggu?",
    flagLabels: {
      2: "Minum minuman berpemanis: terkadang",
      0: "Minum minuman berpemanis setiap hari",
    },
    o: [
      ["Tidak", 4],
      ["Terkadang", 2],
      ["Setiap hari", 0],
    ],
  },
  // ---- BALANCE ----
  {
    id: 23,
    pillar: "Balance",
    t: "Ketika sedang stres, bagaimana pola makanmu?",
    flagLabels: {
      2: "Pola makan berubah saat stres (lebih banyak/sedikit)",
      0: "Emotional eating / melewatkan makan saat stres",
    },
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
    pillar: "Balance",
    t: "Setelah mengonsumsi makanan manis, gorengan, atau junk food, bagaimana perasaanmu?",
    flagLabels: {
      2: "Kadang merasa bersalah setelah makan manis/gorengan",
      0: "Hampir selalu merasa bersalah setelah makan",
    },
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
    pillar: "Balance",
    t: "Apakah kamu merokok atau menggunakan rokok elektronik (vape)?",
    flagLabels: {
      2: "Pernah merokok/vape, sudah berhenti",
      0: "Masih merokok atau menggunakan vape",
    },
    o: [
      ["Tidak pernah", 3],
      ["Pernah, tetapi sudah berhenti", 2],
      ["Ya, masih menggunakan", 0],
    ],
  },
  {
    id: 26,
    pillar: "Balance",
    t: "Dalam satu minggu terakhir, seberapa sering kamu meluangkan waktu untuk relaksasi / aktivitas yang kamu sukai? (membaca, beribadah, jalan santai, berkebun, musik, quality time keluarga, dll)",
    flagLabels: {
      2: "Waktu relaksasi/hobi hampir setiap hari",
      1: "Waktu relaksasi/hobi 2–4x/minggu",
      0: "Waktu relaksasi/hobi ≤1 kali/minggu",
    },
    o: [
      ["Hampir setiap hari", 2],
      ["2–4 kali", 1],
      ["1 kali atau kurang", 0],
    ],
  },
  {
    id: 27,
    pillar: "Balance",
    t: "Selama dua minggu terakhir, seberapa sering kamu merasa stres / kewalahan hingga mengganggu aktivitas sehari-hari?",
    flagLabels: {
      2: "Stres/kewalahan 2 minggu terakhir: hampir tidak pernah",
      1: "Stres/kewalahan 2 minggu terakhir: kadang-kadang",
      0: "Sering merasa stres/kewalahan",
    },
    o: [
      ["Hampir tidak pernah", 2],
      ["Kadang-kadang", 1],
      ["Sering", 0],
    ],
  },
];

function doPost(e) {
  const lock = LockService.getScriptLock();

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, error: "Empty request body." });
    }

    const payload = JSON.parse(e.postData.contents);
    if (
      !payload ||
      !payload.submissionId ||
      payload.schemaVersion !== EXPECTED_SCHEMA_VERSION ||
      !payload.answers ||
      !payload.profile ||
      !payload.metrics ||
      !payload.scores
    ) {
      return jsonResponse_({ ok: false, error: "Invalid payload structure." });
    }

    const submissionId = String(payload.submissionId).trim();
    const schemaVersion = String(payload.schemaVersion).trim();
    const answerLookup = payload.answers;

    const parsedAnswers = [];
    const answerIndices = [];
    const redFlagsByPillar = {
      Nourish: [],
      Move: [],
      Recover: [],
      Hydrate: [],
      Balance: [],
    };
    let totalRedFlags = 0;

    for (let i = 0; i < MASTER_QUESTIONS_V1.length; i++) {
      const q = MASTER_QUESTIONS_V1[i];
      const rawIdx = answerLookup[String(q.id)];
      const optIndex = Number(rawIdx);

      if (
        rawIdx === undefined ||
        rawIdx === null ||
        !Number.isInteger(optIndex) ||
        optIndex < 0 ||
        optIndex >= q.o.length
      ) {
        return jsonResponse_({
          ok: false,
          error: "Invalid or missing answer for Question_ID " + q.id + ".",
        });
      }

      const score = Number(q.o[optIndex][1]);
      answerIndices.push(optIndex);
      parsedAnswers.push([submissionId, schemaVersion, q.id, optIndex, score]);

      if (score >= 0 && score <= 2) {
        const label =
          (q.flagLabels && q.flagLabels[score]) || String(q.o[optIndex][0]);
        redFlagsByPillar[q.pillar].push({
          score: score,
          label: label,
        });
        totalRedFlags += 1;
      }
    }

    for (let i = 0; i < PILLAR_ORDER.length; i++) {
      redFlagsByPillar[PILLAR_ORDER[i]].sort(function (a, b) {
        return a.score - b.score;
      });
    }

    const answerVector = answerIndices.join(",");
    const timestamp = formatTimestamp_(payload.submittedAt);
    const p = payload.profile;
    const m = payload.metrics;
    const s = payload.scores;
    const ins = payload.insights || { strengths: [], improves: [] };

    const lpStatus = m.lpOk ? "Ideal" : "Melebihi Batas";
    const strengthsText =
      Array.isArray(ins.strengths) && ins.strengths.length > 0
        ? ins.strengths.join(", ")
        : "-";
    const improvesText =
      Array.isArray(ins.improves) && ins.improves.length > 0
        ? ins.improves.join(", ")
        : "-";

    lock.waitLock(10000);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const submissionsSheet = ensureSubmissionsSheet_(ss);
    ensureMasterQuestionsSheet_(ss);
    const answersSheet = ensureSubmissionAnswersSheet_(ss);

    const submissionRow = [
      timestamp,
      sanitizeCell_(p.nama),
      formatPhoneCell_(p.telp),
      Number(p.usia),
      sanitizeCell_(p.genderLabel || (p.gender === "F" ? "Perempuan" : "Laki-laki")),
      Number(p.bb),
      Number(p.tb),
      Number(p.lp),
      sanitizeCell_(p.activityLabel || String(p.activityMultiplier)),
      Number(m.imt),
      sanitizeCell_(m.imtCat),
      lpStatus,
      Number(m.bmr),
      Number(m.tdee),
      Number(s.total),
      sanitizeCell_(s.category),
      Number(s.bodyScore),
      Number(s.nourish),
      Number(s.move),
      Number(s.recover),
      Number(s.hydrate),
      Number(s.balance),
      sanitizeCell_(strengthsText),
      sanitizeCell_(improvesText),
      sanitizeCell_(submissionId),
      sanitizeCell_(schemaVersion),
      answerVector,
    ];

    submissionsSheet.appendRow(submissionRow);

    const startAnswerRow = answersSheet.getLastRow() + 1;
    answersSheet
      .getRange(startAnswerRow, 1, parsedAnswers.length, SUBMISSION_ANSWERS_HEADERS.length)
      .setValues(parsedAnswers);

    lock.releaseLock();

    const telegramSent = sendTelegramSummary_(
      payload,
      submissionId,
      timestamp,
      lpStatus,
      strengthsText,
      improvesText,
      redFlagsByPillar,
      totalRedFlags
    );

    return jsonResponse_({
      ok: true,
      submissionId: submissionId,
      schemaVersion: schemaVersion,
      sheets: {
        submissions: SUBMISSIONS_SHEET_NAME,
        masterQuestions: MASTER_QUESTIONS_SHEET_NAME,
        submissionAnswers: SUBMISSION_ANSWERS_SHEET_NAME,
      },
      answerRowsWritten: parsedAnswers.length,
      telegramSent: telegramSent,
    });
  } catch (err) {
    try {
      lock.releaseLock();
    } catch (_) {
      // ignore if lock was not held
    }
    console.error("doPost error:", err);
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : "Unexpected Apps Script error.",
    });
  }
}

function ensureSubmissionsSheet_(ss) {
  let sheet = ss.getSheetByName(SUBMISSIONS_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SUBMISSIONS_SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(SUBMISSIONS_HEADERS);
    styleHeaderRow_(sheet, SUBMISSIONS_HEADERS.length);
    // Preserve leading zeros in No Telepon (C) and keep Answer_Vector (AA) as plain text
    sheet.getRange("C:C").setNumberFormat("@");
    sheet.getRange("AA:AA").setNumberFormat("@");
  }

  return sheet;
}

function ensureMasterQuestionsSheet_(ss) {
  let sheet = ss.getSheetByName(MASTER_QUESTIONS_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(MASTER_QUESTIONS_SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(MASTER_QUESTIONS_HEADERS);
    styleHeaderRow_(sheet, MASTER_QUESTIONS_HEADERS.length);

    const masterRows = MASTER_QUESTIONS_V1.map(function (q) {
      const opt0 = q.o[0] || ["", ""];
      const opt1 = q.o[1] || ["", ""];
      const opt2 = q.o[2] || ["", ""];
      const opt3 = q.o[3] || ["", ""];

      return [
        EXPECTED_SCHEMA_VERSION,
        q.id,
        q.pillar,
        q.t,
        opt0[0],
        opt0[1],
        opt1[0],
        opt1[1],
        opt2[0],
        opt2[1],
        opt3[0],
        opt3[1],
      ];
    });

    sheet
      .getRange(2, 1, masterRows.length, MASTER_QUESTIONS_HEADERS.length)
      .setValues(masterRows);
  }

  return sheet;
}

function ensureSubmissionAnswersSheet_(ss) {
  let sheet = ss.getSheetByName(SUBMISSION_ANSWERS_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SUBMISSION_ANSWERS_SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(SUBMISSION_ANSWERS_HEADERS);
    styleHeaderRow_(sheet, SUBMISSION_ANSWERS_HEADERS.length);
  }

  return sheet;
}

function styleHeaderRow_(sheet, columnCount) {
  const headerRange = sheet.getRange(1, 1, 1, columnCount);
  headerRange
    .setFontWeight("bold")
    .setBackground("#1F5232")
    .setFontColor("#FFFFFF")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle")
    .setWrap(true);
  sheet.setRowHeight(1, 34);
  sheet.setFrozenRows(1);
}

function sendTelegramSummary_(
  payload,
  submissionId,
  timestamp,
  lpStatus,
  strengthsText,
  improvesText,
  redFlagsByPillar,
  totalRedFlags
) {
  try {
    const props = PropertiesService.getScriptProperties();
    const botToken = props.getProperty("TELEGRAM_BOT_TOKEN");
    const chatId = props.getProperty("TELEGRAM_CHAT_ID");

    if (!botToken || !chatId) {
      console.warn(
        "Telegram skipped: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set in Script Properties."
      );
      return false;
    }

    const p = payload.profile;
    const m = payload.metrics;
    const s = payload.scores;

    const waUrl = toWhatsAppUrl_(p.telp);
    const contactHtml = waUrl
      ? '<a href="' + escapeHtml_(waUrl) + '">' + escapeHtml_(p.telp) + "</a>"
      : "<code>" + escapeHtml_(p.telp) + "</code>";

    const lpWarningPrefix = m.lpOk ? "" : "⚠️ ";
    const genderText = p.genderLabel || (p.gender === "F" ? "Perempuan" : "Laki-laki");

    const lines = [
      "🌿 <b>Hasil Baru — Cek Skor BahaGIA</b>",
      "🆔 ID: <code>" + escapeHtml_(submissionId) + "</code>",
      "🕒 " + escapeHtml_(timestamp),
      "",
      "👤 <b>Profil &amp; Kontak</b>",
      "• Nama: <b>" + escapeHtml_(p.nama) + "</b>",
      "• WhatsApp: " + contactHtml,
      "• Usia / Gender: " + escapeHtml_(p.usia) + " thn / " + escapeHtml_(genderText),
      "",
      "⭐ <b>Skor BahaGIA: " + escapeHtml_(s.total) + "/100</b>",
      "• Status: <b>" + escapeHtml_(s.category) + "</b>",
      "",
      "🧬 <b>Data Fisik &amp; Metabolisme</b>",
      "• BB / TB: " + escapeHtml_(p.bb) + " kg / " + escapeHtml_(p.tb) + " cm",
      "• IMT: <b>" + escapeHtml_(m.imt) + "</b> (" + escapeHtml_(m.imtCat) + ")",
      "• Lingkar Pinggang: " +
        escapeHtml_(p.lp) +
        " cm (" +
        lpWarningPrefix +
        escapeHtml_(lpStatus) +
        ")",
      "• Aktivitas: " + escapeHtml_(p.activityLabel),
      "• BMR / TDEE: " + escapeHtml_(m.bmr) + " / " + escapeHtml_(m.tdee) + " Kkal/hari",
      "",
      "📊 <b>Rincian Skor Pilar</b>",
      "• Komposisi Tubuh: " + escapeHtml_(s.bodyScore) + "/10",
      "• Nourish (Pola Makan): " + escapeHtml_(s.nourish) + "/27",
      "• Move (Latihan Fisik): " + escapeHtml_(s.move) + "/18",
      "• Recover (Pemulihan): " + escapeHtml_(s.recover) + "/18",
      "• Hydrate (Hidrasi): " + escapeHtml_(s.hydrate) + "/13",
      "• Balance (Keseimbangan): " + escapeHtml_(s.balance) + "/14",
      "",
      "📝 <b>Ringkasan</b>",
      "• 💪 Kekuatan: " + escapeHtml_(strengthsText),
      "• 🌱 Area Peningkatan: " + escapeHtml_(improvesText),
      "",
      "🚩 <b>Red Flags — Kebiasaan Skor 0–2</b>",
    ];

    if (totalRedFlags === 0) {
      lines.push("• Tidak ada 🎉");
    } else {
      for (let i = 0; i < PILLAR_ORDER.length; i++) {
        const pillar = PILLAR_ORDER[i];
        const items = redFlagsByPillar[pillar];
        if (items && items.length > 0) {
          lines.push("• <b>" + escapeHtml_(pillar) + ":</b>");
          for (let j = 0; j < items.length; j++) {
            const item = items[j];
            if (item.score === 0) {
              lines.push(
                "  🔴 <b>" + escapeHtml_(item.label) + " (Skor 0)</b>"
              );
            } else if (item.score === 1) {
              lines.push(
                "  🟠 " + escapeHtml_(item.label) + " (Skor 1)"
              );
            } else {
              lines.push(
                "  🟡 " + escapeHtml_(item.label) + " (Skor 2)"
              );
            }
          }
        }
      }
    }

    const url =
      "https://api.telegram.org/bot" +
      encodeURIComponent(botToken.trim()) +
      "/sendMessage";
    const response = UrlFetchApp.fetch(url, {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify({
        chat_id: chatId.trim(),
        text: lines.join("\n"),
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      muteHttpExceptions: true,
    });

    const code = response.getResponseCode();
    if (code < 200 || code >= 300) {
      console.error("Telegram API error (" + code + "):", response.getContentText());
      return false;
    }
    return true;
  } catch (telegramErr) {
    console.error("Telegram notification failed:", telegramErr);
    return false;
  }
}

function toWhatsAppUrl_(telp) {
  const digits = String(telp == null ? "" : telp).replace(/\D/g, "");
  if (!digits) return "";
  const normalized = digits.charAt(0) === "0" ? "62" + digits.slice(1) : digits;
  return "https://wa.me/" + normalized;
}

function formatTimestamp_(isoString) {
  const date = isoString ? new Date(isoString) : new Date();
  const validDate = isNaN(date.getTime()) ? new Date() : date;
  const tz = Session.getScriptTimeZone() || "Asia/Jakarta";
  return Utilities.formatDate(validDate, tz, "yyyy-MM-dd HH:mm:ss");
}

function sanitizeCell_(value) {
  const str = String(value == null ? "" : value).trim();
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function formatPhoneCell_(telp) {
  const str = String(telp == null ? "" : telp).trim();
  return "'" + str;
}

function escapeHtml_(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
