"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useOnboardingStore } from "@/lib/store";
import {
  SpeechRecognitionEngine,
  SpeechSynthesisEngine,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  LOW_CONFIDENCE_THRESHOLD,
} from "@/lib/speechEngine";
import {
  isSkipCommand,
  parseBrandSize,
  parseBrands,
  parseFitFrustration,
  parseHeight,
  parseHip,
  parseThighFit,
  parseWaist,
  parseWaistFitPreference,
  parseWaistbandPosition,
  parseWeight,
} from "@/lib/voiceParser";
import { DenimBrand, VoiceEngineStatus, VoiceTurn } from "@/lib/types";
import { QUIZ_QUESTIONS } from "@/lib/quizConfig";

const MAX_REPROMPTS = 3;

function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const PROMPT_HEIGHT = QUIZ_QUESTIONS.find((q) => q.id === "height")!.voicePrompt;
const PROMPT_WEIGHT = QUIZ_QUESTIONS.find((q) => q.id === "weight")!.voicePrompt;
const PROMPT_WAIST = QUIZ_QUESTIONS.find((q) => q.id === "waist")!.voicePrompt;
const PROMPT_HIP = QUIZ_QUESTIONS.find((q) => q.id === "hip")!.voicePrompt;
const PROMPT_WAIST_FIT = QUIZ_QUESTIONS.find(
  (q) => q.id === "waistFitPreference"
)!.voicePrompt;
const PROMPT_WAISTBAND = QUIZ_QUESTIONS.find(
  (q) => q.id === "waistbandPosition"
)!.voicePrompt;
const PROMPT_THIGH_FIT = QUIZ_QUESTIONS.find(
  (q) => q.id === "thighFit"
)!.voicePrompt;
const PROMPT_BRANDS = QUIZ_QUESTIONS.find(
  (q) => q.id === "previousBrands"
)!.voicePrompt;
const PROMPT_FRUSTRATION = QUIZ_QUESTIONS.find(
  (q) => q.id === "fitFrustration"
)!.voicePrompt;

export function useVoiceConversation() {
  const store = useOnboardingStore();
  const [status, setStatus] = useState<VoiceEngineStatus>("idle");
  const [transcript, setTranscript] = useState<{
    speaker: "ai" | "user" | null;
    text: string;
  }>({ speaker: null, text: "" });
  const [turns, setTurns] = useState<VoiceTurn[]>([]);
  const [supported, setSupported] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionEngine | null>(null);
  const synthRef = useRef<SpeechSynthesisEngine | null>(null);
  const repromptCountRef = useRef(0);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    const speechOk = isSpeechRecognitionSupported();
    const synthOk = isSpeechSynthesisSupported();
    setSupported(speechOk && synthOk);

    if (speechOk) {
      recognitionRef.current = new SpeechRecognitionEngine();
    }
    if (synthOk) {
      synthRef.current = new SpeechSynthesisEngine();
    }

    return () => {
      isMountedRef.current = false;
      recognitionRef.current?.abort();
      synthRef.current?.cancel();
    };
  }, []);

  const addTurn = useCallback((speaker: "ai" | "user", text: string) => {
    if (!isMountedRef.current) return;
    setTurns((prev) => [
      ...prev,
      { id: uid(), speaker, text, timestamp: Date.now() },
    ]);
    setTranscript({ speaker, text });
  }, []);

  const speak = useCallback(
    async (text: string) => {
      if (!isMountedRef.current) return;
      addTurn("ai", text);
      setStatus("speaking");
      await synthRef.current?.speak(text, undefined, () => {
        if (isMountedRef.current) setStatus("idle");
      });
    },
    [addTurn]
  );

  const listenOnce = useCallback((): Promise<{
    transcript: string;
    confidence: number;
  }> => {
    return new Promise((resolve) => {
      const engine = recognitionRef.current;
      if (!engine || !engine.supported) {
        resolve({ transcript: "", confidence: 0 });
        return;
      }

      setStatus("listening");
      let resolved = false;
      let finalTranscript = "";
      let finalConfidence = 0;

      const cleanupResult = engine.onResult((result) => {
        if (result.isFinal) {
          finalTranscript = result.transcript;
          finalConfidence = result.confidence;
        } else {
          setTranscript({ speaker: "user", text: result.transcript });
        }
      });

      const cleanupEnd = engine.onEnd(() => {
        if (resolved) return;
        resolved = true;
        cleanupResult();
        cleanupEnd();
        cleanupError();
        if (isMountedRef.current) setStatus("processing");
        resolve({ transcript: finalTranscript, confidence: finalConfidence });
      });

      const cleanupError = engine.onError(() => {
        if (resolved) return;
        resolved = true;
        cleanupResult();
        cleanupEnd();
        cleanupError();
        if (isMountedRef.current) setStatus("processing");
        resolve({ transcript: finalTranscript, confidence: finalConfidence });
      });

      engine.start();
    });
  }, []);

  const askAndListen = useCallback(
    async (promptText: string): Promise<string> => {
      await speak(promptText);
      const { transcript: heard, confidence } = await listenOnce();

      if (!heard.trim()) {
        return "";
      }

      addTurn("user", heard);

      if (confidence > 0 && confidence < LOW_CONFIDENCE_THRESHOLD) {
        return "__LOW_CONFIDENCE__";
      }

      return heard;
    },
    [speak, listenOnce, addTurn]
  );

  const reprompt = useCallback(
    async (clarification: string): Promise<string> => {
      repromptCountRef.current += 1;
      if (repromptCountRef.current > MAX_REPROMPTS) {
        repromptCountRef.current = 0;
        return "__GIVE_UP__";
      }
      return askAndListen(clarification);
    },
    [askAndListen]
  );

  // --- Q1: Height (required) ---
  const handleHeight = useCallback(async (): Promise<void> => {
    let heard = await askAndListen(PROMPT_HEIGHT);

    while (true) {
      if (!heard) {
        heard = await reprompt(
          "I didn't hear anything. Could you tell me your height?"
        );
        if (heard === "__GIVE_UP__") return;
        continue;
      }
      if (heard === "__LOW_CONFIDENCE__") {
        heard = await reprompt(
          "Sorry, I didn't catch that. Could you repeat it?"
        );
        if (heard === "__GIVE_UP__") return;
        continue;
      }

      const result = parseHeight(heard);
      if (result.success && result.value) {
        store.setHeight(result.value);
        await speak(`Got it — ${result.value}.`);
        return;
      }

      heard = await reprompt(
        "I need a height between 4 foot 10 and 6 foot 2. Could you say it like 'five foot six'?"
      );
      if (heard === "__GIVE_UP__") return;
    }
  }, [askAndListen, reprompt, speak, store]);

  // --- Q2: Weight (optional, skippable) ---
  const handleWeight = useCallback(async (): Promise<void> => {
    let heard = await askAndListen(PROMPT_WEIGHT);

    while (true) {
      if (!heard || isSkipCommand(heard)) {
        store.setWeight(null);
        await speak("No problem, we'll skip that.");
        return;
      }
      if (heard === "__LOW_CONFIDENCE__") {
        heard = await reprompt(
          "Sorry, I didn't catch that. Could you repeat it, or say skip?"
        );
        if (heard === "__GIVE_UP__") {
          store.setWeight(null);
          return;
        }
        continue;
      }

      const result = parseWeight(heard);
      if (result.isSkip) {
        store.setWeight(null);
        await speak("No problem, we'll skip that.");
        return;
      }
      if (result.success && result.value !== null) {
        store.setWeight(result.value);
        await speak(`Got it — ${result.value} pounds.`);
        return;
      }

      heard = await reprompt(
        "That didn't sound like a valid weight. You can say a number like 'one fifty', or say skip."
      );
      if (heard === "__GIVE_UP__") {
        store.setWeight(null);
        return;
      }
    }
  }, [askAndListen, reprompt, speak, store]);

  // --- Q3: Waist (required) ---
  const handleWaist = useCallback(async (): Promise<void> => {
    let heard = await askAndListen(PROMPT_WAIST);

    while (true) {
      if (!heard) {
        heard = await reprompt(
          "Could you tell me your waist measurement, in inches?"
        );
        if (heard === "__GIVE_UP__") return;
        continue;
      }
      if (heard === "__LOW_CONFIDENCE__") {
        heard = await reprompt(
          "Sorry, I didn't catch that. Could you repeat it?"
        );
        if (heard === "__GIVE_UP__") return;
        continue;
      }

      const result = parseWaist(heard);
      if (result.success && result.value !== null) {
        store.setWaist(result.value);
        await speak(`Got it — ${result.value} inches.`);
        return;
      }

      heard = await reprompt(
        "I need a waist measurement between 24 and 52 inches. Could you repeat it?"
      );
      if (heard === "__GIVE_UP__") return;
    }
  }, [askAndListen, reprompt, speak, store]);

  // --- Q4: Hip (required) ---
  const handleHip = useCallback(async (): Promise<void> => {
    let heard = await askAndListen(PROMPT_HIP);

    while (true) {
      if (!heard) {
        heard = await reprompt(
          "Could you tell me your hip measurement, in inches?"
        );
        if (heard === "__GIVE_UP__") return;
        continue;
      }
      if (heard === "__LOW_CONFIDENCE__") {
        heard = await reprompt(
          "Sorry, I didn't catch that. Could you repeat it?"
        );
        if (heard === "__GIVE_UP__") return;
        continue;
      }

      const result = parseHip(heard);
      if (result.success && result.value !== null) {
        store.setHip(result.value);
        await speak(`Got it — ${result.value} inches.`);
        return;
      }

      heard = await reprompt(
        "I need a hip measurement between 32 and 60 inches. Could you repeat it?"
      );
      if (heard === "__GIVE_UP__") return;
    }
  }, [askAndListen, reprompt, speak, store]);

  // --- Q5: Waist fit preference (required) ---
  const handleWaistFit = useCallback(async (): Promise<void> => {
    let heard = await askAndListen(PROMPT_WAIST_FIT);

    while (true) {
      if (!heard) {
        heard = await reprompt(
          "Snug, slightly relaxed, or relaxed — which do you prefer?"
        );
        if (heard === "__GIVE_UP__") return;
        continue;
      }
      if (heard === "__LOW_CONFIDENCE__") {
        heard = await reprompt(
          "Sorry, I didn't catch that. Could you repeat it?"
        );
        if (heard === "__GIVE_UP__") return;
        continue;
      }

      const result = parseWaistFitPreference(heard);
      if (result.success && result.value) {
        store.setWaistFitPreference(result.value);
        await speak(`Got it — ${result.value}.`);
        return;
      }

      heard = await reprompt(
        "Your options are snug, slightly relaxed, or relaxed. Which one sounds right?"
      );
      if (heard === "__GIVE_UP__") return;
    }
  }, [askAndListen, reprompt, speak, store]);

  // --- Q6: Waistband / rise (required) ---
  const handleWaistband = useCallback(async (): Promise<void> => {
    let heard = await askAndListen(PROMPT_WAISTBAND);

    while (true) {
      if (!heard) {
        heard = await reprompt(
          "High rise, mid rise, or low rise — which do you prefer?"
        );
        if (heard === "__GIVE_UP__") return;
        continue;
      }
      if (heard === "__LOW_CONFIDENCE__") {
        heard = await reprompt(
          "Sorry, I didn't catch that. Could you repeat it?"
        );
        if (heard === "__GIVE_UP__") return;
        continue;
      }

      const result = parseWaistbandPosition(heard);
      if (result.success && result.value) {
        store.setWaistbandPosition(result.value);
        await speak(`Got it — ${result.value}.`);
        return;
      }

      heard = await reprompt(
        "Your options are high rise, mid rise, or low rise. Which one?"
      );
      if (heard === "__GIVE_UP__") return;
    }
  }, [askAndListen, reprompt, speak, store]);

  // --- Q7: Thigh fit (required) ---
  const handleThighFit = useCallback(async (): Promise<void> => {
    let heard = await askAndListen(PROMPT_THIGH_FIT);

    while (true) {
      if (!heard) {
        heard = await reprompt(
          "Fitted, relaxed, or loose — which do you prefer through the thighs?"
        );
        if (heard === "__GIVE_UP__") return;
        continue;
      }
      if (heard === "__LOW_CONFIDENCE__") {
        heard = await reprompt(
          "Sorry, I didn't catch that. Could you repeat it?"
        );
        if (heard === "__GIVE_UP__") return;
        continue;
      }

      const result = parseThighFit(heard);
      if (result.success && result.value) {
        store.setThighFit(result.value);
        await speak(`Got it — ${result.value}.`);
        return;
      }

      heard = await reprompt(
        "Your options are fitted, relaxed, or loose. Which one?"
      );
      if (heard === "__GIVE_UP__") return;
    }
  }, [askAndListen, reprompt, speak, store]);

  // --- Q8: Previous brands (required, multi-value) ---
  const handleBrands = useCallback(async (): Promise<void> => {
    let heard = await askAndListen(PROMPT_BRANDS);

    while (true) {
      if (!heard) {
        heard = await reprompt(
          "Which denim brands have you worn? You can name one or several, or say none."
        );
        if (heard === "__GIVE_UP__") return;
        continue;
      }
      if (heard === "__LOW_CONFIDENCE__") {
        heard = await reprompt(
          "Sorry, I didn't catch that. Could you repeat the brand names?"
        );
        if (heard === "__GIVE_UP__") return;
        continue;
      }

      const { matched } = parseBrands(heard);
      if (matched.length > 0) {
        matched.forEach((brand) => {
          if (!store.profile.previousBrands.includes(brand)) {
            store.toggleBrand(brand as DenimBrand);
          }
        });
        await speak(`Got it — ${matched.join(", ")}.`);
        return;
      }

      if (isSkipCommand(heard)) {
        await speak("Okay, we'll mark that as none for now.");
        return;
      }

      heard = await reprompt(
        "I didn't recognize a brand there. You can say something like Levi's, Wrangler, or Zara."
      );
      if (heard === "__GIVE_UP__") return;
    }
  }, [askAndListen, reprompt, speak, store]);

  // --- Q9: Brand sizes (only for brands selected in Q8) ---
  const handleBrandSizes = useCallback(async (): Promise<void> => {
    const brands = store.profile.previousBrands;
    for (let i = 0; i < brands.length; i++) {
      const brand = brands[i];
      let heard = await askAndListen(`What size did you buy from ${brand}?`);

      while (true) {
        if (!heard) {
          heard = await reprompt(`What size do you usually wear in ${brand}?`);
          if (heard === "__GIVE_UP__") {
            store.setBrandSize(brand, "Not specified");
            break;
          }
          continue;
        }
        if (heard === "__LOW_CONFIDENCE__") {
          heard = await reprompt(
            "Sorry, I didn't catch that size. Could you repeat it?"
          );
          if (heard === "__GIVE_UP__") {
            store.setBrandSize(brand, "Not specified");
            break;
          }
          continue;
        }

        const size = parseBrandSize(heard);
        if (size) {
          store.setBrandSize(brand, size);
          await speak(`Got it — size ${size} for ${brand}.`);
          break;
        }

        heard = await reprompt("Could you tell me the size, like 32 or Medium?");
        if (heard === "__GIVE_UP__") {
          store.setBrandSize(brand, "Not specified");
          break;
        }
      }
    }
  }, [askAndListen, reprompt, speak, store]);

  // --- Q10: Fit frustration (required, with "Other" follow-up) ---
  const handleFrustration = useCallback(async (): Promise<void> => {
    let heard = await askAndListen(PROMPT_FRUSTRATION);

    while (true) {
      if (!heard) {
        heard = await reprompt(
          "What's your biggest fit frustration — waist gap, hip tightness, wrong length, thigh fit, rise issues, or other?"
        );
        if (heard === "__GIVE_UP__") return;
        continue;
      }
      if (heard === "__LOW_CONFIDENCE__") {
        heard = await reprompt(
          "Sorry, I didn't catch that. Could you repeat it?"
        );
        if (heard === "__GIVE_UP__") return;
        continue;
      }

      const result = parseFitFrustration(heard);
      if (result.success && result.value) {
        store.setFitFrustration(result.value);

        if (result.value === "Other") {
          const detail = await askAndListen("What's the issue, in your own words?");
          if (detail && detail !== "__LOW_CONFIDENCE__") {
            store.setFitFrustrationOther(detail);
          }
        }

        await speak("Perfect, that's everything I need.");
        return;
      }

      heard = await reprompt(
        "Your options are waist gap, hip tightness, wrong length, thigh fit, rise issues, or other. Which one?"
      );
      if (heard === "__GIVE_UP__") return;
    }
  }, [askAndListen, reprompt, speak, store]);

  const runConversation = useCallback(async () => {
    if (isRunning) return;
    setIsRunning(true);

    await speak(
      "Hi! I'm here to help you find jeans that actually fit. Let's get started."
    );

    await handleHeight();
    if (!isMountedRef.current) return;
    await handleWeight();
    if (!isMountedRef.current) return;
    await handleWaist();
    if (!isMountedRef.current) return;
    await handleHip();
    if (!isMountedRef.current) return;
    await handleWaistFit();
    if (!isMountedRef.current) return;
    await handleWaistband();
    if (!isMountedRef.current) return;
    await handleThighFit();
    if (!isMountedRef.current) return;
    await handleBrands();
    if (!isMountedRef.current) return;
    if (store.profile.previousBrands.length > 0) {
      await handleBrandSizes();
    }
    if (!isMountedRef.current) return;
    await handleFrustration();
    if (!isMountedRef.current) return;

    await speak("Your fit profile is ready! Taking you to your summary now.");
    store.setComplete(true);
    setIsDone(true);
    setIsRunning(false);
    setStatus("idle");
  }, [
    isRunning,
    speak,
    handleHeight,
    handleWeight,
    handleWaist,
    handleHip,
    handleWaistFit,
    handleWaistband,
    handleThighFit,
    handleBrands,
    handleBrandSizes,
    handleFrustration,
    store,
  ]);

  const stopConversation = useCallback(() => {
    recognitionRef.current?.abort();
    synthRef.current?.cancel();
    setStatus("idle");
    setIsRunning(false);
  }, []);

  return {
    status,
    transcript,
    turns,
    supported,
    isRunning,
    isDone,
    runConversation,
    stopConversation,
    profile: store.profile,
  };
}
