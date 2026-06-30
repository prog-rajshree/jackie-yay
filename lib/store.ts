import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  BrandSizeEntry,
  DenimBrand,
  EMPTY_FIT_PROFILE,
  FitFrustration,
  FitProfile,
  HeightOption,
  OnboardingMode,
  QuestionId,
  ThighFit,
  WaistFitPreference,
  WaistbandPosition,
} from "./types";
import { getQuestionIndex, QUIZ_QUESTIONS } from "./quizConfig";

interface OnboardingState {
  mode: OnboardingMode;
  profile: FitProfile;
  currentQuestionId: QuestionId;
  isComplete: boolean;

  setMode: (mode: OnboardingMode) => void;
  setHeight: (value: HeightOption) => void;
  setWeight: (value: number | null) => void;
  setWaist: (value: number) => void;
  setHip: (value: number) => void;
  setWaistFitPreference: (value: WaistFitPreference) => void;
  setWaistbandPosition: (value: WaistbandPosition) => void;
  setThighFit: (value: ThighFit) => void;
  toggleBrand: (brand: DenimBrand) => void;
  setBrandSize: (brand: DenimBrand, size: string) => void;
  setFitFrustration: (value: FitFrustration) => void;
  setFitFrustrationOther: (value: string) => void;

  goToQuestion: (id: QuestionId) => void;
  setComplete: (value: boolean) => void;
  resetQuiz: () => void;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      mode: null,
      profile: { ...EMPTY_FIT_PROFILE },
      currentQuestionId: QUIZ_QUESTIONS[0].id,
      isComplete: false,

      setMode: (mode) => set({ mode }),

      setHeight: (value) =>
        set((state) => ({ profile: { ...state.profile, height: value } })),

      setWeight: (value) =>
        set((state) => ({ profile: { ...state.profile, weight: value } })),

      setWaist: (value) =>
        set((state) => ({ profile: { ...state.profile, waist: value } })),

      setHip: (value) =>
        set((state) => ({ profile: { ...state.profile, hip: value } })),

      setWaistFitPreference: (value) =>
        set((state) => ({
          profile: { ...state.profile, waistFitPreference: value },
        })),

      setWaistbandPosition: (value) =>
        set((state) => ({
          profile: { ...state.profile, waistbandPosition: value },
        })),

      setThighFit: (value) =>
        set((state) => ({ profile: { ...state.profile, thighFit: value } })),

      toggleBrand: (brand) =>
        set((state) => {
          const exists = state.profile.previousBrands.includes(brand);
          const previousBrands = exists
            ? state.profile.previousBrands.filter((b) => b !== brand)
            : [...state.profile.previousBrands, brand];

          // Remove any brandSizes entry for a brand that was just deselected.
          const brandSizes = exists
            ? state.profile.brandSizes.filter((b) => b.brand !== brand)
            : state.profile.brandSizes;

          return {
            profile: { ...state.profile, previousBrands, brandSizes },
          };
        }),

      setBrandSize: (brand, size) =>
        set((state) => {
          const existingIdx = state.profile.brandSizes.findIndex(
            (b) => b.brand === brand
          );
          let brandSizes: BrandSizeEntry[];
          if (existingIdx >= 0) {
            brandSizes = [...state.profile.brandSizes];
            brandSizes[existingIdx] = { brand, size };
          } else {
            brandSizes = [...state.profile.brandSizes, { brand, size }];
          }
          return { profile: { ...state.profile, brandSizes } };
        }),

      setFitFrustration: (value) =>
        set((state) => ({
          profile: { ...state.profile, fitFrustration: value },
        })),

      setFitFrustrationOther: (value) =>
        set((state) => ({
          profile: { ...state.profile, fitFrustrationOther: value },
        })),

      goToQuestion: (id) => set({ currentQuestionId: id }),

      setComplete: (value) => set({ isComplete: value }),

      resetQuiz: () =>
        set({
          mode: null,
          profile: { ...EMPTY_FIT_PROFILE },
          currentQuestionId: QUIZ_QUESTIONS[0].id,
          isComplete: false,
        }),
    }),
    {
      name: "jackie-jeans-onboarding-storage",
      version: 1,
    }
  )
);

export function questionIndexOf(id: QuestionId): number {
  return getQuestionIndex(id);
}
