import {
  FitFrustration,
  FitProfile,
  HEIGHT_OPTIONS,
  generateHipRange,
  generateWaistRange,
} from "./types";

const WAIST_RANGE = generateWaistRange();
const HIP_RANGE = generateHipRange();

export function isValidHeight(value: string | null): boolean {
  if (!value) return false;
  return (HEIGHT_OPTIONS as readonly string[]).includes(value);
}

export function isValidWeight(value: number | null): boolean {
  if (value === null) return true; // optional field — null is always valid
  return Number.isFinite(value) && value > 50 && value < 600;
}

export function isValidWaist(value: number | null): boolean {
  if (value === null) return false;
  return WAIST_RANGE.includes(value);
}

export function isValidHip(value: number | null): boolean {
  if (value === null) return false;
  return HIP_RANGE.includes(value);
}

export function isValidBrandSize(size: string): boolean {
  return size.trim().length > 0 && size.trim().length <= 20;
}

export function isProfileComplete(profile: FitProfile): boolean {
  if (!isValidHeight(profile.height)) return false;
  if (!isValidWaist(profile.waist)) return false;
  if (!isValidHip(profile.hip)) return false;
  if (!profile.waistFitPreference) return false;
  if (!profile.waistbandPosition) return false;
  if (!profile.thighFit) return false;
  if (profile.previousBrands.length === 0) return false;

  for (const brand of profile.previousBrands) {
    const entry = profile.brandSizes.find((b) => b.brand === brand);
    if (!entry || !isValidBrandSize(entry.size)) return false;
  }

  if (!profile.fitFrustration) return false;
  if (
    profile.fitFrustration === ("Other" as FitFrustration) &&
    (!profile.fitFrustrationOther || profile.fitFrustrationOther.trim() === "")
  ) {
    return false;
  }

  return true;
}

export function heightToSlug(height: string): string {
  // 5'6" -> 5-6
  return height.replace(/'/g, "-").replace(/"/g, "");
}
