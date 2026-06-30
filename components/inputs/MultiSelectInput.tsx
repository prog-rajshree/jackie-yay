"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface MultiSelectInputProps {
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
}

export function MultiSelectInput({
  options,
  selected,
  onToggle,
}: MultiSelectInputProps) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {options.map((opt) => {
        const isSelected = selected.includes(opt);
        return (
          <motion.button
            key={opt}
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => onToggle(opt)}
            className={cn(
              "flex items-center gap-1.5 rounded-full border-2 px-4 py-2.5 text-sm font-semibold transition-all duration-150",
              isSelected
                ? "border-denim-700 bg-denim-700 text-cream shadow-soft"
                : "border-denim-100 bg-white text-denim-700 hover:border-denim-300"
            )}
          >
            {isSelected && <Check className="h-3.5 w-3.5" />}
            {opt}
          </motion.button>
        );
      })}
    </div>
  );
}
