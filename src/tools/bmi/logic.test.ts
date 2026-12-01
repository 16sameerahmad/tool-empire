import { describe, expect, it } from "vitest";
import { bmi, bmiCategory, bmiPrime, cmToFeetInches, feetInchesToCm, inchesToMeters, kgToLb, ponderalIndex, poundsToKg, validateHeightCm, validateMetric, validateWeightKg } from "./logic";

describe("BMI", () => {
  it("calculates and classifies metric values", () => expect(bmiCategory(Number(bmi(70, 1.75).toFixed(1)))).toBe("Normal"));
  it("handles boundaries", () => { expect(bmiCategory(25)).toBe("Overweight"); expect(bmiCategory(18.5)).toBe("Normal"); expect(bmiCategory(30)).toBe("Obese"); });
  it("converts imperial values", () => expect(Number(bmi(poundsToKg(150), inchesToMeters(66)).toFixed(1))).toBe(24.2));
  it("validates metric input", () => { expect(validateMetric(70, 0)).toContain("Height"); expect(validateMetric(600, 175)).toContain("Weight"); });
  it("computes BMI Prime (BMI / 25)", () => { expect(bmiPrime(25)).toBe(1); expect(Number(bmiPrime(20).toFixed(2))).toBe(0.8); expect(Number(bmiPrime(24.2).toFixed(2))).toBe(0.97); });
  it("computes Ponderal Index (kg / m^3)", () => { expect(Number(ponderalIndex(70, 1.8).toFixed(1))).toBe(12.0); expect(Number(ponderalIndex(65, 1.8).toFixed(1))).toBe(11.1); });
  it("converts cm to feet/inches and back", () => {
    expect(cmToFeetInches(170)).toEqual({ feet: 5, inches: 6.9 });
    expect(cmToFeetInches(180)).toEqual({ feet: 5, inches: 10.9 });
    expect(Number(feetInchesToCm(5, 7).toFixed(1))).toBe(170.2);
    expect(Number(feetInchesToCm(5, 10).toFixed(1))).toBe(177.8);
  });
  it("converts kg to lb and back", () => { expect(Number(kgToLb(70).toFixed(1))).toBe(154.3); expect(Number(poundsToKg(kgToLb(70)).toFixed(1))).toBe(70); });
  it("validates each field on its own (no error for the empty field)", () => {
    expect(validateHeightCm(170)).toBeNull();
    expect(validateHeightCm(20)).toContain("Height");
    expect(validateWeightKg(70)).toBeNull();
    expect(validateWeightKg(5)).toContain("Weight");
  });
});
