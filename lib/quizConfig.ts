import { QuestionId, QuizQuestionConfig } from "./types";

export const QUIZ_QUESTIONS: QuizQuestionConfig[] = [
  {
    id: "height",
    title: "How tall are you?",
    subtext: "This helps us get your inseam length just right.",
    inputType: "dropdown",
    required: true,
    optionsKey: "height",
    voicePrompt: "First, how tall are you? You can say something like five foot six.",
  },
  {
    id: "weight",
    title: "What's your weight?",
    subtext: "Optional — this helps fine-tune your fit even further.",
    inputType: "numeric",
    required: false,
    allowSkip: true,
    voicePrompt:
      "What's your weight, in pounds? This one's optional, so feel free to say skip.",
  },
  {
    id: "waist",
    title: "What's your waist measurement?",
    subtext: "In inches. Don't have a tape measure? Estimate is fine.",
    inputType: "dropdown",
    required: true,
    optionsKey: "waist",
    voicePrompt: "What's your waist measurement, in inches?",
  },
  {
    id: "hip",
    title: "What's your hip measurement?",
    subtext: "In inches.",
    inputType: "dropdown",
    required: true,
    optionsKey: "hip",
    voicePrompt: "And what's your hip measurement, in inches?",
  },
  {
    id: "waistFitPreference",
    title: "How do you like your waist to fit?",
    inputType: "single-select",
    required: true,
    optionsKey: "waistFit",
    voicePrompt:
      "How do you like your waist to fit — snug, slightly relaxed, or relaxed?",
  },
  {
    id: "waistbandPosition",
    title: "What rise do you prefer?",
    subtext: "Where the waistband sits.",
    inputType: "single-select",
    required: true,
    optionsKey: "waistband",
    voicePrompt:
      "What rise do you prefer — high rise, mid rise, or low rise?",
  },
  {
    id: "thighFit",
    title: "How do you like your thighs to fit?",
    inputType: "single-select",
    required: true,
    optionsKey: "thighFit",
    voicePrompt:
      "How do you like the fit through your thighs — fitted, relaxed, or loose?",
  },
  {
    id: "previousBrands",
    title: "Which denim brands have you worn before?",
    subtext: "Select all that apply.",
    inputType: "multi-select",
    required: true,
    optionsKey: "brands",
    voicePrompt:
      "Which denim brands have you worn before? You can name a few, like Levi's and Wrangler.",
  },
  {
    id: "brandSizes",
    title: "What size did you buy?",
    inputType: "dynamic-text-list",
    required: true,
    voicePrompt: "",
  },
  {
    id: "fitFrustration",
    title: "What's your biggest fit frustration?",
    inputType: "single-select",
    required: true,
    optionsKey: "frustration",
    voicePrompt:
      "Last one — what's your biggest frustration when it comes to jean fit? Waist gap, hip tightness, wrong length, thigh fit, rise issues, or something else?",
  },
];

export function getQuestionIndex(id: QuestionId): number {
  return QUIZ_QUESTIONS.findIndex((q) => q.id === id);
}

export function getNextQuestion(
  currentId: QuestionId,
  selectedBrandsCount: number
): QuizQuestionConfig | null {
  const idx = getQuestionIndex(currentId);
  let nextIdx = idx + 1;

  // Skip the brandSizes question entirely if no brands were selected.
  if (
    QUIZ_QUESTIONS[nextIdx]?.id === "brandSizes" &&
    selectedBrandsCount === 0
  ) {
    nextIdx += 1;
  }

  return QUIZ_QUESTIONS[nextIdx] ?? null;
}

export function getPreviousQuestion(
  currentId: QuestionId,
  selectedBrandsCount: number
): QuizQuestionConfig | null {
  const idx = getQuestionIndex(currentId);
  let prevIdx = idx - 1;

  if (
    QUIZ_QUESTIONS[prevIdx]?.id === "brandSizes" &&
    selectedBrandsCount === 0
  ) {
    prevIdx -= 1;
  }

  return QUIZ_QUESTIONS[prevIdx] ?? null;
}

/**
 * Total number of steps a user will actually see, accounting for the
 * brandSizes question being skipped when no brands are selected.
 */
export function getTotalSteps(selectedBrandsCount: number): number {
  return selectedBrandsCount === 0
    ? QUIZ_QUESTIONS.length - 1
    : QUIZ_QUESTIONS.length;
}

/**
 * 1-indexed step number for the progress bar, accounting for the
 * brandSizes question being removed from the count when skipped.
 */
export function getStepNumber(
  currentId: QuestionId,
  selectedBrandsCount: number
): number {
  const idx = getQuestionIndex(currentId);
  const brandSizesIdx = getQuestionIndex("brandSizes");

  if (selectedBrandsCount === 0 && idx > brandSizesIdx) {
    // One fewer step appears before this point in the skipped case.
    return idx; // equivalent to (idx + 1) - 1
  }

  return idx + 1;
}
