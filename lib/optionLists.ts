import {
  DENIM_BRANDS,
  FIT_FRUSTRATION_OPTIONS,
  HEIGHT_OPTIONS,
  QuizQuestionConfig,
  THIGH_FIT_OPTIONS,
  WAISTBAND_OPTIONS,
  WAIST_FIT_OPTIONS,
  generateHipRange,
  generateWaistRange,
} from "./types";

export function getOptionsForKey(
  key: QuizQuestionConfig["optionsKey"]
): string[] {
  switch (key) {
    case "height":
      return [...HEIGHT_OPTIONS];
    case "waist":
      return generateWaistRange().map(String);
    case "hip":
      return generateHipRange().map(String);
    case "waistFit":
      return [...WAIST_FIT_OPTIONS];
    case "waistband":
      return [...WAISTBAND_OPTIONS];
    case "thighFit":
      return [...THIGH_FIT_OPTIONS];
    case "brands":
      return [...DENIM_BRANDS];
    case "frustration":
      return [...FIT_FRUSTRATION_OPTIONS];
    default:
      return [];
  }
}
