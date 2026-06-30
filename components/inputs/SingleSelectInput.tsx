"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface SingleSelectInputProps {
  options: string[];
  value: string | null;
  onChange: (value: string) => void;
  descriptions?: Record<string, string>;
}

export function SingleSelectInput({
  options,
  value,
  onChange,
  descriptions,
}: SingleSelectInputProps) {
  return (
    <div className="flex flex-col gap-3">
      {options.map((opt) => {
        const isSelected = value === opt;
        return (
          <motion.button
            key={opt}
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => onChange(opt)}
            className={cn(
              "flex items-center justify-between rounded-2xl border-2 px-5 py-4 text-left transition-all duration-150",
              isSelected
                ? "border-denim-700 bg-denim-700 text-cream shadow-soft"
                : "border-denim-100 bg-white text-denim-800 hover:border-denim-300"
            )}
          >
            <div>
              <div className="text-base font-semibold">{opt}</div>
              {descriptions?.[opt] && (
                <div
                  className={cn(
                    "mt-0.5 text-xs",
                    isSelected ? "text-denim-100" : "text-denim-400"
                  )}
                >
                  {descriptions[opt]}
                </div>
              )}
            </div>
            {isSelected && <Check className="h-5 w-5 flex-shrink-0" />}
          </motion.button>
        );
      })}
    </div>
  );
}
