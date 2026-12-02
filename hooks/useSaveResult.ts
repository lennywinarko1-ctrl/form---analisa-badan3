"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { buildSaveResultPayload } from "@/lib/bahagia-utils";
import type {
  ComputedMetrics,
  ResultData,
  SaveResultPayload,
  SaveResultResponse,
  SaveStatus,
  ScreenId,
  UserProfile,
} from "@/types/bahagia";

export function useSaveResult(
  screen: ScreenId,
  profile: UserProfile,
  metrics: ComputedMetrics | null,
  resultData: ResultData | null
) {
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [saveError, setSaveError] = useState<string | null>(null);
  const lastSavedSignatureRef = useRef<string | null>(null);
  const lastPayloadRef = useRef<SaveResultPayload | null>(null);

  const postResult = useCallback(
    async (
      payload: SaveResultPayload,
      signature: string,
      signal?: AbortSignal
    ) => {
      setSaveStatus("saving");
      setSaveError(null);

      try {
        const res = await fetch("/api/save-result", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal,
        });

        const data = (await res.json()) as SaveResultResponse;

        if (!res.ok || !data.ok) {
          setSaveStatus("error");
          setSaveError(
            data.error ?? "Gagal menyimpan hasil skrining. Silakan coba lagi."
          );
          return;
        }

        lastSavedSignatureRef.current = signature;
        setSaveStatus("saved");
        setSaveError(null);
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        setSaveStatus("error");
        setSaveError(
          "Koneksi terganggu saat menyimpan hasil skrining. Silakan coba lagi."
        );
      }
    },
    []
  );

  useEffect(() => {
    if (screen !== "scr-result" || !metrics || !resultData) return;

    const payload = buildSaveResultPayload(profile, metrics, resultData);
    if (!payload) return;

    const signature = JSON.stringify({
      profile: payload.profile,
      scores: payload.scores,
    });

    lastPayloadRef.current = payload;

    if (lastSavedSignatureRef.current === signature) {
      return;
    }

    const controller = new AbortController();
    const timerId = setTimeout(() => {
      void postResult(payload, signature, controller.signal);
    }, 0);

    return () => {
      clearTimeout(timerId);
      controller.abort();
    };
  }, [screen, profile, metrics, resultData, postResult]);

  const retrySave = useCallback(() => {
    const payload = lastPayloadRef.current;
    if (!payload) return;

    const signature = JSON.stringify({
      profile: payload.profile,
      scores: payload.scores,
    });

    void postResult(payload, signature);
  }, [postResult]);

  return {
    saveStatus,
    saveError,
    retrySave,
  };
}
