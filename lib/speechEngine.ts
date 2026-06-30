export interface SpeechRecognitionResultPayload {
  transcript: string;
  confidence: number;
  isFinal: boolean;
}

type RecognitionListener = (result: SpeechRecognitionResultPayload) => void;
type RecognitionErrorListener = (error: string) => void;
type RecognitionEndListener = () => void;

const LOW_CONFIDENCE_THRESHOLD = 0.35;

export { LOW_CONFIDENCE_THRESHOLD };

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  return !!(
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition
  );
}

export function isSpeechSynthesisSupported(): boolean {
  if (typeof window === "undefined") return false;
  return "speechSynthesis" in window;
}

export class SpeechRecognitionEngine {
  private recognition: any | null = null;
  private listeners: RecognitionListener[] = [];
  private errorListeners: RecognitionErrorListener[] = [];
  private endListeners: RecognitionEndListener[] = [];
  private isListening = false;

  constructor() {
    if (typeof window === "undefined") return;
    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) return;

    this.recognition = new SpeechRecognitionCtor();
    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.lang = "en-US";
    this.recognition.maxAlternatives = 1;

    this.recognition.onresult = (event: any) => {
      const resultIndex = event.results.length - 1;
      const result = event.results[resultIndex];
      const alternative = result[0];

      this.listeners.forEach((listener) =>
        listener({
          transcript: alternative.transcript,
          confidence: alternative.confidence ?? 1,
          isFinal: result.isFinal,
        })
      );
    };

    this.recognition.onerror = (event: any) => {
      this.isListening = false;
      this.errorListeners.forEach((listener) => listener(event.error));
    };

    this.recognition.onend = () => {
      this.isListening = false;
      this.endListeners.forEach((listener) => listener());
    };
  }

  get supported(): boolean {
    return this.recognition !== null;
  }

  get listening(): boolean {
    return this.isListening;
  }

  onResult(listener: RecognitionListener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  onError(listener: RecognitionErrorListener) {
    this.errorListeners.push(listener);
    return () => {
      this.errorListeners = this.errorListeners.filter((l) => l !== listener);
    };
  }

  onEnd(listener: RecognitionEndListener) {
    this.endListeners.push(listener);
    return () => {
      this.endListeners = this.endListeners.filter((l) => l !== listener);
    };
  }

  start() {
    if (!this.recognition || this.isListening) return;
    try {
      this.recognition.start();
      this.isListening = true;
    } catch {
      // Recognition may throw if called while already starting; ignore safely.
    }
  }

  stop() {
    if (!this.recognition || !this.isListening) return;
    try {
      this.recognition.stop();
    } catch {
      // ignore
    }
  }

  abort() {
    if (!this.recognition) return;
    try {
      this.recognition.abort();
      this.isListening = false;
    } catch {
      // ignore
    }
  }
}

export class SpeechSynthesisEngine {
  private synth: SpeechSynthesis | null = null;
  private preferredVoice: SpeechSynthesisVoice | null = null;

  constructor() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    this.synth = window.speechSynthesis;
    this.loadVoice();

    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = () => this.loadVoice();
    }
  }

  private loadVoice() {
    if (!this.synth) return;
    const voices = this.synth.getVoices();
    // Prefer a warm, natural-sounding English voice if available.
    this.preferredVoice =
      voices.find(
        (v) =>
          v.lang.startsWith("en") &&
          /female|samantha|victoria|zira|jenny/i.test(v.name)
      ) ??
      voices.find((v) => v.lang.startsWith("en")) ??
      voices[0] ??
      null;
  }

  get supported(): boolean {
    return this.synth !== null;
  }

  speak(
    text: string,
    onStart?: () => void,
    onEnd?: () => void
  ): Promise<void> {
    return new Promise((resolve) => {
      if (!this.synth) {
        resolve();
        return;
      }

      // Cancel any in-flight speech to avoid overlap.
      this.synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      if (this.preferredVoice) {
        utterance.voice = this.preferredVoice;
      }
      utterance.rate = 1.0;
      utterance.pitch = 1.05;
      utterance.volume = 1;

      utterance.onstart = () => onStart?.();
      utterance.onend = () => {
        onEnd?.();
        resolve();
      };
      utterance.onerror = () => {
        onEnd?.();
        resolve();
      };

      this.synth.speak(utterance);
    });
  }

  cancel() {
    this.synth?.cancel();
  }
}
