"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { VoiceOrb } from "@/components/voice/VoiceOrb";
import { LiveCaption } from "@/components/voice/LiveCaption";
import { CollectedAnswersPanel } from "@/components/voice/CollectedAnswersPanel";
import { Button } from "@/components/ui/button";
import { useVoiceConversation } from "@/hooks/useVoiceConversation";
import { AlertTriangle, Mic } from "lucide-react";

export default function VoiceOnboardingPage() {
  const router = useRouter();
  const {
    status,
    transcript,
    supported,
    isRunning,
    isDone,
    runConversation,
    stopConversation,
    profile,
  } = useVoiceConversation();

  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (isDone) {
      const timeout = setTimeout(() => router.push("/complete"), 600);
      return () => clearTimeout(timeout);
    }
  }, [isDone, router]);

  useEffect(() => {
    return () => stopConversation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleStart() {
    hasStartedRef.current = true;
    runConversation();
  }

  if (!supported) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-denimwarm-100 text-denimwarm-600">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <h1 className="mt-5 text-xl font-bold text-denim-900">
          Voice isn&apos;t available in this browser
        </h1>
        <p className="mt-2 max-w-xs text-sm text-denim-500">
          Voice onboarding needs speech recognition support. Try Chrome on
          desktop or Android, or use the manual quiz instead.
        </p>
        <Link href="/manual" className="mt-6 w-full">
          <Button size="lg" className="w-full">
            Switch to Manual Quiz
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-lg font-bold text-denim-900">Voice Fit Quiz</h1>
        <Link href="/" className="text-sm font-medium text-denim-400">
          Exit
        </Link>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center">
        {!isRunning && !isDone && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center text-center"
          >
            <div className="mb-6 flex h-32 w-32 items-center justify-center rounded-full bg-denim-100">
              <Mic className="h-12 w-12 text-denim-600" />
            </div>
            <h2 className="text-xl font-bold text-denim-900">
              Talk to your denim stylist
            </h2>
            <p className="mt-2 max-w-xs text-sm text-denim-500">
              I&apos;ll ask a few quick questions out loud. Just answer
              naturally — say &quot;skip&quot; for anything optional.
            </p>
            <Button size="lg" className="mt-6" onClick={handleStart}>
              Start Talking
            </Button>
          </motion.div>
        )}

        {isRunning && (
          <div className="flex w-full flex-col items-center">
            <VoiceOrb status={status} />

            <div className="mt-6 w-full">
              <LiveCaption speaker={transcript.speaker} text={transcript.text} />
            </div>

            <div className="mt-2 text-center text-xs font-medium text-denim-400">
              {status === "listening" && "Listening..."}
              {status === "speaking" && "Speaking..."}
              {status === "processing" && "Thinking..."}
              {status === "idle" && "One moment..."}
            </div>
          </div>
        )}
      </div>

      {(isRunning || isDone) && (
        <div className="mt-6">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-denim-400">
            Collected So Far
          </h3>
          <CollectedAnswersPanel profile={profile} />
        </div>
      )}

      {isRunning && (
        <Button
          variant="outline"
          className="mt-4 w-full"
          onClick={() => {
            stopConversation();
            router.push("/manual");
          }}
        >
          Switch to Manual Quiz Instead
        </Button>
      )}
    </div>
  );
}
