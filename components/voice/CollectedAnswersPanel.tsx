"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { FitProfile } from "@/lib/types";

interface CollectedAnswersPanelProps {
  profile: FitProfile;
}

function formatEntries(
  profile: FitProfile
): { label: string; value: string }[] {
  const entries: { label: string; value: string }[] = [];

  if (profile.height) entries.push({ label: "Height", value: profile.height });
  if (profile.weight !== null)
    entries.push({ label: "Weight", value: `${profile.weight} lbs` });
  if (profile.waist !== null)
    entries.push({ label: "Waist", value: `${profile.waist}"` });
  if (profile.hip !== null)
    entries.push({ label: "Hips", value: `${profile.hip}"` });
  if (profile.waistFitPreference)
    entries.push({ label: "Waist Fit", value: profile.waistFitPreference });
  if (profile.waistbandPosition)
    entries.push({ label: "Rise", value: profile.waistbandPosition });
  if (profile.thighFit)
    entries.push({ label: "Thigh Fit", value: profile.thighFit });
  if (profile.previousBrands.length > 0)
    entries.push({
      label: "Brands",
      value: profile.previousBrands.join(", "),
    });
  if (profile.fitFrustration)
    entries.push({
      label: "Frustration",
      value:
        profile.fitFrustration === "Other"
          ? profile.fitFrustrationOther || "Other"
          : profile.fitFrustration,
    });

  return entries;
}

export function CollectedAnswersPanel({
  profile,
}: CollectedAnswersPanelProps) {
  const entries = formatEntries(profile);

  if (entries.length === 0) {
    return (
      <div className="rounded-2xl bg-denim-50 px-4 py-6 text-center text-sm text-denim-400">
        Your answers will appear here as we go.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {entries.map((entry) => (
        <motion.div
          key={entry.label}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center justify-between rounded-xl bg-denim-50 px-4 py-2.5"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-denim-500" />
            <span className="text-sm font-medium text-denim-600">
              {entry.label}
            </span>
          </div>
          <span className="text-sm font-semibold text-denim-900">
            {entry.value}
          </span>
        </motion.div>
      ))}
    </div>
  );
}
