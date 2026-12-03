"use client";

import { useRef } from "react";
import { EnergyScreen } from "@/components/bahagia/EnergyScreen";
import { LandingScreen } from "@/components/bahagia/LandingScreen";
import { ProfileFormScreen } from "@/components/bahagia/ProfileFormScreen";
import { ProgramScreen } from "@/components/bahagia/ProgramScreen";
import { ProgressHeader } from "@/components/bahagia/ProgressHeader";
import { QuizScreen } from "@/components/bahagia/QuizScreen";
import { ResultHero } from "@/components/bahagia/ResultHero";
import { ResultScreen } from "@/components/bahagia/ResultScreen";
import { SnapshotScreen } from "@/components/bahagia/SnapshotScreen";
import { Topbar } from "@/components/bahagia/Topbar";
import { useBahagiaQuiz } from "@/hooks/useBahagiaQuiz";
import { useResultAnimation } from "@/hooks/useResultAnimation";
import { useSaveResult } from "@/hooks/useSaveResult";
import { useShareScore } from "@/hooks/useShareScore";
import "./style.css";

export default function CekSkorBahagiaPage() {
  const appRef = useRef<HTMLDivElement | null>(null);

  const {
    screen,
    profile,
    dataError,
    metrics,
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
  } = useBahagiaQuiz();

  const { displayScore, ringAnimate, barAnimate } = useResultAnimation(
    screen,
    resultData
  );

  const { isSharing, toastMsg, handleShareToInstagram } = useShareScore(
    screen,
    resultData,
    appRef
  );

  const { saveStatus, saveError, retrySave } = useSaveResult(
    screen,
    profile,
    metrics,
    resultData,
    chosenOptions
  );

  return (
    <div id="bahagia-score-app" ref={appRef}>
      <div className="wrap">
        <Topbar />

        <ProgressHeader progressMeta={progressMeta} onBack={handleBack} />

        {screen === "scr-landing" && (
          <LandingScreen onStart={() => navigateScreen("scr-data")} />
        )}

        {screen === "scr-data" && (
          <ProfileFormScreen
            profile={profile}
            dataError={dataError}
            onUpdateField={updateProfileField}
            onSubmit={handleSubmitData}
          />
        )}

        {screen === "scr-snapshot" && metrics && (
          <SnapshotScreen
            metrics={metrics}
            waistCircumference={profile.lp}
            onBack={handleBack}
            onStartQuiz={startQuiz}
          />
        )}

        {screen === "scr-quiz" && (
          <QuizScreen
            currentQuestion={currentQuestion}
            currentPillar={currentPillar}
            chosenOptionIndex={chosenOptions[currentQuestion.id]}
            onAnswer={handleAnswer}
            onBack={handleBack}
          />
        )}

        {(screen === "scr-result" || screen === "scr-energy") && resultData && (
          <ResultHero
            resultData={resultData}
            displayScore={displayScore}
            ringAnimate={ringAnimate}
          />
        )}

        {screen === "scr-result" && resultData && (
          <ResultScreen
            resultData={resultData}
            barAnimate={barAnimate}
            isSharing={isSharing}
            saveStatus={saveStatus}
            saveError={saveError}
            onRetrySave={retrySave}
            onShare={handleShareToInstagram}
            onNext={() => navigateScreen("scr-program")}
          />
        )}

        {screen === "scr-energy" && metrics && resultData && (
          <EnergyScreen
            metrics={metrics}
            resultData={resultData}
            onGoToPrograms={() => navigateScreen("scr-program")}
          />
        )}

        {screen === "scr-program" && (
          <ProgramScreen onBack={handleBack} />
        )}
      </div>

      {toastMsg && (
        <div id="shareToast" className="share-toast show">
          {toastMsg}
        </div>
      )}
    </div>
  );
}