"use client";

import { ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";

interface QuestionCardProps {
  questionKey: string;
  title: string;
  subtext?: string;
  children: ReactNode;
  onBack?: () => void;
  onNext: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  showBack?: boolean;
  onSkip?: () => void;
}

export function QuestionCard({
  questionKey,
  title,
  subtext,
  children,
  onBack,
  onNext,
  nextLabel = "Continue",
  nextDisabled = false,
  showBack = true,
  onSkip,
}: QuestionCardProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={questionKey}
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -24 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="flex w-full flex-1 flex-col"
      >
        <div className="flex-1">
          <h1 className="text-2xl font-bold leading-snug text-denim-900 sm:text-3xl">
            {title}
          </h1>
          {subtext && (
            <p className="mt-2 text-base text-denim-500">{subtext}</p>
          )}

          <div className="mt-8">{children}</div>
        </div>

        <div className="mt-10 flex items-center gap-3">
          {showBack && onBack && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              aria-label="Go back"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
          )}

          {onSkip && (
            <Button
              variant="outline"
              onClick={onSkip}
              className="flex-shrink-0"
            >
              Skip
            </Button>
          )}

          <Button
            onClick={onNext}
            disabled={nextDisabled}
            size="lg"
            className="flex-1"
          >
            {nextLabel}
          </Button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
