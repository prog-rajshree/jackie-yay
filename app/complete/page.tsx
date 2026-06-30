"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FitSummaryCard } from "@/components/FitSummaryCard";
import { useOnboardingStore } from "@/lib/store";
import { heightToSlug } from "@/lib/validation";

const REDIRECT_URL = "https://jackie-jeans.vercel.app/";

export default function CompletionPage() {
  const router = useRouter();
  const profile = useOnboardingStore((s) => s.profile);

  function buildRedirectUrl(): string {
    const params = new URLSearchParams();

    if (profile.height) params.set("height", heightToSlug(profile.height));
    if (profile.weight !== null) params.set("weight", String(profile.weight));
    if (profile.waist !== null) params.set("waist", String(profile.waist));
    if (profile.hip !== null) params.set("hip", String(profile.hip));
    if (profile.waistFitPreference)
      params.set("waistFit", profile.waistFitPreference);
    if (profile.waistbandPosition)
      params.set("rise", profile.waistbandPosition);
    if (profile.thighFit) params.set("thighFit", profile.thighFit);
    if (profile.previousBrands.length > 0) {
      params.set("brands", profile.previousBrands.join(","));
    }
    if (profile.fitFrustration) {
      const value =
        profile.fitFrustration === "Other"
          ? profile.fitFrustrationOther || "Other"
          : profile.fitFrustration;
      params.set("frustration", value);
    }

    const query = params.toString();
    return query ? `${REDIRECT_URL}?${query}` : REDIRECT_URL;
  }

  function handleContinue() {
    try {
      localStorage.setItem(
        "jackie-jeans-fit-profile",
        JSON.stringify(profile)
      );
    } catch {
      // localStorage may be unavailable in some environments; redirect regardless.
    }

    window.location.href = buildRedirectUrl();
  }

  function handleEdit() {
    router.push("/manual");
  }

  return (
    <div className="flex flex-1 flex-col">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 flex flex-col items-center text-center"
      >
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-denim-700 text-cream shadow-soft">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-extrabold text-denim-900">
          Your Fit Profile Is Ready
        </h1>
        <p className="mt-1 text-sm text-denim-500">
          Here&apos;s everything we&apos;ll use to find your perfect jeans.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <FitSummaryCard profile={profile} />
      </motion.div>

      <div className="mt-8 flex flex-col gap-3">
        <Button size="lg" className="w-full" onClick={handleContinue}>
          Continue To Jackie Jeans
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="w-full"
          onClick={handleEdit}
        >
          Edit Answers
        </Button>
      </div>
    </div>
  );
}
