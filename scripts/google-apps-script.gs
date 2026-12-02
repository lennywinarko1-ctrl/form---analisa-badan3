/**
 * Google Apps Script Web App for Cek Skor BahaGIA
 *
 * Responsibilities:
 * 1. Receive screening result JSON via doPost(e) from Next.js (/api/save-result).
 * 2. Auto-create the "Results" sheet tab and formatted header row if empty.
 * 3. Append the screening record safely (with lock + formula-injection protection).
 * 4. Read TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID from Script Properties and send
 *    a formatted summary to Telegram (isolated in try/catch so Sheet saves never fail).
 */

const SHEET_NAME = "Results";

const HEADERS = [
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
];

function doPost(e) {
  const lock = LockService.getScriptLock();

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, error: "Empty request body." });
    }

    const payload = JSON.parse(e.postData.contents);
    if (!payload || !payload.profile || !payload.metrics || !payload.scores) {
      return jsonResponse_({ ok: false, error: "Invalid payload structure." });
    }

    lock.waitLock(10000);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
    }

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
      headerRange
        .setFontWeight("bold")
        .setBackground("#1F5232")
        .setFontColor("#FFFFFF")
        .setHorizontalAlignment("center")
        .setVerticalAlignment("middle")
        .setWrap(true);
      sheet.setRowHeight(1, 34);
      sheet.setFrozenRows(1);
      // Format phone number column (C) as plain text to preserve leading zeros / "+"
      sheet.getRange("C:C").setNumberFormat("@");
    }

    const p = payload.profile;
    const m = payload.metrics;
    const s = payload.scores;
    const ins = payload.insights || { strengths: [], improves: [] };

    const timestamp = formatTimestamp_(payload.submittedAt);
    const lpStatus = m.lpOk ? "Ideal" : "Melebihi Batas";
    const strengthsText =
      Array.isArray(ins.strengths) && ins.strengths.length > 0
        ? ins.strengths.join(", ")
        : "-";
    const improvesText =
      Array.isArray(ins.improves) && ins.improves.length > 0
        ? ins.improves.join(", ")
        : "-";

    const row = [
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
    ];

    sheet.appendRow(row);
    lock.releaseLock();

    const telegramSent = sendTelegramSummary_(payload, timestamp, lpStatus, strengthsText, improvesText);

    return jsonResponse_({
      ok: true,
      sheet: SHEET_NAME,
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

function sendTelegramSummary_(payload, timestamp, lpStatus, strengthsText, improvesText) {
  try {
    const props = PropertiesService.getScriptProperties();
    const botToken = props.getProperty("TELEGRAM_BOT_TOKEN");
    const chatId = props.getProperty("TELEGRAM_CHAT_ID");

    if (!botToken || !chatId) {
      console.warn("Telegram skipped: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set in Script Properties.");
      return false;
    }

    const p = payload.profile;
    const m = payload.metrics;
    const s = payload.scores;

    const lines = [
      "🌿 <b>Hasil Baru — Cek Skor BahaGIA</b>",
      "",
      "👤 <b>Profil Peserta</b>",
      "• Nama: <b>" + escapeHtml_(p.nama) + "</b>",
      "• No. Telp: <code>" + escapeHtml_(p.telp) + "</code>",
      "• Usia / Gender: " + escapeHtml_(p.usia) + " thn / " + escapeHtml_(p.genderLabel || p.gender),
      "• BB / TB / LP: " + escapeHtml_(p.bb) + " kg / " + escapeHtml_(p.tb) + " cm / " + escapeHtml_(p.lp) + " cm (" + escapeHtml_(lpStatus) + ")",
      "• Aktivitas: " + escapeHtml_(p.activityLabel),
      "",
      "📊 <b>Komposisi & Energi</b>",
      "• IMT: <b>" + escapeHtml_(m.imt) + "</b> (" + escapeHtml_(m.imtCat) + ")",
      "• BMR / TDEE: " + escapeHtml_(m.bmr) + " / " + escapeHtml_(m.tdee) + " Kkal/hari",
      "",
      "⭐ <b>Skor BahaGIA: " + escapeHtml_(s.total) + "/100 — " + escapeHtml_(s.category) + "</b>",
      "• Komposisi Tubuh: " + escapeHtml_(s.bodyScore) + "/10",
      "• Pola Makan (Nourish): " + escapeHtml_(s.nourish) + "/27",
      "• Latihan Fisik (Move): " + escapeHtml_(s.move) + "/18",
      "• Pemulihan (Recover): " + escapeHtml_(s.recover) + "/18",
      "• Hidrasi (Hydrate): " + escapeHtml_(s.hydrate) + "/13",
      "• Keseimbangan (Balance): " + escapeHtml_(s.balance) + "/14",
      "",
      "💪 <b>Kekuatan:</b> " + escapeHtml_(strengthsText),
      "🌱 <b>Perlu Ditingkatkan:</b> " + escapeHtml_(improvesText),
      "",
      "🕒 <i>" + escapeHtml_(timestamp) + "</i>",
    ];

    const url = "https://api.telegram.org/bot" + encodeURIComponent(botToken.trim()) + "/sendMessage";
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
