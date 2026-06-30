"use client";

import { motion } from "framer-motion";

interface VoiceQuestionDisplayProps {
  questionText: string;
  stepLabel: string;
}

export function VoiceQuestionDisplay({
  questionText,
  stepLabel,
}: VoiceQuestionDisplayProps) {
  return (
    <motion.div
      key={questionText}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center"
    >
      <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-denim-400">
        {stepLabel}
      </div>
      <h2 className="text-lg font-bold text-denim-900 sm:text-xl">
        {questionText}
      </h2>
    </motion.div>
  );
}
