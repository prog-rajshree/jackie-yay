"use client";

import { motion } from "framer-motion";
import { Mic, Volume2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { VoiceEngineStatus } from "@/lib/types";

interface VoiceOrbProps {
  status: VoiceEngineStatus;
}

export function VoiceOrb({ status }: VoiceOrbProps) {
  const isActive = status === "speaking" || status === "listening";

  return (
    <div className="relative flex h-40 w-40 items-center justify-center">
      {isActive && (
        <>
          <span className="absolute inset-0 rounded-full bg-denim-300/40 animate-pulseRing" />
          <span
            className="absolute inset-0 rounded-full bg-denim-300/30 animate-pulseRing"
            style={{ animationDelay: "0.4s" }}
          />
        </>
      )}

      <motion.div
        animate={
          status === "listening"
            ? { scale: [1, 1.06, 1] }
            : status === "speaking"
            ? { scale: [1, 1.03, 1] }
            : { scale: 1 }
        }
        transition={{
          duration: status === "listening" ? 0.9 : 0.6,
          repeat: isActive ? Infinity : 0,
          ease: "easeInOut",
        }}
        className={cn(
          "relative z-10 flex h-32 w-32 items-center justify-center rounded-full shadow-soft transition-colors duration-300",
          status === "listening" && "bg-denim-600",
          status === "speaking" && "bg-denimwarm-500",
          status === "processing" && "bg-denim-400",
          status === "idle" && "bg-denim-200",
          status === "error" && "bg-red-400"
        )}
      >
        {status === "listening" && <Mic className="h-12 w-12 text-cream" />}
        {status === "speaking" && <Volume2 className="h-12 w-12 text-cream" />}
        {status === "processing" && (
          <Loader2 className="h-12 w-12 animate-spin text-cream" />
        )}
        {(status === "idle" || status === "error") && (
          <Mic className="h-12 w-12 text-denim-600" />
        )}
      </motion.div>
    </div>
  );
}
