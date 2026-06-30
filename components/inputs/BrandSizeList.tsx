"use client";

import { Input } from "@/components/ui/input-base";
import { BrandSizeEntry, DenimBrand } from "@/lib/types";

interface BrandSizeListProps {
  brands: DenimBrand[];
  brandSizes: BrandSizeEntry[];
  onChange: (brand: DenimBrand, size: string) => void;
}

export function BrandSizeList({
  brands,
  brandSizes,
  onChange,
}: BrandSizeListProps) {
  if (brands.length === 0) {
    return (
      <p className="text-sm text-denim-400">
        No brands selected yet — go back to add some.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {brands.map((brand) => {
        const existing = brandSizes.find((b) => b.brand === brand);
        return (
          <div key={brand} className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-denim-700">
              What size did you buy from {brand}?
            </label>
            <Input
              type="text"
              value={existing?.size ?? ""}
              onChange={(e) => onChange(brand, e.target.value)}
              placeholder="e.g. 32 or Medium"
              className="h-14 text-base"
            />
          </div>
        );
      })}
    </div>
  );
}
