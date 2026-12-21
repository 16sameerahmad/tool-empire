export type EmiResult = { monthlyPayment: number; totalPayment: number; totalInterest: number; processingFee: number; totalCost: number; monthlyPropertyTax: number; monthlyInsurance: number; totalMonthlyPayment: number };

export function validateEmi(principal: number, annualRatePct: number, tenureMonths: number): string | null {
  if (!Number.isFinite(principal) || principal <= 0 || principal > 1_000_000_000_000) return "Loan amount must be greater than 0 and no more than 1,000,000,000,000.";
  if (!Number.isFinite(annualRatePct) || annualRatePct < 0 || annualRatePct > 100 || !/^\d+(\.\d{1,2})?$/.test(String(annualRatePct))) return "Interest rate must be from 0 to 100 with up to 2 decimals.";
  if (!Number.isInteger(tenureMonths) || tenureMonths < 1 || tenureMonths > 600) return "Tenure must be a whole number from 1 to 600 months.";
  return null;
}

export function emi(principal: number, annualRatePct: number, tenureMonths: number, processingFee = 0, annualPropertyTax = 0, annualInsurance = 0): EmiResult | { error: string } {
  const error = validateEmi(principal, annualRatePct, tenureMonths);
  if (error) return { error };
  if (!Number.isFinite(processingFee) || processingFee < 0 || processingFee > 1_000_000_000_000) return { error: "Processing fee must be 0 or more and no more than 1,000,000,000,000." };
  if (!Number.isFinite(annualPropertyTax) || annualPropertyTax < 0 || annualPropertyTax > 1_000_000_000_000) return { error: "Property tax must be 0 or more and no more than 1,000,000,000,000 per year." };
  if (!Number.isFinite(annualInsurance) || annualInsurance < 0 || annualInsurance > 1_000_000_000_000) return { error: "Homeowners insurance must be 0 or more and no more than 1,000,000,000,000 per year." };
  const rate = annualRatePct / 12 / 100;
  const monthlyPayment = rate === 0 ? principal / tenureMonths : principal * rate * (1 + rate) ** tenureMonths / ((1 + rate) ** tenureMonths - 1);
  const totalPayment = monthlyPayment * tenureMonths;
  // Fee is upfront, not financed: monthly EMI is unchanged, total cost adds the fee.
  // Tax/insurance are escrow-style monthly add-ons: P&I is unchanged, total monthly adds annual/12 each.
  const monthlyPropertyTax = annualPropertyTax / 12;
  const monthlyInsurance = annualInsurance / 12;
  return { monthlyPayment, totalPayment, totalInterest: totalPayment - principal, processingFee, totalCost: totalPayment + processingFee, monthlyPropertyTax, monthlyInsurance, totalMonthlyPayment: monthlyPayment + monthlyPropertyTax + monthlyInsurance };
}
