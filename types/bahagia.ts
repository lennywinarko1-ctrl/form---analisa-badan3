export type ScreenId =
  | "scr-landing"
  | "scr-data"
  | "scr-snapshot"
  | "scr-quiz"
  | "scr-result"
  | "scr-energy"
  | "scr-program";

export type Gender = "F" | "M" | null;

export type PillarKey = "nourish" | "move" | "recover" | "hydrate" | "balance";

export type StepIconType = "person" | "q" | "check";

export interface PillarConfig {
  name: string;
  ic: string;
  desc: string;
  img: string;
  max: number;
  color: string;
  banner: string;
  tint: string;
}

export interface Question {
  id: number;
  p: PillarKey;
  t: string;
  plateImg?: string;
  o: [string, number][];
}

export interface UserProfile {
  nama: string;
  telp: string;
  usia: string;
  gender: Gender;
  bb: string;
  tb: string;
  lp: string;
  act: string;
}

export interface ComputedMetrics {
  imt: number;
  imtCat: string;
  imtScore: number;
  imtTone: string;
  lpOk: boolean;
  lpScore: number;
  bmr: number;
  tdee: number;
}

export interface ShareRow {
  name: string;
  score: number;
  max: number;
  note: string;
  pct: number;
  tint: string;
  head: string;
}

export interface ResultRow {
  key: PillarKey | null;
  name: string;
  score: number;
  max: number;
  color: string;
  note: string;
}

export interface RankedPillar {
  k: PillarKey;
  P: PillarConfig;
  pct: number;
  score: number;
}

export interface ResultLabel {
  min: number;
  label: string;
  emoji: string;
  ring: string;
  pose: string;
  bg: string;
  color: string;
  msg: string;
}

export interface ResultData {
  total: number;
  labelObj: ResultLabel;
  rows: ResultRow[];
  strengths: RankedPillar[];
  improves: RankedPillar[];
  shareRows: ShareRow[];
}

export interface ProgramItem {
  title: string;
  desc: string;
  spec: string;
  img: string;
  href: string;
}

export interface ProgressMeta {
  visible: boolean;
  step: number;
  title: string;
  sub: string;
  icon: StepIconType;
  showBack: boolean;
}

export type SaveStatus = "idle" | "saving" | "saved" | "error";

export interface SaveResultPayload {
  submissionId: string;
  schemaVersion: "v1";
  submittedAt: string;
  answers: Record<number, number>;
  profile: {
    nama: string;
    telp: string;
    usia: number;
    gender: "F" | "M";
    genderLabel: string;
    bb: number;
    tb: number;
    lp: number;
    activityMultiplier: number;
    activityLabel: string;
  };
  metrics: {
    imt: number;
    imtCat: string;
    imtScore: number;
    lpOk: boolean;
    lpScore: number;
    bmr: number;
    tdee: number;
  };
  scores: {
    total: number;
    category: string;
    bodyScore: number;
    nourish: number;
    move: number;
    recover: number;
    hydrate: number;
    balance: number;
  };
  insights: {
    strengths: string[];
    improves: string[];
  };
}

export interface SaveResultResponse {
  ok: boolean;
  message?: string;
  error?: string;
}

