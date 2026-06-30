"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Mic, ListChecks } from "lucide-react";
import { useOnboardingStore } from "@/lib/store";

export default function WelcomePage() {
  const setMode = useOnboardingStore((s) => s.setMode);

  return (
    <div className="flex flex-1 flex-col items-center justify-center text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="mb-8 flex h-24 w-24 items-center justify-center rounded-3xl bg-denim-700 shadow-soft"
      >
        <span className="text-4xl font-black text-cream">JJ</span>
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="text-3xl font-extrabold leading-tight text-denim-900 sm:text-4xl"
      >
        Find jeans that
        <br />
        actually fit.
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="mt-4 max-w-xs text-base text-denim-500"
      >
        Answer a few quick questions and we&apos;ll build your perfect fit
        profile.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="mt-10 flex w-full flex-col gap-3"
      >
        <Link href="/manual" className="w-full">
          <Button
            size="lg"
            className="w-full"
            onClick={() => setMode("manual")}
          >
            <ListChecks className="mr-2 h-5 w-5" />
            Start Manual Quiz
          </Button>
        </Link>

        <Link href="/voice" className="w-full">
          <Button
            variant="secondary"
            size="lg"
            className="w-full"
            onClick={() => setMode("voice")}
          >
            <Mic className="mr-2 h-5 w-5" />
            Start Voice Quiz
          </Button>
        </Link>
      </motion.div>

      <p className="mt-8 text-xs text-denim-300">
        Takes about 2 minutes. Your answers are saved automatically.
      </p>
    </div>
  );
}
