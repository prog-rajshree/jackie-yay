"use client";

import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface LiveCaptionProps {
  speaker: "ai" | "user" | null;
  text: string;
}

export function LiveCaption({ speaker, text }: LiveCaptionProps) {
  return (
    <div className="min-h-[88px] w-full">
      <AnimatePresence mode="wait">
        {text && (
          <motion.div
            key={text}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className={cn(
              "rounded-2xl px-5 py-4 text-center text-base font-medium leading-snug",
              speaker === "ai"
                ? "bg-denim-50 text-denim-800"
                : "bg-denimwarm-50 text-denimwarm-800"
            )}
          >
            {text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
