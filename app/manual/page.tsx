"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { ProgressBar } from "@/components/ProgressBar";
import { QuestionCard } from "@/components/QuestionCard";
import { DropdownInput } from "@/components/inputs/DropdownInput";
import { SingleSelectInput } from "@/components/inputs/SingleSelectInput";
import { MultiSelectInput } from "@/components/inputs/MultiSelectInput";
import { NumericInput } from "@/components/inputs/NumericInput";
import { BrandSizeList } from "@/components/inputs/BrandSizeList";
import { useOnboardingStore } from "@/lib/store";
import {
  QUIZ_QUESTIONS,
  getNextQuestion,
  getPreviousQuestion,
  getStepNumber,
  getTotalSteps,
} from "@/lib/quizConfig";
import { getOptionsForKey } from "@/lib/optionLists";
import {
  DenimBrand,
  FitFrustration,
  HeightOption,
  ThighFit,
  WaistbandPosition,
  WaistFitPreference,
} from "@/lib/types";
import { isValidBrandSize } from "@/lib/validation";
import { Input } from "@/components/ui/input-base";

export default function ManualOnboardingPage() {
  const router = useRouter();
  const store = useOnboardingStore();
  const { profile, currentQuestionId } = store;

  const question = useMemo(
    () =>
      QUIZ_QUESTIONS.find((q) => q.id === currentQuestionId) ??
      QUIZ_QUESTIONS[0],
    [currentQuestionId]
  );

  const brandCount = profile.previousBrands.length;
  const totalSteps = getTotalSteps(brandCount);
  const stepNumber = getStepNumber(currentQuestionId, brandCount);

  function goNext() {
    const next = getNextQuestion(currentQuestionId, brandCount);
    if (next) {
      store.goToQuestion(next.id);
    } else {
      store.setComplete(true);
      router.push("/complete");
    }
  }

  function goBack() {
    const prev = getPreviousQuestion(currentQuestionId, brandCount);
    if (prev) {
      store.goToQuestion(prev.id);
    } else {
      router.push("/");
    }
  }

  function handleSkipWeight() {
    // Explicitly clear weight (it may already be null, or may hold a value
    // the user wants to discard) and advance — skip always means "no value".
    store.setWeight(null);
    goNext();
  }

  function isNextDisabled(): boolean {
    switch (question.id) {
      case "height":
        return !profile.height;
      case "weight":
        return false; // optional — never blocks progress either way
      case "waist":
        return profile.waist === null;
      case "hip":
        return profile.hip === null;
      case "waistFitPreference":
        return !profile.waistFitPreference;
      case "waistbandPosition":
        return !profile.waistbandPosition;
      case "thighFit":
        return !profile.thighFit;
      case "previousBrands":
        return profile.previousBrands.length === 0;
      case "brandSizes":
        return profile.previousBrands.some((brand) => {
          const entry = profile.brandSizes.find((b) => b.brand === brand);
          return !entry || !isValidBrandSize(entry.size);
        });
      case "fitFrustration":
        if (!profile.fitFrustration) return true;
        if (
          profile.fitFrustration === "Other" &&
          !profile.fitFrustrationOther?.trim()
        ) {
          return true;
        }
        return false;
      default:
        return false;
    }
  }

  function renderInput() {
    switch (question.id) {
      case "height":
        return (
          <DropdownInput
            options={getOptionsForKey("height")}
            value={profile.height}
            onChange={(v) => store.setHeight(v as HeightOption)}
          />
        );

      case "weight":
        return (
          <NumericInput
            value={profile.weight}
            onChange={(v) => store.setWeight(v)}
            placeholder="e.g. 150"
            unit="lbs"
          />
        );

      case "waist":
        return (
          <DropdownInput
            options={getOptionsForKey("waist")}
            value={profile.waist !== null ? String(profile.waist) : null}
            onChange={(v) => store.setWaist(Number(v))}
            suffix={'"'}
          />
        );

      case "hip":
        return (
          <DropdownInput
            options={getOptionsForKey("hip")}
            value={profile.hip !== null ? String(profile.hip) : null}
            onChange={(v) => store.setHip(Number(v))}
            suffix={'"'}
          />
        );

      case "waistFitPreference":
        return (
          <SingleSelectInput
            options={getOptionsForKey("waistFit")}
            value={profile.waistFitPreference}
            onChange={(v) =>
              store.setWaistFitPreference(v as WaistFitPreference)
            }
          />
        );

      case "waistbandPosition":
        return (
          <SingleSelectInput
            options={getOptionsForKey("waistband")}
            value={profile.waistbandPosition}
            onChange={(v) =>
              store.setWaistbandPosition(v as WaistbandPosition)
            }
          />
        );

      case "thighFit":
        return (
          <SingleSelectInput
            options={getOptionsForKey("thighFit")}
            value={profile.thighFit}
            onChange={(v) => store.setThighFit(v as ThighFit)}
          />
        );

      case "previousBrands":
        return (
          <MultiSelectInput
            options={getOptionsForKey("brands")}
            selected={profile.previousBrands}
            onToggle={(v) => store.toggleBrand(v as DenimBrand)}
          />
        );

      case "brandSizes":
        return (
          <BrandSizeList
            brands={profile.previousBrands}
            brandSizes={profile.brandSizes}
            onChange={(brand, size) => store.setBrandSize(brand, size)}
          />
        );

      case "fitFrustration":
        return (
          <div className="flex flex-col gap-4">
            <SingleSelectInput
              options={getOptionsForKey("frustration")}
              value={profile.fitFrustration}
              onChange={(v) => store.setFitFrustration(v as FitFrustration)}
            />
            {profile.fitFrustration === "Other" && (
              <Input
                type="text"
                value={profile.fitFrustrationOther ?? ""}
                onChange={(e) => store.setFitFrustrationOther(e.target.value)}
                placeholder="Tell us more..."
                className="h-14 text-base"
              />
            )}
          </div>
        );

      default:
        return null;
    }
  }

  const hasNextQuestion = !!getNextQuestion(currentQuestionId, brandCount);

  return (
    <div className="flex flex-1 flex-col">
      <div className="mb-6">
        <ProgressBar current={stepNumber} total={totalSteps} />
      </div>

      <QuestionCard
        questionKey={question.id}
        title={question.title}
        subtext={question.subtext}
        onBack={goBack}
        onNext={goNext}
        nextDisabled={isNextDisabled()}
        nextLabel={hasNextQuestion ? "Continue" : "Finish"}
        onSkip={question.allowSkip ? handleSkipWeight : undefined}
      >
        {renderInput()}
      </QuestionCard>
    </div>
  );
}
