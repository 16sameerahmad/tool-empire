export type EmiResult = { monthlyPayment: number; totalPayment: number; totalInterest: number; processingFee: number; totalCost: number; monthlyPropertyTax: number; monthlyInsurance: number; monthlyPmi: number; totalMonthlyPayment: number };

export function validateEmi(principal: number, annualRatePct: number, tenureMonths: number): string | null {
  if (!Number.isFinite(principal) || principal <= 0 || principal > 1_000_000_000_000) return "Loan amount must be greater than 0 and no more than 1,000,000,000,000.";
  if (!Number.isFinite(annualRatePct) || annualRatePct < 0 || annualRatePct > 100 || !/^\d+(\.\d{1,2})?$/.test(String(annualRatePct))) return "Interest rate must be from 0 to 100 with up to 2 decimals.";
  if (!Number.isInteger(tenureMonths) || tenureMonths < 1 || tenureMonths > 600) return "Tenure must be a whole number from 1 to 600 months.";
  return null;
}

export function emi(principal: number, annualRatePct: number, tenureMonths: number, processingFee = 0, annualPropertyTax = 0, annualInsurance = 0, annualPmi = 0): EmiResult | { error: string } {
  const error = validateEmi(principal, annualRatePct, tenureMonths);
  if (error) return { error };
  if (!Number.isFinite(processingFee) || processingFee < 0 || processingFee > 1_000_000_000_000) return { error: "Processing fee must be 0 or more and no more than 1,000,000,000,000." };
  if (!Number.isFinite(annualPropertyTax) || annualPropertyTax < 0 || annualPropertyTax > 1_000_000_000_000) return { error: "Property tax must be 0 or more and no more than 1,000,000,000,000 per year." };
  if (!Number.isFinite(annualInsurance) || annualInsurance < 0 || annualInsurance > 1_000_000_000_000) return { error: "Homeowners insurance must be 0 or more and no more than 1,000,000,000,000 per year." };
  if (!Number.isFinite(annualPmi) || annualPmi < 0 || annualPmi > 1_000_000_000_000) return { error: "PMI must be 0 or more and no more than 1,000,000,000,000 per year." };
  const rate = annualRatePct / 12 / 100;
  const monthlyPayment = rate === 0 ? principal / tenureMonths : principal * rate * (1 + rate) ** tenureMonths / ((1 + rate) ** tenureMonths - 1);
  const totalPayment = monthlyPayment * tenureMonths;
  // Fee is upfront, not financed: monthly EMI is unchanged, total cost adds the fee.
  // Tax/insurance/PMI are escrow-style monthly add-ons: P&I is unchanged, total monthly adds annual/12 each.
  const monthlyPropertyTax = annualPropertyTax / 12;
  const monthlyInsurance = annualInsurance / 12;
  const monthlyPmi = annualPmi / 12;
  return { monthlyPayment, totalPayment, totalInterest: totalPayment - principal, processingFee, totalCost: totalPayment + processingFee, monthlyPropertyTax, monthlyInsurance, monthlyPmi, totalMonthlyPayment: monthlyPayment + monthlyPropertyTax + monthlyInsurance + monthlyPmi };
}

export type PrepaymentImpact = { payoffMonth: number; monthsSaved: number; totalInterest: number; interestSaved: number; newMonthlyPayment: number };

/**
 * One-time prepayment. Tenure mode (default): the EMI stays the same, the
 * prepayment is applied to principal right after that month's EMI, and the
 * loan simply ends earlier. EMI mode: the tenure stays the same and the EMI
 * is recomputed on the reduced balance over the remaining months, so the
 * monthly payment drops (newMonthlyPayment) and less interest is saved.
 * Invalid prepayment inputs (amount <= 0, or afterMonth outside
 * 1..months-1) are a no-op returning the base totals.
 */
export function prepaymentImpact(principal: number, annualRatePct: number, tenureMonths: number, prepayAmount: number, afterMonth: number, mode: "tenure" | "emi" = "tenure"): PrepaymentImpact {
  if (validateEmi(principal, annualRatePct, tenureMonths)) return { payoffMonth: tenureMonths, monthsSaved: 0, totalInterest: 0, interestSaved: 0, newMonthlyPayment: 0 };
  const rate = annualRatePct / 12 / 100;
  const monthlyPayment = rate === 0 ? principal / tenureMonths : principal * rate * (1 + rate) ** tenureMonths / ((1 + rate) ** tenureMonths - 1);
  const baseInterest = monthlyPayment * tenureMonths - principal;
  const validPrepay = Number.isFinite(prepayAmount) && prepayAmount > 0 && Number.isInteger(afterMonth) && afterMonth >= 1 && afterMonth <= tenureMonths - 1;
  if (!validPrepay) return { payoffMonth: tenureMonths, monthsSaved: 0, totalInterest: baseInterest, interestSaved: 0, newMonthlyPayment: monthlyPayment };
  let balance = principal;
  let totalInterest = 0;
  let payoffMonth = tenureMonths;
  for (let month = 1; month <= tenureMonths; month++) {
    const interest = balance * rate;
    totalInterest += interest;
    balance -= Math.min(monthlyPayment - interest, balance);
    if (month === afterMonth) {
      balance = Math.max(0, balance - prepayAmount);
      if (mode === "emi" && balance > 1e-9) {
        const remaining = tenureMonths - afterMonth;
        const newMonthlyPayment = rate === 0 ? balance / remaining : balance * rate * (1 + rate) ** remaining / ((1 + rate) ** remaining - 1);
        const emiModeInterest = totalInterest + newMonthlyPayment * remaining - balance;
        return { payoffMonth: tenureMonths, monthsSaved: 0, totalInterest: emiModeInterest, interestSaved: baseInterest - emiModeInterest, newMonthlyPayment };
      }
    }
    if (balance <= 1e-9) { payoffMonth = month; break; }
  }
  return { payoffMonth, monthsSaved: tenureMonths - payoffMonth, totalInterest, interestSaved: baseInterest - totalInterest, newMonthlyPayment: payoffMonth < tenureMonths && mode === "emi" ? 0 : monthlyPayment };
}
