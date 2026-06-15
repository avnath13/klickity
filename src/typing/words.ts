// Common English words for the typing test (curated, original list).
const WORDS = [
  "the", "and", "for", "are", "but", "not", "you", "all", "any", "can",
  "her", "was", "one", "our", "out", "day", "get", "has", "him", "his",
  "how", "man", "new", "now", "old", "see", "two", "way", "who", "boy",
  "did", "its", "let", "put", "say", "she", "too", "use", "that", "with",
  "have", "this", "will", "your", "from", "they", "know", "want", "been",
  "good", "much", "some", "time", "very", "when", "come", "here", "just",
  "like", "long", "make", "many", "over", "such", "take", "than", "them",
  "well", "were", "what", "work", "year", "back", "call", "came", "each",
  "even", "find", "give", "hand", "high", "keep", "last", "left", "life",
  "live", "look", "made", "most", "move", "must", "name", "need", "next",
  "open", "part", "play", "said", "same", "seem", "show", "side", "tell",
  "turn", "used", "ways", "week", "went", "word", "about", "after", "again",
  "below", "could", "every", "first", "found", "great", "house", "large",
  "learn", "never", "other", "place", "plant", "point", "right", "small",
  "sound", "spell", "still", "study", "their", "there", "these", "thing",
  "think", "three", "water", "where", "which", "world", "would", "write",
  "quick", "brown", "jumps", "lazy", "while", "young", "group", "begin",
  "happy", "light", "music", "night", "paper", "river", "story", "table",
  "under", "white", "green", "black", "voice", "power", "money", "month",
  "level", "order", "field", "value", "based", "early", "force", "above",
  "across", "almost", "always", "animal", "answer", "around", "before",
  "better", "across", "change", "course", "during", "enough", "family",
  "follow", "friend", "ground", "having", "really", "school", "second",
  "should", "simple", "though", "toward", "travel", "wonder", "system",
  "moment", "nature", "reason", "season", "single", "spring", "strong",
  "common", "differ", "letter", "modern", "object", "person", "result",
  "almost", "indeed", "rather", "nearly", "mostly", "slowly", "softly",
  "gentle", "bright", "silent", "smooth", "steady", "future", "garden",
  "island", "memory", "office", "pocket", "silver", "winter", "yellow",
];

const PUNCT = [",", ".", ".", "?", "!", ";", ":"];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function capitalize(w: string): string {
  return w[0].toUpperCase() + w.slice(1);
}

export interface GenOptions {
  punctuation: boolean;
  numbers: boolean;
}

function makeWord(opts: GenOptions, capNext: boolean): { word: string; endsSentence: boolean } {
  // Numbers occasionally replace a word when enabled.
  if (opts.numbers && Math.random() < 0.12) {
    const n = Math.floor(Math.random() * 9000) + 1;
    return { word: String(n), endsSentence: false };
  }
  let w = pick(WORDS);
  if (capNext) w = capitalize(w);
  let endsSentence = false;
  if (opts.punctuation && Math.random() < 0.16) {
    const p = pick(PUNCT);
    w += p;
    if (p === "." || p === "!" || p === "?") endsSentence = true;
  }
  return { word: w, endsSentence };
}

/** Build a target string with the given options. */
export function makeTarget(count = 220, opts: GenOptions = { punctuation: false, numbers: false }): string {
  const out: string[] = [];
  let capNext = opts.punctuation; // start capitalized when punctuation on
  for (let i = 0; i < count; i++) {
    const { word, endsSentence } = makeWord(opts, capNext);
    const w = word.trim();
    if (w) out.push(w);
    capNext = opts.punctuation && endsSentence;
  }
  // Single-spaced, no stray gaps.
  return out.join(" ").replace(/\s+/g, " ").trim();
}

export function extendTarget(
  target: string,
  count = 60,
  opts: GenOptions = { punctuation: false, numbers: false }
): string {
  return target + " " + makeTarget(count, opts);
}
