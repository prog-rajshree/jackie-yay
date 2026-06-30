import {
  DENIM_BRANDS,
  DenimBrand,
  FIT_FRUSTRATION_OPTIONS,
  FitFrustration,
  HEIGHT_OPTIONS,
  HeightOption,
  THIGH_FIT_OPTIONS,
  ThighFit,
  WAISTBAND_OPTIONS,
  WAIST_FIT_OPTIONS,
  WaistFitPreference,
  WaistbandPosition,
  generateHipRange,
  generateWaistRange,
} from "./types";

export interface ParseResult<T> {
  success: boolean;
  value: T | null;
  isSkip: boolean;
  rawText: string;
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[.,!?]/g, "")
    .replace(/\s+/g, " ");
}

const SKIP_PHRASES = [
  "skip",
  "skip it",
  "skip that",
  "no answer",
  "i don't know",
  "i dont know",
  "next",
  "pass",
  "not sure",
];

export function isSkipCommand(text: string): boolean {
  const n = normalize(text);
  return SKIP_PHRASES.some((p) => n === p || n.includes(p));
}

const NUMBER_WORDS: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
  hundred: 100,
};

/**
 * Converts word-form numbers into a single number.
 *
 * Handles two distinct grammars:
 *  - Compound tens+ones, e.g. "thirty two" -> 32
 *  - Colloquial hundred-shorthand for larger numbers (typically weight),
 *    e.g. "one fifty" -> 150, "two ten" -> 210
 *
 * The shorthand applies specifically when a single digit word (one-nine) is
 * immediately followed by a tens/teens word — that combination only makes
 * sense as "<digit> hundred <remainder>" in natural speech (nobody means
 * "one" + "fifty" = 51 when they say "one fifty").
 */
function wordsToNumber(text: string): number | null {
  const tokens = normalize(text)
    .split(" ")
    .filter((t) => t in NUMBER_WORDS);

  if (tokens.length === 0) return null;

  const values = tokens.map((t) => NUMBER_WORDS[t]);

  // Colloquial shorthand: single digit (1-9) followed by a tens/teens value
  // (10-99) with nothing else around it, e.g. "one fifty", "two ten".
  if (
    values.length === 2 &&
    values[0] >= 1 &&
    values[0] <= 9 &&
    values[1] >= 10 &&
    values[1] <= 99
  ) {
    return values[0] * 100 + values[1];
  }

  // Otherwise, accumulate normally: tens + ones ("thirty two" -> 32),
  // and explicit "hundred" multiplies the running total.
  let current = 0;
  for (const val of values) {
    if (val === 100) {
      current = current === 0 ? 100 : current * 100;
    } else {
      current += val;
    }
  }

  return current;
}

/**
 * Extracts the first plain digit sequence from text (handles "30", "30 inches", "around 30").
 */
function extractDigits(text: string): number | null {
  const match = text.match(/\d+(\.\d+)?/);
  if (!match) return null;
  return parseFloat(match[0]);
}

/**
 * General-purpose numeric extraction: tries digits first, then word-numbers.
 */
export function extractNumber(text: string): number | null {
  const digitResult = extractDigits(text);
  if (digitResult !== null) return digitResult;

  const wordResult = wordsToNumber(text);
  if (wordResult !== null) return wordResult;

  return null;
}

/**
 * Parses height from natural speech.
 * Handles: "five foot six", "5 foot 6", "5'6", "five six", "5 6", "five eleven"
 */
export function parseHeight(text: string): ParseResult<HeightOption> {
  const raw = text;
  const n = normalize(text);

  if (isSkipCommand(n)) {
    return { success: false, value: null, isSkip: true, rawText: raw };
  }

  // Pattern: digit foot/ft digit (inches), e.g. "5 foot 6", "5'6", "5ft6"
  const digitPattern =
    /(\d{1,2})\s*(?:'|ft|feet|foot)\s*(\d{1,2})?\s*(?:"|in|inch|inches)?/;
  const digitMatch = n.match(digitPattern);

  if (digitMatch) {
    const feet = parseInt(digitMatch[1], 10);
    const inches = digitMatch[2] ? parseInt(digitMatch[2], 10) : 0;
    const candidate = `${feet}'${inches}"`;
    const found = (HEIGHT_OPTIONS as readonly string[]).find(
      (h) => h === candidate
    );
    if (found) {
      return {
        success: true,
        value: found as HeightOption,
        isSkip: false,
        rawText: raw,
      };
    }
  }

  // Word pattern: "five foot six", "five eleven", "six foot two"
  const wordFeetMatch = n.match(
    /(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s*(?:foot|feet|ft|')?\s*(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven)?/
  );

  if (wordFeetMatch && wordFeetMatch[1] in NUMBER_WORDS) {
    const feet = NUMBER_WORDS[wordFeetMatch[1]];
    const inches =
      wordFeetMatch[2] && wordFeetMatch[2] in NUMBER_WORDS
        ? NUMBER_WORDS[wordFeetMatch[2]]
        : 0;
    const candidate = `${feet}'${inches}"`;
    const found = (HEIGHT_OPTIONS as readonly string[]).find(
      (h) => h === candidate
    );
    if (found) {
      return {
        success: true,
        value: found as HeightOption,
        isSkip: false,
        rawText: raw,
      };
    }
  }

  return { success: false, value: null, isSkip: false, rawText: raw };
}

/**
 * Parses weight from natural speech. Optional field, supports skip.
 * Handles: "around 150 pounds", "one fifty", "150"
 */
export function parseWeight(text: string): ParseResult<number> {
  const raw = text;
  if (isSkipCommand(text)) {
    return { success: false, value: null, isSkip: true, rawText: raw };
  }

  const num = extractNumber(text);
  if (num !== null && num > 50 && num < 600) {
    return { success: true, value: Math.round(num), isSkip: false, rawText: raw };
  }

  return { success: false, value: null, isSkip: false, rawText: raw };
}

/**
 * Parses waist/hip measurement from natural speech.
 * Handles: "around thirty inches", "30", "thirty two inches"
 */
export function parseMeasurement(
  text: string,
  validRange: number[]
): ParseResult<number> {
  const raw = text;
  if (isSkipCommand(text)) {
    return { success: false, value: null, isSkip: true, rawText: raw };
  }

  const num = extractNumber(text);
  if (num !== null) {
    const rounded = Math.round(num);
    if (validRange.includes(rounded)) {
      return { success: true, value: rounded, isSkip: false, rawText: raw };
    }
  }

  return { success: false, value: null, isSkip: false, rawText: raw };
}

export function parseWaist(text: string): ParseResult<number> {
  return parseMeasurement(text, generateWaistRange());
}

export function parseHip(text: string): ParseResult<number> {
  return parseMeasurement(text, generateHipRange());
}

/**
 * Generic fuzzy option matcher: matches spoken text against a list of option labels,
 * using substring containment and keyword overlap.
 */
function fuzzyMatchOption<T extends string>(
  text: string,
  options: readonly T[]
): T | null {
  const n = normalize(text);

  // Exact or substring match first.
  for (const opt of options) {
    const optNorm = normalize(opt);
    if (n === optNorm || n.includes(optNorm)) {
      return opt;
    }
  }

  // Keyword-level match: every significant word in the option appears in input.
  for (const opt of options) {
    const optWords = normalize(opt)
      .split(" ")
      .filter((w) => w.length > 2);
    const matchCount = optWords.filter((w) => n.includes(w)).length;
    if (optWords.length > 0 && matchCount === optWords.length) {
      return opt;
    }
  }

  return null;
}

export function parseWaistFitPreference(
  text: string
): ParseResult<WaistFitPreference> {
  const raw = text;
  if (isSkipCommand(text)) {
    return { success: false, value: null, isSkip: true, rawText: raw };
  }
  const match = fuzzyMatchOption(text, WAIST_FIT_OPTIONS);
  return { success: !!match, value: match, isSkip: false, rawText: raw };
}

export function parseWaistbandPosition(
  text: string
): ParseResult<WaistbandPosition> {
  const raw = text;
  if (isSkipCommand(text)) {
    return { success: false, value: null, isSkip: true, rawText: raw };
  }
  const match = fuzzyMatchOption(text, WAISTBAND_OPTIONS);
  return { success: !!match, value: match, isSkip: false, rawText: raw };
}

export function parseThighFit(text: string): ParseResult<ThighFit> {
  const raw = text;
  if (isSkipCommand(text)) {
    return { success: false, value: null, isSkip: true, rawText: raw };
  }
  const match = fuzzyMatchOption(text, THIGH_FIT_OPTIONS);
  return { success: !!match, value: match, isSkip: false, rawText: raw };
}

export function parseFitFrustration(
  text: string
): ParseResult<FitFrustration> {
  const raw = text;
  if (isSkipCommand(text)) {
    return { success: false, value: null, isSkip: true, rawText: raw };
  }
  const match = fuzzyMatchOption(text, FIT_FRUSTRATION_OPTIONS);
  return { success: !!match, value: match, isSkip: false, rawText: raw };
}

/**
 * Parses one or more denim brand names from a single utterance.
 * Handles: "Levi's and Wrangler", "I've worn Zara, H and M, and Gap"
 */
export function parseBrands(text: string): {
  matched: DenimBrand[];
  rawText: string;
} {
  const n = normalize(text);
  const inputNorm = n.replace(/'/g, "").replace(/&/g, "and");

  // Sort by length descending so longer/more specific names are tested first
  // (avoids a short brand name incorrectly matching inside a longer one).
  const sortedBrands = [...DENIM_BRANDS].sort((a, b) => b.length - a.length);

  // Record the position in the utterance where each matched brand starts,
  // so results can be returned in the order they were actually spoken
  // rather than in scan order.
  const matchesWithPosition: { brand: DenimBrand; position: number }[] = [];

  for (const brand of sortedBrands) {
    if (brand === "H&M") {
      const hmPattern = /(^|\s)(h\s*(and|&)\s*m|hm)(\s|$)/;
      const match = inputNorm.match(hmPattern);
      if (match && match.index !== undefined) {
        matchesWithPosition.push({ brand, position: match.index });
      }
      continue;
    }

    if (brand === "G-Star Raw") {
      const idx =
        inputNorm.indexOf("g star") !== -1
          ? inputNorm.indexOf("g star")
          : inputNorm.indexOf("gstar");
      if (idx !== -1) {
        matchesWithPosition.push({ brand, position: idx });
      }
      continue;
    }

    const brandNorm = normalize(brand).replace(/'/g, "").replace(/&/g, "and");
    const idx = inputNorm.indexOf(brandNorm);
    if (idx !== -1) {
      // Avoid double-counting a brand whose name is a substring of an
      // already-matched longer brand at the same position (e.g. "Lee"
      // inside a longer matched phrase is fine to skip-guard here, but
      // since brands are distinct strings this mainly guards re-matches).
      const alreadyMatchedHere = matchesWithPosition.some(
        (m) => idx >= m.position && idx < m.position + brandNorm.length
      );
      if (!alreadyMatchedHere) {
        matchesWithPosition.push({ brand, position: idx });
      }
    }
  }

  const matched = matchesWithPosition
    .sort((a, b) => a.position - b.position)
    .map((m) => m.brand);

  return { matched, rawText: text };
}

/**
 * Determines if a user response indicates "none" / no previous brands.
 */
export function isNoneResponse(text: string): boolean {
  const n = normalize(text);
  const nonePatterns = [
    "none",
    "no brands",
    "never",
    "nothing",
    "first time",
    "haven't worn",
    "havent worn",
  ];
  return nonePatterns.some((p) => n.includes(p));
}

/**
 * Parses a free-text size answer (e.g. "thirty two", "medium", "32").
 * Sizes are stored as free text; this normalizes word-numbers to digits
 * when the utterance is clearly numeric, otherwise passes through cleaned text.
 */
export function parseBrandSize(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;

  const num = extractNumber(trimmed);

  if (num !== null && /\d/.test(trimmed)) {
    // Already contains a digit, e.g. "32" or "size 32" — normalize to the number.
    return String(Math.round(num));
  }

  if (num !== null && /^[a-z\s]+$/i.test(trimmed)) {
    // Purely word-based number, e.g. "thirty two".
    return String(Math.round(num));
  }

  return trimmed.replace(/^i (bought|got|wear|wore)\s*/i, "").trim() || trimmed;
}

/**
 * Yes/No detection for confirmation prompts.
 */
export function parseYesNo(text: string): "yes" | "no" | "unclear" {
  const n = normalize(text);
  const yesWords = ["yes", "yeah", "yep", "correct", "right", "sure", "yup", "affirmative"];
  const noWords = ["no", "nope", "wrong", "incorrect", "not right", "nah"];

  if (yesWords.some((w) => n === w || n.startsWith(w + " "))) return "yes";
  if (noWords.some((w) => n === w || n.startsWith(w + " "))) return "no";
  return "unclear";
}
