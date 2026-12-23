import { describe, it, expect } from "vitest";
import { generatePassword, calculatePasswordStrength, generatePassphrase, passphraseEntropyBits, PASSPHRASE_WORDS } from "./logic";

describe("Password Generator logic", () => {
  it("generates password with requested length", () => {
    const pw = generatePassword({
      length: 24,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
      excludeSimilar: false,
    });
    expect(pw.length).toBe(24);
  });

  it("handles empty options gracefully", () => {
    const pw = generatePassword({
      length: 16,
      uppercase: false,
      lowercase: false,
      numbers: false,
      symbols: false,
      excludeSimilar: false,
    });
    expect(pw).toBe("");
  });

  it("calculates strength accurately", () => {
    expect(calculatePasswordStrength("123").label).toBe("Very Weak");
    expect(calculatePasswordStrength("Passw0rd!Secure2026").label).toBe("Very Strong");
  });

  it("passphrase: injected RNG picks exact words, options exact", () => {
    const seq = [0, 1, 2, 3, 4];
    let i = 0;
    const rng = () => seq[i++];
    expect(generatePassphrase({ words: 3 }, rng)).toBe(
      [PASSPHRASE_WORDS[0], PASSPHRASE_WORDS[1], PASSPHRASE_WORDS[2]].join("-"),
    );
    i = 0;
    const cap = generatePassphrase({ words: 3, separator: ".", capitalise: true, addNumber: true }, () => [0, 1, 2, 7][i++]);
    const w = (n: number) => PASSPHRASE_WORDS[n][0].toUpperCase() + PASSPHRASE_WORDS[n].slice(1);
    expect(cap).toBe(`${w(0)}.${w(1)}.${w(2)}.07`);
  });

  it("passphrase: word count honoured and clamped 3-8, entropy from list size", () => {
    expect(PASSPHRASE_WORDS.length).toBe(512);
    expect(new Set(PASSPHRASE_WORDS).size).toBe(512);
    expect(generatePassphrase({ words: 5 }, () => 0).split("-")).toHaveLength(5);
    expect(generatePassphrase({ words: 99 }, () => 0).split("-")).toHaveLength(8);
    expect(generatePassphrase({ words: 1 }, () => 0).split("-")).toHaveLength(3);
    expect(passphraseEntropyBits(5)).toBe(45);
    expect(passphraseEntropyBits(8)).toBe(72);
    expect(passphraseEntropyBits(5, true)).toBeCloseTo(45 + Math.log2(100));
  });
});
