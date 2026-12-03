# Setup Guide: Google Sheets + Telegram via Google Apps Script

This guide walks through deploying `scripts/google-apps-script.gs` so every completed **Cek Skor BahaGIA** screening is stored relationally across 3 Google Sheets tabs and sends a formatted summary (including clickable WhatsApp links and grouped score-0 Red Flags) to Telegram—without exposing your Telegram Bot Token in Next.js.

---

## Step 1: Create a Telegram Bot & Get Your Chat ID

1. Open Telegram and start a chat with **[@BotFather](https://t.me/BotFather)**.
2. Send `/newbot` and follow the prompts to choose a name and username.
3. Copy the **Bot Token** provided by `@BotFather` (looks like `123456789:ABCdefGHIjklMNO...`).
4. Obtain your target `chat_id`:
   - **Personal chat**: Send a message to your new bot, then open `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates` in your browser and copy `message.chat.id`.
   - **Group / Channel**: Add your bot to the group/channel, send a message in the group, and check `getUpdates` for the negative group ID (e.g., `-1001234567890`).

---

## Step 2: Create the Google Sheet & Apps Script

1. Go to [Google Sheets](https://sheets.google.com) and create a new spreadsheet (e.g., `Cek Skor BahaGIA Results`).
2. From the top menu, click **Extensions → Apps Script**.
3. Delete any starter code in `Code.gs`.
4. Copy the entire contents of `scripts/google-apps-script.gs` from this repository and paste it into `Code.gs`.
5. Click **Save** (or press `Ctrl+S` / `Cmd+S`).

> Note: You do **not** need to manually create any tabs or headers. On the first submission, the script automatically creates and formats all 3 relational tabs with frozen header rows:
> - **`Submissions`**: 1 row per screening (24 profile/metric/score/insight columns + `Submission_ID` in `BG-YYYYMMDD-XXXX` format, `Schema_Version`, and `Answer_Vector` as comma-separated Q1..Q27 option indices).
> - **`Master_Questions`**: Auto-seeded `v1` catalog of all 27 questions (`Schema_Version`, `Question_ID`, `Pillar`, `Question_Text`, `Opt_0_Text`..`Opt_3_Score`).
> - **`Submission_Answers`**: Relational detail rows (`Submission_ID`, `Schema_Version`, `Question_ID`, `Option_Index`, `Score`) written in a single batch `setValues()` call (27 rows per submission).

---

## Step 3: Add Telegram Secrets to Apps Script Properties

1. In the Apps Script editor, click the **Project Settings** (gear icon) in the left sidebar.
2. Scroll down to **Script Properties** and click **Add script property**.
3. Add these two properties:
   - `TELEGRAM_BOT_TOKEN` → your bot token from `@BotFather`
   - `TELEGRAM_CHAT_ID` → your destination user or group chat ID
4. Click **Save script properties**.

---

## Step 4: Deploy as a Web App

1. Click **Deploy → New deployment** in the top-right corner of the Apps Script editor.
2. Click the gear icon next to **Select type** and choose **Web app**.
3. Configure the deployment:
   - **Description**: `Cek Skor BahaGIA Webhook v2`
   - **Execute as**: `Me`
   - **Who has access**: `Anyone` *(required so your Next.js server can POST to it without interactive OAuth)*
4. Click **Deploy**.
5. Authorize the requested permissions when prompted (click **Advanced → Go to ... (unsafe)** if Google shows an unverified personal script warning).
6. Copy the **Web app URL** (it ends in `/exec`, e.g. `https://script.google.com/macros/s/AKfycb.../exec`).

---

## Step 5: Configure `GOOGLE_SHEETS_WEBHOOK_URL` in Next.js

Add the copied `/exec` URL to your server environment:

- **Local development**: Create `.env.local` in the project root (never commit it):
  ```env
  GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
  ```
- **AI Studio / Production Hosting**: Set `GOOGLE_SHEETS_WEBHOOK_URL` in your environment variables / Secrets settings, then restart the server.

---

## Telegram Notification Format

Each submission triggers an HTML-formatted message (`disable_web_page_preview: true`) containing:
- `Submission_ID` (`BG-YYYYMMDD-XXXX`) & `Timestamp`
- **Profil & Kontak** with a clickable Indonesian WhatsApp link (`https://wa.me/62...`)
- **Skor BahaGIA** (`/100`) & Status
- **Data Fisik & Metabolisme** (BB/TB, IMT, Lingkar Pinggang with `⚠️` when exceeding limits, Aktivitas, BMR/TDEE)
- **Rincian Skor Pilar** & **Ringkasan** (Kekuatan & Area Peningkatan)
- **🚩 Red Flags — Kebiasaan Skor 0–2** grouped by Pillar (`Nourish`, `Move`, `Recover`, `Hydrate`, `Balance`), sorted lowest-first with `🔴` bold highlight for score `0` (and `🟠`/`🟡` for scores `1–2`), omitting pillars with zero flags or showing `Tidak ada 🎉` if none exist.

---

## Troubleshooting

- **Upgrading from an older script version**: Whenever you modify `Code.gs`, you must choose **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy** for changes to take effect on the existing `/exec` URL.
- **503 Error in app**: `GOOGLE_SHEETS_WEBHOOK_URL` is missing or empty on the server. Set it and restart Next.js.
- **Row saved to Sheet, but no Telegram message**: Verify `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` in Apps Script **Project Settings → Script Properties**, and ensure you have sent at least one message to the bot (or added it to the target group). Check **Executions** in the Apps Script sidebar for logged errors.
