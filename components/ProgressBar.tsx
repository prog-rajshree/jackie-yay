"use client";

import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress";

interface ProgressBarProps {
  current: number;
  total: number;
}

export function ProgressBar({ current, total }: ProgressBarProps) {
  const percent = Math.min(100, Math.round((current / total) * 100));

  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex items-center justify-between text-xs font-medium text-denim-500">
        <span>
          Step {current} of {total}
        </span>
        <motion.span
          key={percent}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-semibold text-denim-700"
        >
          {percent}%
        </motion.span>
      </div>
      <Progress value={percent} />
    </div>
  );
}
