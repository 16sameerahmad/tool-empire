import { describe, expect, it } from "vitest";
import { emi } from "./logic";

describe("emi", () => {
  it("calculates a standard loan", () => expect(emi(100000, 12, 12)).toMatchObject({ monthlyPayment: expect.closeTo(8884.878867834166, 10), totalPayment: expect.closeTo(106618.54641400999, 6), totalInterest: expect.closeTo(6618.54641400999, 6) }));
  it("handles zero interest", () => expect(emi(120000, 0, 12)).toEqual({ monthlyPayment: 10000, totalPayment: 120000, totalInterest: 0, processingFee: 0, totalCost: 120000, monthlyPropertyTax: 0, monthlyInsurance: 0, totalMonthlyPayment: 10000 }));
  it("adds an upfront processing fee to total cost without changing the EMI", () => { const base = emi(100000, 12, 12); const withFee = emi(100000, 12, 12, 10000); if ("error" in base || "error" in withFee) throw new Error("unexpected error"); expect(withFee.monthlyPayment).toBe(base.monthlyPayment); expect(withFee.processingFee).toBe(10000); expect(withFee.totalCost).toBeCloseTo(base.totalPayment + 10000, 6); expect(emi(100000, 12, 12, 0)).toEqual(base); });
  it("adds annual property tax and insurance as monthly escrow without changing P&I", () => { const base = emi(300000, 6.5, 360); const withEscrow = emi(300000, 6.5, 360, 0, 3600, 1200); if ("error" in base || "error" in withEscrow) throw new Error("unexpected error"); expect(withEscrow.monthlyPayment).toBe(base.monthlyPayment); expect(withEscrow.monthlyPropertyTax).toBe(300); expect(withEscrow.monthlyInsurance).toBe(100); expect(withEscrow.totalMonthlyPayment).toBeCloseTo(base.monthlyPayment + 400, 6); expect(emi(300000, 6.5, 360, 0, 0, 0)).toEqual(base); });
  it("rejects negative property tax or insurance", () => { expect(emi(300000, 6.5, 360, 0, -1)).toEqual({ error: expect.stringContaining("Property tax") }); expect(emi(300000, 6.5, 360, 0, 0, -1)).toEqual({ error: expect.stringContaining("Homeowners insurance") }); });
  it("rejects a negative processing fee", () => expect(emi(100000, 12, 12, -1)).toEqual({ error: expect.stringContaining("Processing fee") }));
  it("rejects invalid values and supports a large finite loan", () => { expect(emi(0, 12, 12)).toEqual({ error: expect.stringContaining("Loan amount") }); expect(emi(100000, 12, 601)).toEqual({ error: expect.stringContaining("Tenure") }); const result = emi(1_000_000_000_000, 12, 600); expect(result).not.toHaveProperty("error"); });
});
