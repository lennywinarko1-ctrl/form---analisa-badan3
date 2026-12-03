import { NextRequest, NextResponse } from "next/server";
import { QUESTIONS, SCHEMA_VERSION } from "@/lib/bahagia-constants";
import type { SaveResultPayload, SaveResultResponse } from "@/types/bahagia";

const ALLOWED_ACTIVITIES = new Set([1.2, 1.375, 1.55, 1.725, 1.9]);
const BLOCKED_HOSTS = new Set(["localhost", "127.0.0.1", "0.0.0.0", "::1"]);
const SUBMISSION_ID_PATTERN = /^BG-\d{8}-[A-Z0-9]{4}$/;

function isFiniteInRange(value: unknown, min: number, max: number): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= min &&
    value <= max
  );
}

function isNonEmptyString(value: unknown, maxLen = 200): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim().length <= maxLen
  );
}

function isStringArray(value: unknown, maxItems = 10): value is string[] {
  return (
    Array.isArray(value) &&
    value.length <= maxItems &&
    value.every((item) => isNonEmptyString(item, 80))
  );
}

function validateWebhookUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    if (
      BLOCKED_HOSTS.has(host) ||
      host.endsWith(".local") ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      host.startsWith("169.254.")
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function parseAndValidatePayload(body: unknown): {
  data?: SaveResultPayload;
  error?: string;
} {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Invalid request payload." };
  }

  const raw = body as Record<string, unknown>;
  const submissionId = raw.submissionId;
  const schemaVersion = raw.schemaVersion;
  const rawAnswers = raw.answers as Record<string, unknown> | undefined;
  const profile = raw.profile as Record<string, unknown> | undefined;
  const metrics = raw.metrics as Record<string, unknown> | undefined;
  const scores = raw.scores as Record<string, unknown> | undefined;
  const insights = raw.insights as Record<string, unknown> | undefined;

  if (
    typeof submissionId !== "string" ||
    !SUBMISSION_ID_PATTERN.test(submissionId.trim())
  ) {
    return { error: "Invalid submissionId format." };
  }

  if (schemaVersion !== SCHEMA_VERSION) {
    return { error: "Unsupported schemaVersion." };
  }

  if (!rawAnswers || typeof rawAnswers !== "object" || Array.isArray(rawAnswers)) {
    return { error: "Missing or invalid answers map." };
  }

  const normalizedAnswers: Record<number, number> = {};
  for (const question of QUESTIONS) {
    const val = rawAnswers[String(question.id)];
    if (
      typeof val !== "number" ||
      !Number.isInteger(val) ||
      val < 0 ||
      val >= question.o.length
    ) {
      return { error: `Invalid answer for question ${question.id}.` };
    }
    normalizedAnswers[question.id] = val;
  }

  if (!profile || !metrics || !scores || !insights) {
    return { error: "Missing required result sections." };
  }

  if (
    !isNonEmptyString(profile.nama, 120) ||
    profile.nama.replace(/[^\p{L}]/gu, "").length < 3
  ) {
    return { error: "Invalid profile name." };
  }

  if (
    !isNonEmptyString(profile.telp, 30) ||
    !/^\+?[0-9]+$/.test(profile.telp.trim())
  ) {
    return { error: "Invalid phone number." };
  }

  if (
    !isFiniteInRange(profile.usia, 13, 99) ||
    !Number.isInteger(profile.usia)
  ) {
    return { error: "Invalid age." };
  }

  if (profile.gender !== "F" && profile.gender !== "M") {
    return { error: "Invalid gender." };
  }

  if (
    !isFiniteInRange(profile.bb, 20, 350) ||
    !isFiniteInRange(profile.tb, 100, 260) ||
    !isFiniteInRange(profile.lp, 30, 250)
  ) {
    return { error: "Invalid body measurements." };
  }

  if (
    typeof profile.activityMultiplier !== "number" ||
    !ALLOWED_ACTIVITIES.has(profile.activityMultiplier) ||
    !isNonEmptyString(profile.activityLabel, 120)
  ) {
    return { error: "Invalid activity level." };
  }

  if (
    !isFiniteInRange(metrics.imt, 5, 120) ||
    !isNonEmptyString(metrics.imtCat, 80) ||
    !isFiniteInRange(metrics.imtScore, 0, 5) ||
    typeof metrics.lpOk !== "boolean" ||
    !isFiniteInRange(metrics.lpScore, 0, 5) ||
    !isFiniteInRange(metrics.bmr, 300, 10000) ||
    !isFiniteInRange(metrics.tdee, 300, 15000)
  ) {
    return { error: "Invalid computed metrics." };
  }

  if (
    !isFiniteInRange(scores.total, 0, 100) ||
    !isNonEmptyString(scores.category, 80) ||
    !isFiniteInRange(scores.bodyScore, 0, 10) ||
    !isFiniteInRange(scores.nourish, 0, 27) ||
    !isFiniteInRange(scores.move, 0, 18) ||
    !isFiniteInRange(scores.recover, 0, 18) ||
    !isFiniteInRange(scores.hydrate, 0, 13) ||
    !isFiniteInRange(scores.balance, 0, 14)
  ) {
    return { error: "Invalid score breakdown." };
  }

  if (!isStringArray(insights.strengths) || !isStringArray(insights.improves)) {
    return { error: "Invalid insights data." };
  }

  const submittedAt = isNonEmptyString(raw.submittedAt, 50)
    ? raw.submittedAt.trim()
    : new Date().toISOString();

  return {
    data: {
      submissionId: submissionId.trim(),
      schemaVersion: SCHEMA_VERSION,
      submittedAt,
      answers: normalizedAnswers,
      profile: {
        nama: profile.nama.trim(),
        telp: profile.telp.trim(),
        usia: profile.usia,
        gender: profile.gender,
        genderLabel: profile.gender === "F" ? "Perempuan" : "Laki-laki",
        bb: profile.bb,
        tb: profile.tb,
        lp: profile.lp,
        activityMultiplier: profile.activityMultiplier,
        activityLabel: profile.activityLabel.trim(),
      },
      metrics: {
        imt: metrics.imt,
        imtCat: metrics.imtCat.trim(),
        imtScore: metrics.imtScore,
        lpOk: metrics.lpOk,
        lpScore: metrics.lpScore,
        bmr: metrics.bmr,
        tdee: metrics.tdee,
      },
      scores: {
        total: scores.total,
        category: scores.category.trim(),
        bodyScore: scores.bodyScore,
        nourish: scores.nourish,
        move: scores.move,
        recover: scores.recover,
        hydrate: scores.hydrate,
        balance: scores.balance,
      },
      insights: {
        strengths: insights.strengths.map((s) => s.trim()),
        improves: insights.improves.map((s) => s.trim()),
      },
    },
  };
}

export async function POST(
  req: NextRequest
): Promise<NextResponse<SaveResultResponse>> {
  const rawWebhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
  if (!rawWebhookUrl) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Penyimpanan ke Google Sheets belum dikonfigurasi (GOOGLE_SHEETS_WEBHOOK_URL belum diset).",
      },
      { status: 503 }
    );
  }

  const webhookUrl = validateWebhookUrl(rawWebhookUrl);
  if (!webhookUrl) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Konfigurasi GOOGLE_SHEETS_WEBHOOK_URL tidak valid. Pastikan menggunakan URL HTTPS Google Apps Script.",
      },
      { status: 500 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Format JSON tidak valid." },
      { status: 400 }
    );
  }

  const validated = parseAndValidatePayload(body);
  if (!validated.data) {
    return NextResponse.json(
      { ok: false, error: validated.error ?? "Data hasil skrining tidak valid." },
      { status: 400 }
    );
  }

  try {
    const upstreamResponse = await fetch(webhookUrl.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(validated.data),
      redirect: "follow",
      signal: AbortSignal.timeout(12000),
    });

    if (!upstreamResponse.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: `Gagal menyimpan ke Google Sheets (status ${upstreamResponse.status}).`,
        },
        { status: 502 }
      );
    }

    const contentType = upstreamResponse.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      const upstreamJson = (await upstreamResponse.json()) as {
        ok?: boolean;
        error?: string;
      };
      if (upstreamJson.ok === false) {
        return NextResponse.json(
          {
            ok: false,
            error:
              upstreamJson.error ||
              "Google Apps Script menolak penyimpanan data.",
          },
          { status: 502 }
        );
      }
    }

    return NextResponse.json({
      ok: true,
      message: "Hasil skrining berhasil tersimpan.",
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Tidak dapat menghubungi server Google Sheets. Silakan coba lagi.",
      },
      { status: 502 }
    );
  }
}
