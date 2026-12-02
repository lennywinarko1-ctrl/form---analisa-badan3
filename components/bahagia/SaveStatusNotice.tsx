"use client";

import type { SaveStatus } from "@/types/bahagia";

interface SaveStatusNoticeProps {
  status: SaveStatus;
  error: string | null;
  onRetry: () => void;
}

export function SaveStatusNotice({
  status,
  error,
  onRetry,
}: SaveStatusNoticeProps) {
  if (status === "idle") return null;

  return (
    <div
      id="saveResultStatus"
      className={`save-status is-${status}`}
      role="status"
      aria-live="polite"
    >
      {status === "saving" && (
        <span>⏳ Menyimpan hasil skrining kamu...</span>
      )}
      {status === "saved" && (
        <span>✅ Hasil skrining kamu sudah tersimpan!</span>
      )}
      {status === "error" && (
        <div className="save-status-error">
          <span>⚠️ {error ?? "Gagal menyimpan hasil skrining."}</span>
          <button
            type="button"
            className="save-retry"
            onClick={onRetry}
          >
            Coba Lagi
          </button>
        </div>
      )}
    </div>
  );
}
