"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { generateShareImageBlob } from "@/lib/bahagia-utils";
import type { ResultData, ScreenId } from "@/types/bahagia";

export function useShareScore(
  screen: ScreenId,
  resultData: ResultData | null,
  appRef: RefObject<HTMLDivElement | null>
) {
  const [isSharing, setIsSharing] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const shareBlobRef = useRef<Promise<Blob | null> | null>(null);

  const prepareShareImage = useCallback(async (): Promise<Blob | null> => {
    if (!resultData || !appRef.current) return null;
    return generateShareImageBlob(resultData, appRef.current);
  }, [resultData, appRef]);

  useEffect(() => {
    if (screen !== "scr-result" || !resultData) return;

    const shareTimeout = setTimeout(() => {
      shareBlobRef.current = prepareShareImage();
    }, 1500);

    return () => {
      clearTimeout(shareTimeout);
    };
  }, [screen, resultData, prepareShareImage]);

  const showShareToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3800);
  }, []);

  const handleShareToInstagram = useCallback(async () => {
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
  }, [resultData, prepareShareImage, showShareToast]);

  return {
    isSharing,
    toastMsg,
    handleShareToInstagram,
  };
}
