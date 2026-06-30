"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FitProfile } from "@/lib/types";
import { Ruler, Scale, Shirt, Tag, AlertCircle } from "lucide-react";

interface FitSummaryCardProps {
  profile: FitProfile;
}

interface SummaryRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function SummaryRow({ icon, label, value }: SummaryRowProps) {
  return (
    <div className="flex items-start gap-3 border-b border-denim-50 py-3 last:border-none">
      <div className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-denim-50 text-denim-600">
        {icon}
      </div>
      <div className="flex-1">
        <div className="text-xs font-medium uppercase tracking-wide text-denim-400">
          {label}
        </div>
        <div className="text-base font-semibold text-denim-900">{value}</div>
      </div>
    </div>
  );
}

export function FitSummaryCard({ profile }: FitSummaryCardProps) {
  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <SummaryRow
          icon={<Ruler className="h-4 w-4" />}
          label="Height"
          value={profile.height ?? "—"}
        />
        <SummaryRow
          icon={<Scale className="h-4 w-4" />}
          label="Weight"
          value={profile.weight !== null ? `${profile.weight} lbs` : "Not provided"}
        />
        <SummaryRow
          icon={<Ruler className="h-4 w-4" />}
          label="Waist"
          value={profile.waist !== null ? `${profile.waist}"` : "—"}
        />
        <SummaryRow
          icon={<Ruler className="h-4 w-4" />}
          label="Hips"
          value={profile.hip !== null ? `${profile.hip}"` : "—"}
        />
        <SummaryRow
          icon={<Shirt className="h-4 w-4" />}
          label="Waist Fit"
          value={profile.waistFitPreference ?? "—"}
        />
        <SummaryRow
          icon={<Shirt className="h-4 w-4" />}
          label="Rise"
          value={profile.waistbandPosition ?? "—"}
        />
        <SummaryRow
          icon={<Shirt className="h-4 w-4" />}
          label="Thigh Fit"
          value={profile.thighFit ?? "—"}
        />

        <div className="border-b border-denim-50 py-3">
          <div className="mb-2 text-xs font-medium uppercase tracking-wide text-denim-400">
            Brands & Sizes
          </div>
          {profile.previousBrands.length === 0 ? (
            <div className="text-sm text-denim-400">None provided</div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {profile.previousBrands.map((brand) => {
                const size = profile.brandSizes.find(
                  (b) => b.brand === brand
                )?.size;
                return (
                  <Badge key={brand} variant="secondary">
                    <Tag className="mr-1 h-3 w-3" />
                    {brand}
                    {size ? ` · ${size}` : ""}
                  </Badge>
                );
              })}
            </div>
          )}
        </div>

        <SummaryRow
          icon={<AlertCircle className="h-4 w-4" />}
          label="Biggest Fit Frustration"
          value={
            profile.fitFrustration === "Other"
              ? profile.fitFrustrationOther || "Other"
              : profile.fitFrustration ?? "—"
          }
        />
      </CardContent>
    </Card>
  );
}
