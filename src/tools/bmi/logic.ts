export type BmiCategory = "Underweight" | "Normal" | "Overweight" | "Obese";

export function bmi(weightKg: number, heightM: number): number {
  return weightKg / (heightM * heightM);
}

export function bmiCategory(value: number): BmiCategory {
  if (value < 18.5) return "Underweight";
  if (value < 25) return "Normal";
  if (value < 30) return "Overweight";
  return "Obese";
}

export function poundsToKg(pounds: number): number { return pounds * 0.45359237; }
export function kgToLb(kg: number): number { return kg * 2.2046226218; }
export function inchesToMeters(inches: number): number { return inches * 0.0254; }

/** BMI Prime = BMI / 25 (upper limit of the WHO normal range). */
export function bmiPrime(value: number): number { return value / 25; }

/** Ponderal Index = weight (kg) / height (m)^3 — more reliable at height extremes. */
export function ponderalIndex(weightKg: number, heightM: number): number { return weightKg / (heightM * heightM * heightM); }

/** cm → feet + inches (inches rounded to 1 decimal, rolls over at 12). */
export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = Math.round((cm / 2.54) * 10) / 10;
  let feet = Math.floor(totalInches / 12);
  let inches = Math.round((totalInches - feet * 12) * 10) / 10;
  if (inches >= 12) { feet += 1; inches = 0; }
  return { feet, inches };
}

export function feetInchesToCm(feet: number, inches: number): number {
  return (feet * 12 + inches) * 2.54;
}

/** Per-field validation: only the field the user actually typed is judged, so no
 *  error flashes while the other field is still empty. */
export function validateHeightCm(heightCm: number): string | null {
  if (!Number.isFinite(heightCm) || heightCm < 50 || heightCm > 250) return "Height must be between 50 and 250 cm.";
  return null;
}

export function validateWeightKg(weightKg: number): string | null {
  if (!Number.isFinite(weightKg) || weightKg < 10 || weightKg > 500) return "Weight must be between 10 and 500 kg.";
  return null;
}

export function validateMetric(weightKg: number, heightCm: number): string | null {
  if (!Number.isFinite(heightCm) || heightCm < 50 || heightCm > 250) return "Height must be between 50 and 250 cm.";
  if (!Number.isFinite(weightKg) || weightKg < 10 || weightKg > 500) return "Weight must be between 10 and 500 kg.";
  return null;
}
