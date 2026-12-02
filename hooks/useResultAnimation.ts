"use client";

import { useEffect, useState } from "react";
import type { ResultData, ScreenId } from "@/types/bahagia";

export function useResultAnimation(
  screen: ScreenId,
  resultData: ResultData | null
) {
  const [displayScore, setDisplayScore] = useState(0);
  const [ringAnimate, setRingAnimate] = useState(false);
  const [barAnimate, setBarAnimate] = useState(false);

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

    return () => {
      clearInterval(intervalId);
      cancelAnimationFrame(rafId);
    };
  }, [screen, resultData]);

  return { displayScore, ringAnimate, barAnimate };
}
