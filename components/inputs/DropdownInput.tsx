"use client";

import { useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface DropdownInputProps {
  options: string[];
  value: string | null;
  onChange: (value: string) => void;
  suffix?: string;
}

export function DropdownInput({
  options,
  value,
  onChange,
  suffix,
}: DropdownInputProps) {
  const selectedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    selectedRef.current?.scrollIntoView({
      block: "center",
      behavior: "smooth",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-h-[360px] overflow-y-auto rounded-2xl border border-denim-100 bg-white p-2 shadow-softer">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {options.map((opt) => {
          const isSelected = value === opt;
          return (
            <motion.button
              key={opt}
              ref={isSelected ? selectedRef : undefined}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => onChange(opt)}
              className={cn(
                "relative flex h-14 items-center justify-center rounded-xl text-sm font-semibold transition-colors",
                isSelected
                  ? "bg-denim-700 text-cream shadow-soft"
                  : "bg-denim-50 text-denim-700 hover:bg-denim-100"
              )}
            >
              {opt}
              {suffix && !opt.includes(suffix) ? suffix : ""}
              {isSelected && (
                <Check className="absolute right-1.5 top-1.5 h-3.5 w-3.5" />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
