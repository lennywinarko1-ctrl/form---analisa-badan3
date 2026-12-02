"use client";

import { useCallback, useMemo, useState } from "react";
import { PILLARS, QUESTIONS, TOTAL_STEPS } from "@/lib/bahagia-constants";
import {
  computeResultData,
  validateAndComputeProfile,
} from "@/lib/bahagia-utils";
import type {
  ComputedMetrics,
  ProgressMeta,
  ScreenId,
  StepIconType,
  UserProfile,
} from "@/types/bahagia";

const INITIAL_PROFILE: UserProfile = {
  nama: "",
  telp: "",
  usia: "",
  gender: null,
  bb: "",
  tb: "",
  lp: "",
  act: "",
};

export function useBahagiaQuiz() {
  const [screen, setScreen] = useState<ScreenId>("scr-landing");
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [dataError, setDataError] = useState("");
  const [metrics, setMetrics] = useState<ComputedMetrics | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [chosenOptions, setChosenOptions] = useState<Record<number, number>>(
    {}
  );

  const navigateScreen = useCallback((next: ScreenId) => {
    setScreen(next);
    window.scrollTo({ top: 0 });
  }, []);

  const progressMeta = useMemo<ProgressMeta>(() => {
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

  const handleBack = useCallback(() => {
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
  }, [screen, qIndex, navigateScreen]);

  const updateProfileField = useCallback(
    <K extends keyof UserProfile>(field: K, value: UserProfile[K]) => {
      setDataError("");
      setProfile((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleSubmitData = useCallback(() => {
    const { error, metrics: computed } = validateAndComputeProfile(profile);
    if (error || !computed) {
      setDataError(error ?? "Lengkapi semua data dulu ya 🙏");
      return;
    }

    setDataError("");
    setMetrics(computed);
    navigateScreen("scr-snapshot");
  }, [profile, navigateScreen]);

  const startQuiz = useCallback(() => {
    setQIndex(0);
    navigateScreen("scr-quiz");
  }, [navigateScreen]);

  const handleAnswer = useCallback(
    (optionIndex: number) => {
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
    },
    [qIndex, navigateScreen]
  );

  const resultData = useMemo(
    () => computeResultData(answers, metrics),
    [answers, metrics]
  );

  const currentQuestion = QUESTIONS[qIndex];
  const currentPillar = PILLARS[currentQuestion.p];

  return {
    screen,
    profile,
    dataError,
    metrics,
    qIndex,
    chosenOptions,
    progressMeta,
    resultData,
    currentQuestion,
    currentPillar,
    navigateScreen,
    handleBack,
    updateProfileField,
    handleSubmitData,
    startQuiz,
    handleAnswer,
  };
}
