export type WaistFitPreference = "Snug" | "Slightly Relaxed" | "Relaxed";

export type WaistbandPosition = "High Rise" | "Mid Rise" | "Low Rise";

export type ThighFit = "Fitted" | "Relaxed" | "Loose";

export type FitFrustration =
  | "Waist Gap"
  | "Hip Tightness"
  | "Wrong Length"
  | "Thigh Fit"
  | "Rise Issues"
  | "Other";

export const DENIM_BRANDS = [
  "Levi's",
  "Wrangler",
  "Lee",
  "Diesel",
  "American Eagle",
  "Zara",
  "H&M",
  "Uniqlo",
  "Gap",
  "Calvin Klein",
  "Pepe Jeans",
  "Tommy Hilfiger",
  "Jack & Jones",
  "True Religion",
  "Guess",
  "G-Star Raw",
  "Mango",
  "Forever 21",
  "Roadster",
  "Flying Machine",
] as const;

export type DenimBrand = (typeof DENIM_BRANDS)[number];

export const HEIGHT_OPTIONS = [
  `4'10"`,
  `4'11"`,
  `5'0"`,
  `5'1"`,
  `5'2"`,
  `5'3"`,
  `5'4"`,
  `5'5"`,
  `5'6"`,
  `5'7"`,
  `5'8"`,
  `5'9"`,
  `5'10"`,
  `5'11"`,
  `6'0"`,
  `6'1"`,
  `6'2"`,
] as const;

export type HeightOption = (typeof HEIGHT_OPTIONS)[number];

export const WAIST_FIT_OPTIONS: WaistFitPreference[] = [
  "Snug",
  "Slightly Relaxed",
  "Relaxed",
];

export const WAISTBAND_OPTIONS: WaistbandPosition[] = [
  "High Rise",
  "Mid Rise",
  "Low Rise",
];

export const THIGH_FIT_OPTIONS: ThighFit[] = ["Fitted", "Relaxed", "Loose"];

export const FIT_FRUSTRATION_OPTIONS: FitFrustration[] = [
  "Waist Gap",
  "Hip Tightness",
  "Wrong Length",
  "Thigh Fit",
  "Rise Issues",
  "Other",
];

export function generateWaistRange(): number[] {
  const range: number[] = [];
  for (let i = 24; i <= 52; i++) range.push(i);
  return range;
}

export function generateHipRange(): number[] {
  const range: number[] = [];
  for (let i = 32; i <= 60; i++) range.push(i);
  return range;
}

export interface BrandSizeEntry {
  brand: DenimBrand;
  size: string;
}

export interface FitProfile {
  height: HeightOption | null;
  weight: number | null;
  waist: number | null;
  hip: number | null;
  waistFitPreference: WaistFitPreference | null;
  waistbandPosition: WaistbandPosition | null;
  thighFit: ThighFit | null;
  previousBrands: DenimBrand[];
  brandSizes: BrandSizeEntry[];
  fitFrustration: FitFrustration | null;
  fitFrustrationOther: string | null;
}

export const EMPTY_FIT_PROFILE: FitProfile = {
  height: null,
  weight: null,
  waist: null,
  hip: null,
  waistFitPreference: null,
  waistbandPosition: null,
  thighFit: null,
  previousBrands: [],
  brandSizes: [],
  fitFrustration: null,
  fitFrustrationOther: null,
};

export type QuestionId =
  | "height"
  | "weight"
  | "waist"
  | "hip"
  | "waistFitPreference"
  | "waistbandPosition"
  | "thighFit"
  | "previousBrands"
  | "brandSizes"
  | "fitFrustration";

export type QuestionInputType =
  | "dropdown"
  | "numeric"
  | "single-select"
  | "multi-select"
  | "text"
  | "dynamic-text-list";

export interface QuizQuestionConfig {
  id: QuestionId;
  title: string;
  subtext?: string;
  inputType: QuestionInputType;
  required: boolean;
  optionsKey?:
    | "height"
    | "waist"
    | "hip"
    | "waistFit"
    | "waistband"
    | "thighFit"
    | "brands"
    | "frustration";
  allowSkip?: boolean;
  voicePrompt: string;
}

export type OnboardingMode = "manual" | "voice" | null;

export interface VoiceTurn {
  id: string;
  speaker: "ai" | "user";
  text: string;
  timestamp: number;
}

export type VoiceEngineStatus =
  | "idle"
  | "speaking"
  | "listening"
  | "processing"
  | "error";
