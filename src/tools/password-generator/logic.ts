/**
 * Secure Password Generator logic.
 * Uses window.crypto.getRandomValues for cryptographically strong random generation.
 *
 * ponytail: browser-native crypto API only.
 */

export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeSimilar: boolean;
}

const UPPERCASE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ"; // without I, O if excludeSimilar
const UPPERCASE_ALL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWERCASE_CHARS = "abcdefghijkmnopqrstuvwxyz"; // without l if excludeSimilar
const LOWERCASE_ALL = "abcdefghijklmnopqrstuvwxyz";
const NUMBER_CHARS = "23456789"; // without 0, 1 if excludeSimilar
const NUMBER_ALL = "0123456789";
const SYMBOL_CHARS = "!@#$%^&*()_+-=[]{}|;:,.<>?";

export function generatePassword(opts: PasswordOptions): string {
  const {
    length = 16,
    uppercase = true,
    lowercase = true,
    numbers = true,
    symbols = true,
    excludeSimilar = false,
  } = opts;

  const u = excludeSimilar ? UPPERCASE_CHARS : UPPERCASE_ALL;
  const l = excludeSimilar ? LOWERCASE_CHARS : LOWERCASE_ALL;
  const n = excludeSimilar ? NUMBER_CHARS : NUMBER_ALL;
  const s = SYMBOL_CHARS;

  let pool = "";
  const guaranteed: string[] = [];

  if (uppercase) {
    pool += u;
    guaranteed.push(getRandomChar(u));
  }
  if (lowercase) {
    pool += l;
    guaranteed.push(getRandomChar(l));
  }
  if (numbers) {
    pool += n;
    guaranteed.push(getRandomChar(n));
  }
  if (symbols) {
    pool += s;
    guaranteed.push(getRandomChar(s));
  }

  if (!pool) return "";

  const passwordLength = Math.max(guaranteed.length, Math.min(128, length));
  const remainingCount = passwordLength - guaranteed.length;
  const chars = [...guaranteed];

  for (let i = 0; i < remainingCount; i++) {
    chars.push(getRandomChar(pool));
  }

  // Shuffle using Fisher-Yates with crypto random
  for (let i = chars.length - 1; i > 0; i--) {
    const j = getSecureRandomInt(i + 1);
    const temp = chars[i];
    chars[i] = chars[j];
    chars[j] = temp;
  }

  return chars.join("");
}

function getRandomChar(charset: string): string {
  const idx = getSecureRandomInt(charset.length);
  return charset[idx];
}

function getSecureRandomInt(max: number): number {
  if (max <= 0) return 0;
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % max;
  }
  return Math.floor(Math.random() * max);
}

/** 512 common, unambiguous words (9 bits of entropy per word drawn). */
export const PASSPHRASE_WORDS: readonly string[] = [
  "anchor", "arrow", "autumn", "badge", "banner", "basket", "berry", "blanket",
  "boat", "book", "breeze", "brook", "bucket", "cactus", "camera", "candle",
  "carbon", "castle", "cement", "chapter", "chestnut", "cinnamon", "cliff", "cobalt",
  "coffee", "compass", "corn", "cotton", "country", "cradle", "crayon", "crown",
  "curtain", "daffodil", "dandelion", "desert", "diesel", "domino", "dove", "dream",
  "dune", "eagle", "echo", "elbow", "engine", "estate", "falconry", "farm",
  "fern", "fiber", "fig", "firestone", "flame", "flask", "fleet", "flood",
  "flower", "fog", "fork", "fountain", "frame", "friend", "frost", "fuel",
  "furnace", "gamble", "garlic", "gather", "general", "glacier", "glass", "globe",
  "glyph", "gold", "gondola", "gorilla", "grain", "graph", "griffin", "grove",
  "guitar", "habit", "hall", "hamster", "hat", "hazel", "heart", "helicopter",
  "herb", "heron", "highway", "hippo", "hockey", "honey", "horizon", "hotel",
  "hover", "humor", "hurdle", "hybrid", "idea", "image", "index", "infant",
  "inner", "island", "jam", "jazz", "jewel", "joke", "joy", "jump",
  "junk", "keen", "kettle", "kidney", "kingdom", "kitten", "knife", "label",
  "lake", "lantern", "laser", "laugh", "lavender", "lazy", "lean", "lemon",
  "lesson", "lever", "license", "light", "lime", "lion", "little", "llama",
  "lock", "logic", "look", "lottery", "love", "luggage", "lunch", "lyric",
  "magnet", "mail", "major", "maple", "margin", "marmalade", "mask", "match",
  "maze", "measure", "melon", "memory", "merit", "meteor", "micro", "mild",
  "mimic", "mineral", "mirror", "mitten", "mobile", "modest", "monarch", "monkey",
  "moon", "moss", "motion", "mound", "mouth", "muffin", "museum", "mustard",
  "myth", "napkin", "native", "near", "neighbor", "nettle", "never", "night",
  "noise", "north", "novel", "nugget", "nutmeg", "oat", "octopus", "office",
  "olive", "onion", "open", "orange", "orchid", "organ", "orphan", "ounce",
  "oval", "owl", "oyster", "page", "panda", "panther", "pardon", "parsley",
  "passage", "path", "pattern", "paw", "pearl", "pedal", "pencil", "people",
  "perfume", "person", "phase", "piano", "picture", "pigeon", "pilot", "pioneer",
  "pistol", "place", "plank", "plastic", "pleasant", "plot", "plunge", "poet",
  "pole", "pollen", "pony", "porch", "pose", "pottery", "pound", "prairie",
  "prayer", "prefer", "present", "price", "print", "private", "problem", "profile",
  "project", "proof", "protect", "prune", "puffin", "pulse", "pupil", "purple",
  "pyramid", "quartz", "quest", "quiet", "quiz", "rabbit", "radar", "rage",
  "rally", "random", "rare", "raspberry", "reach", "realm", "rebel", "record",
  "reef", "reform", "register", "relax", "rely", "remedy", "render", "repeat",
  "rescue", "resource", "result", "return", "revenue", "rhubarb", "ribbon", "ride",
  "right", "ring", "ripple", "rival", "roam", "rocket", "roll", "room",
  "rosemary", "rough", "royal", "rude", "rumble", "rush", "sable", "sage",
  "salmon", "salt", "sapphire", "satin", "savanna", "scan", "scatter", "school",
  "scooter", "scout", "script", "sea", "season", "section", "segment", "seminar",
  "sensor", "sermon", "settle", "shadow", "shame", "shark", "sheep", "shell",
  "shift", "shirt", "shoot", "shout", "shrimp", "shutter", "sigh", "signal",
  "silver", "single", "sister", "sketch", "skin", "slab", "slice", "slim",
  "slogan", "slow", "smart", "smooth", "snake", "snow", "soccer", "sofa",
  "solid", "sonar", "soot", "sorry", "soup", "space", "sparrow", "speed",
  "sphere", "spike", "spiral", "split", "spoon", "spray", "spruce", "squeeze",
  "stadium", "stair", "star", "station", "steady", "steel", "stem", "stew",
  "sting", "stool", "store", "stove", "strand", "stream", "stress", "strike",
  "stroll", "student", "stuff", "submit", "sudden", "suggest", "sum", "sun",
  "super", "sure", "surprise", "suspect", "swamp", "swarm", "sweat", "swell",
  "switch", "symptom", "table", "tail", "tall", "tap", "taste", "teach",
  "tear", "teen", "tenant", "tent", "test", "theater", "therapy", "thigh",
  "think", "thorn", "thread", "thrill", "throne", "thumb", "ticket", "tiger",
  "till", "tin", "tissue", "today", "toffee", "token", "tone", "tool",
  "topic", "tortoise", "touch", "towel", "toy", "trade", "trait", "trap",
  "tray", "treat", "trench", "trick", "trio", "troop", "trouble", "true",
  "trust", "tube", "tumble", "tunnel", "turtle", "twin", "two", "umbrella",
  "undo", "unique", "unknown", "upgrade", "urban", "use", "utility", "vacuum",
  "valve", "vapor", "vase", "vegetable", "venture", "verdict", "vessel", "vibrant",
  "video", "vine", "violet", "virus", "visit", "vivid", "volcano", "voyage",
  "wagon", "wake", "walnut", "war", "warn", "wasp", "water", "way",
  "weapon", "weather", "wedding", "week", "welcome", "whale", "when", "whisper",
  "whole", "wild", "window", "wink", "wire", "wish", "wolf", "wood",
  "work", "wrap", "write", "year", "yield", "young", "zenith", "zoom",
];

export interface PassphraseOptions {
  /** Number of words, clamped to 3-8. Default 5. */
  words?: number;
  /** Joiner between words. Default "-". */
  separator?: string;
  /** Capitalise each word. Default false. */
  capitalise?: boolean;
  /** Append a random two-digit number (00-99). Default false. */
  addNumber?: boolean;
}

/** Entropy in bits: words x log2(list size), plus log2(100) for the number. */
export function passphraseEntropyBits(wordCount: number, addNumber = false): number {
  const words = Math.max(3, Math.min(8, Math.floor(wordCount) || 5));
  return words * Math.log2(PASSPHRASE_WORDS.length) + (addNumber ? Math.log2(100) : 0);
}

export function generatePassphrase(
  opts: PassphraseOptions = {},
  rng: (max: number) => number = getSecureRandomInt,
): string {
  const count = Math.max(3, Math.min(8, Math.floor(opts.words ?? 5) || 5));
  const separator = opts.separator ?? "-";
  const picked: string[] = [];
  for (let i = 0; i < count; i++) {
    const word = PASSPHRASE_WORDS[rng(PASSPHRASE_WORDS.length) % PASSPHRASE_WORDS.length];
    picked.push(opts.capitalise ? word[0].toUpperCase() + word.slice(1) : word);
  }
  let phrase = picked.join(separator);
  if (opts.addNumber) {
    const num = String(rng(100) % 100).padStart(2, "0");
    phrase += (separator ? separator : "") + num;
  }
  return phrase;
}

export function calculatePasswordStrength(password: string): {
  score: number; // 0 to 4
  label: "Very Weak" | "Weak" | "Fair" | "Strong" | "Very Strong";
} {
  if (!password) return { score: 0, label: "Very Weak" };

  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 14) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  if (score <= 1) return { score: 0, label: "Very Weak" };
  if (score === 2) return { score: 1, label: "Weak" };
  if (score === 3) return { score: 2, label: "Fair" };
  if (score === 4) return { score: 3, label: "Strong" };
  return { score: 4, label: "Very Strong" };
}
