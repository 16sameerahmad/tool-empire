"use client";

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import type { ReactNode } from "react";
import { bmi, bmiPrime, cmToFeetInches, feetInchesToCm, kgToLb, ponderalIndex, poundsToKg, validateHeightCm, validateWeightKg } from "@/tools/bmi/logic";
import { emi, prepaymentImpact } from "@/tools/emi/logic";
import { sip } from "@/tools/sip/logic";
import { attendance, attendanceProjection } from "@/tools/attendance/logic";
import { ppf } from "@/tools/ppf/logic";
import { sgpaToCgpa } from "@/tools/sgpa/logic";
import { calculateSgpa, GRADE_ORDER, GRADE_POINTS } from "@/tools/sgpa-calculator/logic";
import { calculateFuelCost, type MileageUnit } from "@/tools/fuel-cost-calculator/logic";
import { calculateGratuity } from "@/tools/gratuity-calculator/logic";
import { hashAll, HASH_ALGORITHMS, HASH_HEX_LENGTH, type HashAlgorithm } from "@/tools/hash-generator/logic";
import type { BarcodeFormat, BarcodeResult } from "@/tools/barcode-generator/logic";
import { sleepOptions, type SleepMode } from "@/tools/sleep-calculator/logic";
import { invoiceTotals, type InvoiceItem } from "@/tools/invoice/logic";
import { styleText, type Style } from "@/tools/fancy-text/logic";
import { decodeB64, encodeB64, encodeBytesToBase64 } from "@/tools/base64/logic";
import { chunkText } from "@/tools/text-to-speech/logic";
import { wordStats } from "@/tools/word-counter/logic";
import { countMarkdownWords, replaceAll } from "@/tools/markdown-editor/logic";
import { canAddMessage, type FakeMessage, validateMessage } from "@/tools/fake-text/logic";
import {
  decodeDownscaled,
  detectCornerColor,
  getProcessingMaxEdge,
  hexToRgb,
  isLowPowerDevice,
  processImageBackground,
  removeBackgroundAI,
  rgbToHex,
  type RemoveBackgroundAIProgress,
} from "@/tools/remove-background/logic";
import { calculateGst } from "@/tools/gst/logic";
import { moveItem } from "@/tools/pdf-tools/logic";
import { wifiPayload, vCardPayload, qrLogoBox, type WifiSecurity } from "@/tools/qr-code-generator/logic";
import { calculateSwp } from "@/tools/swp/logic";
import { calculateLumpsum } from "@/tools/lumpsum/logic";
import { calculateCagr } from "@/tools/cagr/logic";
import {
  calculateIsWhatPercent,
  calculatePercentChange,
  calculatePercentOf,
} from "@/tools/percentage/logic";
import { computeAspectRatioFit, formatFileSize } from "@/tools/image-resizer/logic";
import {
  EXAM_PRESETS,
  formatBytes,
  calculateSavingsPercent,
  type ExamPreset,
} from "@/tools/image-compressor/logic";
import { AgeWorkspace } from "@/components/AgeWorkspace";
import { Icon } from "@/components/icons";
import { MorphIcon } from "@/components/motion";

const inputClass = "stitch-input mt-1 min-h-11 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 text-base text-on-surface";
const labelClass = "block font-label-md text-label-md text-on-surface-variant";

/** Revoke an object URL only (data: URLs and remote URLs are left alone). */
function revokeIfBlob(url: string | null | undefined) {
  if (url && url.startsWith("blob:")) URL.revokeObjectURL(url);
}

/** Decode an image URL (object/data URL) into an <img> element. */
function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode image"));
    img.src = src;
  });
}
const buttonClass =
  "btn-press btn-sheen btn-glow inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-primary-container px-4 font-label-md text-label-md text-white shadow-button-glow transition-colors hover:bg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-container disabled:cursor-not-allowed disabled:bg-outline-variant disabled:text-on-surface-variant disabled:shadow-none";
const secondaryButtonClass =
  "btn-press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest px-4 font-label-md text-label-md text-on-surface hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-container disabled:cursor-not-allowed disabled:text-outline";
const numberFormat = (locale: string, currency?: string) =>
  new Intl.NumberFormat(locale, currency ? { style: "currency", currency, minimumFractionDigits: 2 } : { maximumFractionDigits: 2 });

function Segmented({ value, options, onChange, ariaLabel }: { value: string; options: string[]; onChange: (value: string) => void; ariaLabel?: string }) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="inline-flex rounded-xl bg-surface-container p-1">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={value === option}
          onClick={() => onChange(option)}
          className={`btn-chip min-h-10 rounded-lg px-3 font-label-md text-label-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-container ${
            value === option ? "bg-primary-container text-white shadow-sm" : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function ErrorBox({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="rounded-xl border border-error/30 bg-error-container px-4 py-3 font-body-sm text-body-sm font-medium text-error">
      {children}
    </div>
  );
}

function AgePanel() {
  return <AgeWorkspace />;
}

function AttendancePanel() {
  const [totalClasses, setTotalClasses] = useState("50");
  const [attendedClasses, setAttendedClasses] = useState("42");
  const [targetPct, setTargetPct] = useState("75");
  const [remainingClasses, setRemainingClasses] = useState("");
  const [copied, setCopied] = useState(false);

  const res = attendance(Number(attendedClasses), Number(totalClasses), Number(targetPct));
  const error = res && "error" in res ? res.error : null;
  const valid = res && !("error" in res) ? res : null;

  const remainingNum =
    remainingClasses.trim() === "" ? null : Number(remainingClasses);
  const projection =
    remainingNum !== null && valid
      ? attendanceProjection(
          Number(attendedClasses),
          Number(totalClasses),
          remainingNum,
          Number(targetPct)
        )
      : null;
  const projectionError =
    projection && "error" in projection ? projection.error : null;
  const proj = projection && !("error" in projection) ? projection : null;

  const copySummary = async () => {
    if (!valid) return;
    const text = `Attendance Report: ${attendedClasses}/${totalClasses} (${valid.currentPercentage}%). Target: ${valid.targetPercentage}%. Status: ${
      valid.status === "safe"
        ? `Safe! You can bunk ${valid.classesCanBunk} more classes.`
        : valid.status === "target_reached"
        ? `On target (75%). Cannot bunk any classes right now.`
        : `Shortage! You must attend ${valid.classesToAttend} consecutive classes to reach 75%.`
    }`;
    try {
      await navigator.clipboard.writeText(text);
      trackEvent("calculator_copy_summary", { tool_id: "attendance-calculator" });
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card lg:col-span-7">
          <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
            <label htmlFor="att-total" className="font-display font-headline-sm text-headline-sm text-on-surface">
              Total Classes Held
            </label>
            <input
              id="att-total"
              type="number"
              min="1"
              value={totalClasses}
              onChange={(e) => setTotalClasses(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
            <label htmlFor="att-attended" className="font-display font-headline-sm text-headline-sm text-on-surface">
              Classes Attended
            </label>
            <input
              id="att-attended"
              type="number"
              min="0"
              value={attendedClasses}
              onChange={(e) => setAttendedClasses(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
            <div className="flex items-center justify-between">
              <label htmlFor="att-target" className="font-display font-headline-sm text-headline-sm text-on-surface">
                Target Attendance (%)
              </label>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Default 75%</span>
            </div>
            <input
              id="att-target"
              type="number"
              min="50"
              max="95"
              value={targetPct}
              onChange={(e) => setTargetPct(e.target.value)}
              className={inputClass}
            />
            <div className="flex gap-2 pt-1">
              {[75, 80, 85].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTargetPct(String(preset))}
                  className={`btn-chip rounded px-2.5 py-1 text-xs font-medium ${
                    Number(targetPct) === preset ? "bg-primary-container text-white" : "bg-surface-container text-on-surface"
                  }`}
                >
                  {preset}%
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
            <div className="flex items-center justify-between">
              <label htmlFor="att-remaining" className="font-display font-headline-sm text-headline-sm text-on-surface">
                Classes Left This Term
              </label>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Optional</span>
            </div>
            <input
              id="att-remaining"
              type="number"
              min="0"
              step="1"
              value={remainingClasses}
              onChange={(e) => setRemainingClasses(e.target.value)}
              placeholder="e.g. 20"
              className={inputClass}
            />
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Add this to plan the rest of the term — how many of the remaining classes you can still miss, and the best percentage you can finish on.
            </p>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          {error ? (
            <div role="alert" className="rounded-xl border border-error/20 bg-error-container/20 p-4 font-body-md text-error">
              {error}
            </div>
          ) : (
            <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card">
              <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">Attendance Status</h2>
              <div className="space-y-3">
                <div className="rounded-xl bg-surface-container-low p-4">
                  <span className="block font-label-md text-label-md text-on-surface-variant">Current Attendance</span>
                  <span className="mt-1 block font-code-data text-3xl font-black text-on-surface">
                    {valid ? `${valid.currentPercentage}%` : "0%"}
                  </span>
                </div>

                {valid && valid.status === "safe" && (
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                    <span className="block font-label-md text-label-md font-semibold text-emerald-700">You Are Safe!</span>
                    <span className="mt-1 block font-body-md text-body-md text-on-surface">
                      You can bunk <strong className="text-xl text-emerald-600">{valid.classesCanBunk}</strong> upcoming classes without falling below {valid.targetPercentage}%.
                    </span>
                  </div>
                )}

                {valid && valid.status === "shortage" && (
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-4">
                    <span className="block font-label-md text-label-md font-semibold text-amber-700">Attendance Shortage!</span>
                    <span className="mt-1 block font-body-md text-body-md text-on-surface">
                      You must attend the next <strong className="text-xl text-amber-600">{valid.classesToAttend}</strong> consecutive classes to reach {valid.targetPercentage}%.
                    </span>
                  </div>
                )}

                {valid && valid.status === "target_reached" && (
                  <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-4">
                    <span className="block font-label-md text-label-md font-semibold text-blue-700">Right On Track</span>
                    <span className="mt-1 block font-body-md text-body-md text-on-surface">
                      You are exactly at {valid.targetPercentage}%. Attending every scheduled lecture is recommended.
                    </span>
                  </div>
                )}

                {proj && (
                  <div className="rounded-xl bg-surface-container-low p-4">
                    <span className="block font-label-md text-label-md text-on-surface-variant">
                      Term-End Plan ({proj.remaining} classes left)
                    </span>
                    {proj.reachable ? (
                      <span className="mt-1 block font-body-md text-body-md text-on-surface">
                        Best finish: <strong className="text-xl">{proj.bestPossiblePercentage}%</strong> if you attend all {proj.remaining} remaining classes. Attend{" "}
                        <strong className="text-xl">{proj.classesMustAttend}</strong> and you can miss{" "}
                        <strong className="text-xl">{proj.classesCanMiss}</strong> of them and still finish at or above {proj.targetPercentage}%.
                      </span>
                    ) : (
                      <span className="mt-1 block font-body-md text-body-md text-on-surface">
                        Even attending all {proj.remaining} remaining classes leaves you at{" "}
                        <strong className="text-xl">{proj.bestPossiblePercentage}%</strong> — below your {proj.targetPercentage}% target. The target is out of reach this term; speak to your department about condonation or duty leave.
                      </span>
                    )}
                  </div>
                )}

                {projectionError && (
                  <div role="alert" className="rounded-xl border border-error/20 bg-error-container/20 p-4 font-body-md text-error">
                    {projectionError}
                  </div>
                )}

                <button
                  type="button"
                  onClick={copySummary}
                  disabled={!valid}
                  className="btn-press flex w-full items-center justify-center gap-2 rounded-lg bg-primary-container px-3 py-2.5 font-label-md text-label-md text-white transition-colors hover:bg-primary disabled:opacity-50"
                >
                  <Icon name={copied ? "check" : "content_copy"} className="h-4 w-4" />
                  {copied ? "Status copied!" : "Copy Status"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PpfPanel() {
  const [annualDeposit, setAnnualDeposit] = useState("150000");
  const [tenureYears, setTenureYears] = useState("15");
  const [copied, setCopied] = useState(false);

  const res = ppf(Number(annualDeposit), Number(tenureYears), 7.1);
  const error = res && "error" in res ? res.error : null;
  const valid = res && !("error" in res) ? res : null;
  const format = numberFormat("en-IN", "INR");

  const copySummary = async () => {
    if (!valid) return;
    const text = `PPF Investment Summary: ${format.format(Number(annualDeposit))}/year for ${tenureYears} years. Total Deposited: ${format.format(valid.investedAmount)}. Total Tax-Free Interest: ${format.format(valid.totalInterest)}. Expected Maturity Balance: ${format.format(valid.maturityAmount)}.`;
    try {
      await navigator.clipboard.writeText(text);
      trackEvent("calculator_copy_summary", { tool_id: "ppf-calculator" });
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card lg:col-span-7">
          <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
            <div className="flex items-center justify-between">
              <label htmlFor="ppf-deposit" className="font-display font-headline-sm text-headline-sm text-on-surface">
                Yearly Deposit (₹)
              </label>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Max ₹1.5L / year</span>
            </div>
            <div className="relative flex items-center">
              <span className="absolute left-3 font-code-data font-semibold text-on-surface-variant">₹</span>
              <input
                id="ppf-deposit"
                type="number"
                min="500"
                max="150000"
                step="500"
                value={annualDeposit}
                onChange={(e) => setAnnualDeposit(e.target.value)}
                className={`${inputClass} mt-0 pl-8 font-code-data`}
              />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[10000, 50000, 100000, 150000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAnnualDeposit(String(preset))}
                  className={`btn-chip rounded px-2.5 py-1 text-xs font-medium ${
                    Number(annualDeposit) === preset ? "bg-primary-container text-white" : "bg-surface-container text-on-surface"
                  }`}
                >
                  ₹{preset.toLocaleString("en-IN")}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
            <div className="flex items-center justify-between">
              <label htmlFor="ppf-tenure" className="font-display font-headline-sm text-headline-sm text-on-surface">
                Time Period (Years)
              </label>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Min 15 years</span>
            </div>
            <input
              id="ppf-tenure"
              type="number"
              min="15"
              max="50"
              step="5"
              value={tenureYears}
              onChange={(e) => setTenureYears(e.target.value)}
              className={inputClass}
            />
            <div className="flex gap-2 pt-1">
              {[15, 20, 25, 30].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTenureYears(String(preset))}
                  className={`btn-chip rounded px-2.5 py-1 text-xs font-medium ${
                    Number(tenureYears) === preset ? "bg-primary-container text-white" : "bg-surface-container text-on-surface"
                  }`}
                >
                  {preset} Years
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-surface-container-low/50 p-4">
            <span className="font-display font-headline-sm text-sm font-semibold text-on-surface">Government Interest Rate</span>
            <span className="mt-1 block font-code-data text-xl font-bold text-primary">7.1% p.a. (Compounded Annually)</span>
            <span className="font-body-sm text-xs text-on-surface-variant">100% Tax-Free under Section 80C (EEE Category)</span>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          {error ? (
            <div role="alert" className="rounded-xl border border-error/20 bg-error-container/20 p-4 font-body-md text-error">
              {error}
            </div>
          ) : (
            <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card">
              <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">Maturity Summary</h2>
              <div className="space-y-3">
                <div className="rounded-xl bg-surface-container-low p-4">
                  <span className="block font-label-md text-label-md text-on-surface-variant">Total Invested</span>
                  <span className="mt-1 block font-code-data text-2xl font-bold text-on-surface">
                    {valid ? format.format(valid.investedAmount) : "₹ 0"}
                  </span>
                </div>
                <div className="rounded-xl bg-surface-container-low p-4">
                  <span className="block font-label-md text-label-md text-on-surface-variant">Total Interest Earned</span>
                  <span className="mt-1 block font-code-data text-2xl font-bold text-primary">
                    {valid ? format.format(valid.totalInterest) : "₹ 0"}
                  </span>
                </div>
                <div className="rounded-xl bg-primary-container/10 border border-primary-container/20 p-4">
                  <span className="block font-label-md text-label-md text-primary">Total Maturity Value</span>
                  <span className="mt-1 block font-code-data text-3xl font-black text-on-surface">
                    {valid ? format.format(valid.maturityAmount) : "₹ 0"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={copySummary}
                  disabled={!valid}
                  className="btn-press flex w-full items-center justify-center gap-2 rounded-lg bg-primary-container px-3 py-2.5 font-label-md text-label-md text-white transition-colors hover:bg-primary disabled:opacity-50"
                >
                  <Icon name={copied ? "check" : "content_copy"} className="h-4 w-4" />
                  {copied ? "Summary copied!" : "Copy Summary"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SgpaPanel() {
  const [sems, setSems] = useState<Array<{ sgpa: string; credits: string }>>([
    { sgpa: "8.2", credits: "20" },
    { sgpa: "8.5", credits: "20" },
    { sgpa: "8.0", credits: "22" },
    { sgpa: "8.8", credits: "22" },
  ]);
  const [copied, setCopied] = useState(false);

  const parsed = sems.map((s) => ({
    sgpa: Number(s.sgpa) || 0,
    credits: s.credits !== "" ? Number(s.credits) : undefined,
  }));

  const res = sgpaToCgpa(parsed);
  const error = res && "error" in res ? res.error : null;
  const valid = res && !("error" in res) ? res : null;

  const updateSem = (idx: number, field: "sgpa" | "credits", val: string) => {
    setSems((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: val };
      return next;
    });
  };

  const addSem = () => {
    if (sems.length < 8) {
      setSems((prev) => [...prev, { sgpa: "8.0", credits: "20" }]);
    }
  };

  const removeSem = (idx: number) => {
    if (sems.length > 1) {
      setSems((prev) => prev.filter((_, i) => i !== idx));
    }
  };

  const copySummary = async () => {
    if (!valid) return;
    const text = `SGPA to CGPA Result: Cumulative CGPA: ${valid.cgpa} across ${sems.length} semesters. Equivalent Percentage (CBSE/AICTE ×9.5): ${valid.percentageCbse}%. Equivalent Percentage (×10): ${valid.percentageStandard}%.`;
    try {
      await navigator.clipboard.writeText(text);
      trackEvent("calculator_copy_summary", { tool_id: "sgpa-to-cgpa" });
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card lg:col-span-7">
          <div className="flex items-center justify-between pb-2">
            <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">Enter Semester SGPAs</h2>
            {sems.length < 8 && (
              <button
                type="button"
                onClick={addSem}
                className="btn-chip flex items-center gap-1 rounded bg-primary-container px-2.5 py-1 text-xs text-white"
              >
                + Add Semester
              </button>
            )}
          </div>

          <div className="space-y-3">
            {sems.map((sem, idx) => (
              <div key={idx} className="flex items-center gap-3 rounded-lg bg-surface-container-low/50 p-3">
                <span className="w-16 font-label-md text-sm font-semibold text-on-surface">Sem {idx + 1}</span>
                <div className="flex-1">
                  <label htmlFor={`sgpa-${idx}`} className="sr-only">SGPA</label>
                  <input
                    id={`sgpa-${idx}`}
                    type="number"
                    min="0"
                    max="10"
                    step="0.01"
                    placeholder="SGPA (0-10)"
                    value={sem.sgpa}
                    onChange={(e) => updateSem(idx, "sgpa", e.target.value)}
                    className={`${inputClass} mt-0`}
                  />
                </div>
                <div className="w-28">
                  <label htmlFor={`credits-${idx}`} className="sr-only">Credits</label>
                  <input
                    id={`credits-${idx}`}
                    type="number"
                    min="0"
                    max="40"
                    placeholder="Credits"
                    value={sem.credits}
                    onChange={(e) => updateSem(idx, "credits", e.target.value)}
                    className={`${inputClass} mt-0`}
                  />
                </div>
                {sems.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSem(idx)}
                    className="grid h-8 w-8 place-items-center rounded text-error hover:bg-error/10"
                    aria-label={`Remove semester ${idx + 1}`}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          {error ? (
            <div role="alert" className="rounded-xl border border-error/20 bg-error-container/20 p-4 font-body-md text-error">
              {error}
            </div>
          ) : (
            <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card">
              <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">Cumulative Results</h2>
              <div className="space-y-3">
                <div className="rounded-xl bg-primary-container/10 border border-primary-container/20 p-4">
                  <span className="block font-label-md text-label-md text-primary">Cumulative CGPA</span>
                  <span className="mt-1 block font-code-data text-4xl font-black text-on-surface">
                    {valid ? valid.cgpa : "0.00"}
                  </span>
                </div>
                <div className="rounded-xl bg-surface-container-low p-4">
                  <span className="block font-label-md text-label-md text-on-surface-variant">Equivalent Marks (CBSE / AICTE ×9.5)</span>
                  <span className="mt-1 block font-code-data text-2xl font-bold text-on-surface">
                    {valid ? `${valid.percentageCbse}%` : "0%"}
                  </span>
                </div>
                <div className="rounded-xl bg-surface-container-low p-4">
                  <span className="block font-label-md text-label-md text-on-surface-variant">Equivalent Marks (Standard ×10)</span>
                  <span className="mt-1 block font-code-data text-2xl font-bold text-on-surface">
                    {valid ? `${valid.percentageStandard}%` : "0%"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={copySummary}
                  disabled={!valid}
                  className="btn-press flex w-full items-center justify-center gap-2 rounded-lg bg-primary-container px-3 py-2.5 font-label-md text-label-md text-white transition-colors hover:bg-primary disabled:opacity-50"
                >
                  <Icon name={copied ? "check" : "content_copy"} className="h-4 w-4" />
                  {copied ? "Results copied!" : "Copy Results"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SgpaCalculatorPanel() {
  const [subjects, setSubjects] = useState<Array<{ credits: string; grade: string }>>([
    { credits: "4", grade: "A" },
    { credits: "4", grade: "A+" },
    { credits: "3", grade: "O" },
    { credits: "3", grade: "B+" },
    { credits: "2", grade: "A" },
  ]);
  const [copied, setCopied] = useState(false);

  const parsed = subjects.map((s) => ({ credits: Number(s.credits) || 0, grade: s.grade }));
  const res = calculateSgpa(parsed);
  const error = res && "error" in res ? res.error : null;
  const valid = res && !("error" in res) ? res : null;

  const updateSubject = (idx: number, field: "credits" | "grade", val: string) => {
    setSubjects((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: val };
      return next;
    });
  };

  const addSubject = () => {
    if (subjects.length < 10) {
      setSubjects((prev) => [...prev, { credits: "3", grade: "A" }]);
    }
  };

  const removeSubject = (idx: number) => {
    if (subjects.length > 1) {
      setSubjects((prev) => prev.filter((_, i) => i !== idx));
    }
  };

  const copySummary = async () => {
    if (!valid) return;
    const text = `SGPA Result: ${valid.sgpa} across ${subjects.length} subjects (${valid.totalCredits} credits, ${valid.totalPoints} grade points). Equivalent Percentage (×10): ${valid.percentageStandard}%. Equivalent Percentage (CBSE/AICTE ×9.5): ${valid.percentageCbse}%.`;
    try {
      await navigator.clipboard.writeText(text);
      trackEvent("calculator_copy_summary", { tool_id: "sgpa-calculator" });
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card lg:col-span-7">
          <div className="flex items-center justify-between pb-2">
            <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">Enter Subjects, Credits &amp; Grades</h2>
            {subjects.length < 10 && (
              <button
                type="button"
                onClick={addSubject}
                className="btn-chip flex items-center gap-1 rounded bg-primary-container px-2.5 py-1 text-xs text-white"
              >
                + Add Subject
              </button>
            )}
          </div>

          <div className="space-y-3">
            {subjects.map((subject, idx) => (
              <div key={idx} className="flex items-center gap-3 rounded-lg bg-surface-container-low/50 p-3">
                <span className="w-20 shrink-0 font-label-md text-sm font-semibold text-on-surface">Subject {idx + 1}</span>
                <div className="w-24 shrink-0">
                  <label htmlFor={`sgpa-cr-${idx}`} className="sr-only">Credits</label>
                  <input
                    id={`sgpa-cr-${idx}`}
                    type="number"
                    min="1"
                    max="10"
                    placeholder="Credits"
                    value={subject.credits}
                    onChange={(e) => updateSubject(idx, "credits", e.target.value)}
                    className={`${inputClass} mt-0`}
                  />
                </div>
                <div className="flex-1">
                  <label htmlFor={`sgpa-grade-${idx}`} className="sr-only">Grade</label>
                  <select
                    id={`sgpa-grade-${idx}`}
                    value={subject.grade}
                    onChange={(e) => updateSubject(idx, "grade", e.target.value)}
                    className={inputClass}
                  >
                    {GRADE_ORDER.map((g) => (
                      <option key={g} value={g}>
                        {g} — {GRADE_POINTS[g]} points
                      </option>
                    ))}
                  </select>
                </div>
                {subjects.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSubject(idx)}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded text-error hover:bg-error/10"
                    aria-label={`Remove subject ${idx + 1}`}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-surface-container-low/50 p-4">
            <span className="font-display font-headline-sm text-sm font-semibold text-on-surface">10-Point Grade Scale</span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {GRADE_ORDER.map((g) => (
                <span key={g} className="rounded bg-surface-container px-2 py-1 font-code-data text-xs text-on-surface">
                  {g} = {GRADE_POINTS[g]}
                </span>
              ))}
            </div>
            <span className="mt-2 block font-body-sm text-xs text-on-surface-variant">O Outstanding, A+ Excellent, A Very Good, B+ Good, B Above Average, C Average, P Pass, F Fail.</span>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          {error ? (
            <div role="alert" className="rounded-xl border border-error/20 bg-error-container/20 p-4 font-body-md text-error">
              {error}
            </div>
          ) : (
            <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card">
              <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">Your SGPA</h2>
              <div className="space-y-3">
                <div className="rounded-xl bg-primary-container/10 border border-primary-container/20 p-4">
                  <span className="block font-label-md text-label-md text-primary">Semester Grade Point Average</span>
                  <span className="mt-1 block font-code-data text-4xl font-black text-on-surface">
                    {valid ? valid.sgpa.toFixed(2) : "0.00"}
                  </span>
                  <span className="mt-1 block font-body-sm text-body-sm text-on-surface-variant">
                    {valid ? `${valid.totalPoints} grade points across ${valid.totalCredits} credits` : ""}
                  </span>
                </div>
                <div className="rounded-xl bg-surface-container-low p-4">
                  <span className="block font-label-md text-label-md text-on-surface-variant">Equivalent Percentage (Standard ×10)</span>
                  <span className="mt-1 block font-code-data text-2xl font-bold text-on-surface">
                    {valid ? `${valid.percentageStandard}%` : "0%"}
                  </span>
                </div>
                <div className="rounded-xl bg-surface-container-low p-4">
                  <span className="block font-label-md text-label-md text-on-surface-variant">Equivalent Percentage (CBSE / AICTE ×9.5)</span>
                  <span className="mt-1 block font-code-data text-2xl font-bold text-on-surface">
                    {valid ? `${valid.percentageCbse}%` : "0%"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={copySummary}
                  disabled={!valid}
                  className="btn-press flex w-full items-center justify-center gap-2 rounded-lg bg-primary-container px-3 py-2.5 font-label-md text-label-md text-white transition-colors hover:bg-primary disabled:opacity-50"
                >
                  <Icon name={copied ? "check" : "content_copy"} className="h-4 w-4" />
                  {copied ? "Results copied!" : "Copy Results"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FuelCostPanel() {
  const [distance, setDistance] = useState("280");
  const [mileage, setMileage] = useState("15");
  const [price, setPrice] = useState("100");
  const [unit, setUnit] = useState<MileageUnit>("kmpl");
  const [roundTrip, setRoundTrip] = useState(false);
  const [passengers, setPassengers] = useState("1");
  const [copied, setCopied] = useState(false);

  const isMpg = unit === "mpg";
  const res = calculateFuelCost({
    distance: Number(distance),
    mileage: Number(mileage),
    price: Number(price),
    unit,
    roundTrip,
    passengers: Number(passengers),
  });
  const error = res && "error" in res ? res.error : null;
  const valid = res && !("error" in res) ? res : null;

  const copySummary = async () => {
    if (!valid) return;
    const text = `Fuel Cost: ${distance} ${valid.distanceUnit}${roundTrip ? " round trip" : " one way"} at ${mileage} ${unit === "kmpl" ? "km/L" : unit === "l100km" ? "L/100km" : "mpg"}. Fuel needed: ${valid.fuelNeeded} ${valid.fuelUnit}. Total cost: ₹${valid.totalCost.toLocaleString("en-IN")}. Per person: ₹${valid.costPerPerson.toLocaleString("en-IN")}.`;
    try {
      await navigator.clipboard.writeText(text);
      trackEvent("calculator_copy_summary", { tool_id: "fuel-cost-calculator" });
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card lg:col-span-7">
          <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
            <div className="flex items-center justify-between">
              <label htmlFor="fuel-distance" className="font-display font-headline-sm text-headline-sm text-on-surface">
                Trip Distance ({isMpg ? "miles" : "km"})
              </label>
              <span className="font-body-sm text-body-sm text-on-surface-variant">One-way distance</span>
            </div>
            <input
              id="fuel-distance"
              type="number"
              min="1"
              value={distance}
              onChange={(e) => setDistance(e.target.value)}
              className={`${inputClass} mt-0 font-code-data`}
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[50, 100, 280, 500].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setDistance(String(preset))}
                  className={`btn-chip rounded px-2.5 py-1 text-xs font-medium ${
                    Number(distance) === preset ? "bg-primary-container text-white" : "bg-surface-container text-on-surface"
                  }`}
                >
                  {preset} {isMpg ? "mi" : "km"}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
            <span className="font-display font-headline-sm text-headline-sm text-on-surface">Mileage Unit</span>
            <div className="pt-1">
              <Segmented
                value={unit}
                options={["kmpl", "l100km", "mpg"]}
                onChange={(v) => setUnit(v as MileageUnit)}
                ariaLabel="Mileage unit"
              />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <label htmlFor="fuel-mileage" className="sr-only">Mileage</label>
              <input
                id="fuel-mileage"
                type="number"
                min="1"
                step="0.1"
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
                className={`${inputClass} mt-0 font-code-data`}
              />
              <span className="shrink-0 font-code-data font-semibold text-on-surface-variant">
                {unit === "kmpl" ? "km/L" : unit === "l100km" ? "L/100km" : "mpg"}
              </span>
            </div>
          </div>

          <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
            <div className="flex items-center justify-between">
              <label htmlFor="fuel-price" className="font-display font-headline-sm text-headline-sm text-on-surface">
                Fuel Price (₹ per {isMpg ? "gallon" : "litre"})
              </label>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Petrol or diesel</span>
            </div>
            <div className="relative flex items-center">
              <span className="absolute left-3 font-code-data font-semibold text-on-surface-variant">₹</span>
              <input
                id="fuel-price"
                type="number"
                min="1"
                step="0.1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={`${inputClass} mt-0 pl-8 font-code-data`}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 rounded-xl bg-surface-container-low/50 p-4">
            <label className="flex cursor-pointer items-center gap-2 font-body-md text-body-md text-on-surface">
              <input
                type="checkbox"
                checked={roundTrip}
                onChange={(e) => setRoundTrip(e.target.checked)}
                className="h-5 w-5 accent-primary-container"
              />
              Round trip (there and back)
            </label>
            <div className="flex items-center gap-2">
              <label htmlFor="fuel-passengers" className="font-body-md text-body-md text-on-surface">
                Passengers
              </label>
              <input
                id="fuel-passengers"
                type="number"
                min="1"
                max="20"
                value={passengers}
                onChange={(e) => setPassengers(e.target.value)}
                className="w-20 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-center font-code-data"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          {error ? (
            <div role="alert" className="rounded-xl border border-error/20 bg-error-container/20 p-4 font-body-md text-error">
              {error}
            </div>
          ) : (
            <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card">
              <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">Trip Fuel Cost</h2>
              <div className="space-y-3">
                <div className="rounded-xl bg-primary-container/10 border border-primary-container/20 p-4">
                  <span className="block font-label-md text-label-md text-primary">Total Fuel Cost</span>
                  <span className="mt-1 block font-code-data text-4xl font-black text-on-surface">
                    {valid ? `₹${valid.totalCost.toLocaleString("en-IN")}` : "₹ 0"}
                  </span>
                  <span className="mt-1 block font-body-sm text-body-sm text-on-surface-variant">
                    {valid ? `${valid.fuelNeeded} ${valid.fuelUnit} of fuel · ₹${valid.costPerDistance} per ${valid.distanceUnit}` : ""}
                  </span>
                </div>
                <div className="rounded-xl bg-surface-container-low p-4">
                  <span className="block font-label-md text-label-md text-on-surface-variant">Fuel Needed</span>
                  <span className="mt-1 block font-code-data text-2xl font-bold text-on-surface">
                    {valid ? `${valid.fuelNeeded} ${valid.fuelUnit}` : "0"}
                  </span>
                  {valid && valid.litresPer100Km !== null && (
                    <span className="mt-1 block font-body-sm text-body-sm text-on-surface-variant">
                      {valid.litresPer100Km} L per 100 km
                    </span>
                  )}
                </div>
                <div className="rounded-xl bg-surface-container-low p-4">
                  <span className="block font-label-md text-label-md text-on-surface-variant">Cost Per Person</span>
                  <span className="mt-1 block font-code-data text-2xl font-bold text-on-surface">
                    {valid ? `₹${valid.costPerPerson.toLocaleString("en-IN")}` : "₹ 0"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={copySummary}
                  disabled={!valid}
                  className="btn-press flex w-full items-center justify-center gap-2 rounded-lg bg-primary-container px-3 py-2.5 font-label-md text-label-md text-white transition-colors hover:bg-primary disabled:opacity-50"
                >
                  <Icon name={copied ? "check" : "content_copy"} className="h-4 w-4" />
                  {copied ? "Summary copied!" : "Copy Summary"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function GratuityPanel() {
  const [basicDA, setBasicDA] = useState("60000");
  const [years, setYears] = useState("12");
  const [months, setMonths] = useState("8");
  const [copied, setCopied] = useState(false);

  const res = calculateGratuity({
    basicDA: Number(basicDA),
    years: Number(years),
    months: Number(months),
  });
  const error = res && "error" in res ? res.error : null;
  const valid = res && !("error" in res) ? res : null;

  const copySummary = async () => {
    if (!valid) return;
    const text = `Gratuity Estimate: Last-drawn Basic + DA ₹${Number(basicDA).toLocaleString("en-IN")}/month, ${valid.completedYears} completed years of service. Gratuity payable: ₹${valid.gratuity.toLocaleString("en-IN")}${valid.capped ? " (capped at ₹20 lakh)" : ""}. Tax-free up to ₹20 lakh.`;
    try {
      await navigator.clipboard.writeText(text);
      trackEvent("calculator_copy_summary", { tool_id: "gratuity-calculator" });
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card lg:col-span-7">
          <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
            <div className="flex items-center justify-between">
              <label htmlFor="grat-basic" className="font-display font-headline-sm text-headline-sm text-on-surface">
                Last-Drawn Basic + DA (₹ / month)
              </label>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Basic + Dearness Allowance</span>
            </div>
            <div className="relative flex items-center">
              <span className="absolute left-3 font-code-data font-semibold text-on-surface-variant">₹</span>
              <input
                id="grat-basic"
                type="number"
                min="1"
                value={basicDA}
                onChange={(e) => setBasicDA(e.target.value)}
                className={`${inputClass} mt-0 pl-8 font-code-data`}
              />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[25000, 50000, 75000, 100000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setBasicDA(String(preset))}
                  className={`btn-chip rounded px-2.5 py-1 text-xs font-medium ${
                    Number(basicDA) === preset ? "bg-primary-container text-white" : "bg-surface-container text-on-surface"
                  }`}
                >
                  ₹{preset.toLocaleString("en-IN")}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
              <label htmlFor="grat-years" className="font-display font-headline-sm text-headline-sm text-on-surface">
                Years of Service
              </label>
              <input
                id="grat-years"
                type="number"
                min="0"
                max="50"
                value={years}
                onChange={(e) => setYears(e.target.value)}
                className={`${inputClass} mt-0 font-code-data`}
              />
            </div>
            <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
              <label htmlFor="grat-months" className="font-display font-headline-sm text-headline-sm text-on-surface">
                Extra Months (0–11)
              </label>
              <input
                id="grat-months"
                type="number"
                min="0"
                max="11"
                value={months}
                onChange={(e) => setMonths(e.target.value)}
                className={`${inputClass} mt-0 font-code-data`}
              />
            </div>
          </div>

          <div className="rounded-xl bg-surface-container-low/50 p-4">
            <span className="font-display font-headline-sm text-sm font-semibold text-on-surface">The 15/26 Formula</span>
            <p className="mt-1 font-mono text-center text-lg font-bold tracking-wide text-on-surface">
              Gratuity = (15 ÷ 26) × Monthly Basic + DA × Completed Years
            </p>
            <span className="mt-2 block font-body-sm text-xs text-on-surface-variant">
              15 days&apos; wages for every completed year of service (a month counts as 26 working days). 6 months or more in the final year counts as a full year. Payout capped at ₹20 lakh.
            </span>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          {error ? (
            <div role="alert" className="rounded-xl border border-error/20 bg-error-container/20 p-4 font-body-md text-error">
              {error}
            </div>
          ) : valid && !valid.eligible ? (
            <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card">
              <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">Not Yet Eligible</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Gratuity needs 5 years of continuous service. With {valid.completedYears} completed{" "}
                {valid.completedYears === 1 ? "year" : "years"}, you need {valid.monthsToEligibility} more{" "}
                {valid.monthsToEligibility === 1 ? "month" : "months"} of service to qualify (except in case of
                death or disablement, where the 5-year rule does not apply).
              </p>
            </div>
          ) : (
            <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card">
              <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">Gratuity Payable</h2>
              <div className="space-y-3">
                <div className="rounded-xl bg-primary-container/10 border border-primary-container/20 p-4">
                  <span className="block font-label-md text-label-md text-primary">Gratuity Amount</span>
                  <span className="mt-1 block font-code-data text-4xl font-black text-on-surface">
                    {valid ? `₹${valid.gratuity.toLocaleString("en-IN")}` : "₹ 0"}
                  </span>
                  <span className="mt-1 block font-body-sm text-body-sm text-on-surface-variant">
                    {valid ? `${valid.completedYears} completed years of service` : ""}
                  </span>
                </div>
                {valid && valid.capped && (
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-4">
                    <span className="block font-label-md text-label-md font-semibold text-amber-700">Capped at ₹20 Lakh</span>
                    <span className="mt-1 block font-body-md text-body-md text-on-surface">
                      Uncapped amount was ₹{valid.uncapped.toLocaleString("en-IN")}. The Code on Social Security, 2020 caps the payout at ₹20,00,000.
                    </span>
                  </div>
                )}
                <div className="rounded-xl bg-surface-container-low p-4">
                  <span className="block font-label-md text-label-md text-on-surface-variant">Tax-Free Amount</span>
                  <span className="mt-1 block font-code-data text-2xl font-bold text-on-surface">
                    {valid ? `₹${valid.taxFree.toLocaleString("en-IN")}` : "₹ 0"}
                  </span>
                  <span className="mt-1 block font-body-sm text-body-sm text-on-surface-variant">
                    Exempt up to ₹20 lakh for private-sector employees.
                  </span>
                </div>

                <button
                  type="button"
                  onClick={copySummary}
                  disabled={!valid}
                  className="btn-press flex w-full items-center justify-center gap-2 rounded-lg bg-primary-container px-3 py-2.5 font-label-md text-label-md text-white transition-colors hover:bg-primary disabled:opacity-50"
                >
                  <Icon name={copied ? "check" : "content_copy"} className="h-4 w-4" />
                  {copied ? "Summary copied!" : "Copy Summary"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function HashGeneratorPanel() {
  const [mode, setMode] = useState<"text" | "file">("text");
  const [text, setText] = useState("hello");
  const [fileName, setFileName] = useState("");
  const [hashes, setHashes] = useState<Record<HashAlgorithm, string> | null>(null);
  const [computing, setComputing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setComputing(true);
      setError(null);
      try {
        const data = new TextEncoder().encode(text);
        const result = await hashAll(data);
        if (!cancelled) setHashes(result);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not compute hashes.");
      } finally {
        if (!cancelled) setComputing(false);
      }
    }, 150);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [text]);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setMode("file");
    setFileName(file.name);
    setComputing(true);
    setError(null);
    try {
      const buffer = await file.arrayBuffer();
      const result = await hashAll(new Uint8Array(buffer));
      setHashes(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not compute hashes for this file.");
    } finally {
      setComputing(false);
    }
  };

  const copyHash = async (algorithm: HashAlgorithm) => {
    if (!hashes) return;
    try {
      await navigator.clipboard.writeText(hashes[algorithm]);
      trackEvent("hash_copy", { tool_id: "hash-generator", algorithm });
      setCopied(algorithm);
      window.setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied(null);
    }
  };

  return (
    <div>
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card lg:col-span-7">
          <div className="flex items-center gap-2">
            <Segmented value={mode} options={["text", "file"]} onChange={(v) => setMode(v as "text" | "file")} ariaLabel="Hash input mode" />
          </div>

          {mode === "text" ? (
            <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
              <label htmlFor="hash-text" className="font-display font-headline-sm text-headline-sm text-on-surface">
                Text to Hash
              </label>
              <textarea
                id="hash-text"
                rows={4}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type or paste text here — hashes update as you type."
                className="mt-1 min-h-24 w-full resize-y rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-base text-on-surface"
              />
              <span className="block font-body-sm text-xs text-on-surface-variant">
                UTF-8 encoded. Nothing is uploaded — all hashing happens in your browser.
              </span>
            </div>
          ) : (
            <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
              <span className="font-display font-headline-sm text-headline-sm text-on-surface">File to Hash</span>
              <label
                htmlFor="hash-file"
                className="mt-1 flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-outline-variant bg-surface-container-lowest px-3 py-4 text-center"
              >
                <span className="font-body-md text-body-md font-medium text-on-surface">
                  {fileName || "Click to choose a file"}
                </span>
                <span className="font-body-sm text-xs text-on-surface-variant">
                  The file is read only to compute its hashes — it never leaves your device.
                </span>
                <input
                  id="hash-file"
                  type="file"
                  className="sr-only"
                  onChange={(e) => void handleFile(e.target.files?.[0])}
                />
              </label>
              {fileName && (
                <button
                  type="button"
                  onClick={() => {
                    setMode("text");
                    setFileName("");
                  }}
                  className="btn-chip rounded px-2.5 py-1 text-xs font-medium bg-surface-container text-on-surface"
                >
                  Back to text mode
                </button>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4 lg:col-span-5">
          {error ? (
            <div role="alert" className="rounded-xl border border-error/20 bg-error-container/20 p-4 font-body-md text-error">
              {error}
            </div>
          ) : (
            <div className="space-y-3 rounded-xl bg-surface-container-lowest p-6 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">Hashes</h2>
                {computing && <span className="font-body-sm text-xs text-on-surface-variant">Computing…</span>}
              </div>
              {HASH_ALGORITHMS.map((algorithm) => (
                <div key={algorithm} className="rounded-xl bg-surface-container-low p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-label-md text-label-md font-semibold text-on-surface">
                      {algorithm} <span className="font-normal text-on-surface-variant">({HASH_HEX_LENGTH[algorithm]} hex chars)</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => void copyHash(algorithm)}
                      disabled={!hashes}
                      className="btn-chip flex items-center gap-1 rounded bg-primary-container px-2.5 py-1 text-xs text-white disabled:opacity-50"
                    >
                      <Icon name={copied === algorithm ? "check" : "content_copy"} className="h-3.5 w-3.5" />
                      {copied === algorithm ? "Copied!" : "Copy"}
                    </button>
                  </div>
                  <span className="mt-2 block break-all font-mono text-sm leading-relaxed text-on-surface">
                    {hashes ? hashes[algorithm] : "—"}
                  </span>
                </div>
              ))}
              <p className="font-body-sm text-xs text-on-surface-variant">
                MD5 and SHA-1 are shown for checksums and legacy compatibility — use SHA-256 or SHA-512 when security matters.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SleepPanel() {
  const [mode, setMode] = useState<SleepMode>("wake");
  const [time, setTime] = useState("07:00");
  const [copied, setCopied] = useState(false);

  const res = sleepOptions(mode, time);
  const error = res && "error" in res ? res.error : null;
  const valid = res && !("error" in res) ? res : null;

  const changeMode = (next: SleepMode) => {
    setMode(next);
    setTime(next === "wake" ? "07:00" : "23:00");
  };

  const copySummary = async () => {
    if (!valid) return;
    const best = valid.find((o) => o.recommended);
    const text = best
      ? `Sleep Plan: ${mode === "wake" ? `wake up at ${time}` : `go to bed at ${time}`}. Best option: ${best.timeLabel} (${best.cycles} cycles, ${best.sleepLabel} of sleep).`
      : "Sleep Plan";
    try {
      await navigator.clipboard.writeText(text);
      trackEvent("calculator_copy_summary", { tool_id: "sleep-calculator" });
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card lg:col-span-7">
          <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
            <span className="font-display font-headline-sm text-headline-sm text-on-surface">I want to…</span>
            <div className="pt-1">
              <Segmented
                value={mode === "wake" ? "Wake up at" : "Go to bed at"}
                options={["Wake up at", "Go to bed at"]}
                onChange={(v) => changeMode(v === "Wake up at" ? "wake" : "bed")}
                ariaLabel="Sleep calculation mode"
              />
            </div>
            <span className="block font-body-sm text-xs text-on-surface-variant">
              {mode === "wake" ? "Find the best bedtime for your alarm." : "Find the best alarm time for your bedtime."}
            </span>
          </div>

          <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
            <label htmlFor="sleep-time" className="font-display font-headline-sm text-headline-sm text-on-surface">
              {mode === "wake" ? "Wake-Up Time" : "Bedtime"}
            </label>
            <input
              id="sleep-time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className={`${inputClass} mt-0 font-code-data`}
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(mode === "wake" ? ["05:00", "06:00", "07:00", "08:00"] : ["21:00", "22:00", "23:00", "00:00"]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTime(preset)}
                  className={`btn-chip rounded px-2.5 py-1 text-xs font-medium ${
                    time === preset ? "bg-primary-container text-white" : "bg-surface-container text-on-surface"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-surface-container-low/50 p-4">
            <span className="font-display font-headline-sm text-sm font-semibold text-on-surface">How It Works</span>
            <span className="mt-1 block font-body-sm text-body-sm text-on-surface-variant">
              Sleep runs in ~90-minute cycles. Waking between cycles feels far better than waking mid-cycle, so each
              option below is a whole number of cycles plus 15 minutes to fall asleep. Adults need 7–9 hours — 5 to 6
              cycles — a night.
            </span>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          {error ? (
            <div role="alert" className="rounded-xl border border-error/20 bg-error-container/20 p-4 font-body-md text-error">
              {error}
            </div>
          ) : (
            <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card">
              <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">
                {mode === "wake" ? "Best Bedtimes" : "Best Wake-Up Times"}
              </h2>
              <div className="space-y-3">
                {valid?.map((option) => (
                  <div
                    key={option.cycles}
                    className={`rounded-xl p-4 ${
                      option.recommended
                        ? "bg-primary-container/10 border border-primary-container/20"
                        : "bg-surface-container-low"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-code-data text-2xl font-black text-on-surface">{option.timeLabel}</span>
                      {option.recommended && (
                        <span className="rounded-full bg-primary-container px-2.5 py-0.5 font-label-sm text-xs font-semibold text-white">
                          Recommended
                        </span>
                      )}
                    </div>
                    <span className="mt-1 block font-body-md text-body-md text-on-surface-variant">
                      {option.cycles} cycles · {option.sleepLabel} of sleep
                      {mode === "wake"
                        ? option.dayOffset === -1
                          ? " · the night before"
                          : " · after midnight"
                        : " · next morning"}
                    </span>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={copySummary}
                  disabled={!valid}
                  className="btn-press flex w-full items-center justify-center gap-2 rounded-lg bg-primary-container px-3 py-2.5 font-label-md text-label-md text-white transition-colors hover:bg-primary disabled:opacity-50"
                >
                  <Icon name={copied ? "check" : "content_copy"} className="h-4 w-4" />
                  {copied ? "Plan copied!" : "Copy Sleep Plan"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SipPanel() {
  const [monthlyAmount, setMonthlyAmount] = useState("5000");
  const [returnRate, setReturnRate] = useState("12");
  const [durationYears, setDurationYears] = useState("10");
  const [copied, setCopied] = useState(false);

  const hasValues = monthlyAmount !== "" && returnRate !== "" && durationYears !== "";
  const result = hasValues ? sip(Number(monthlyAmount), Number(returnRate), Number(durationYears)) : null;
  const error = result && "error" in result ? result.error : null;
  const valid = result && !("error" in result) ? result : null;
  const format = numberFormat("en-IN", "INR");
  const presets = [1000, 2500, 5000, 10000, 25000];
  const monthlyAmountNum = Number(monthlyAmount) || 0;

  const totalValue = valid ? valid.totalValue : 0;
  const invested = valid ? valid.investedAmount : 0;
  const investedPct = totalValue > 0 ? Math.round((invested / totalValue) * 100) : 0;
  const returnsPct = 100 - investedPct;

  const copySummary = async () => {
    if (!valid) return;
    const text = `SIP Investment Plan: ${format.format(Number(monthlyAmount))}/month for ${durationYears} years at ${returnRate}% expected return. Invested Amount: ${format.format(valid.investedAmount)}. Estimated Wealth Gain: ${format.format(valid.estimatedReturns)}. Expected Maturity Value: ${format.format(valid.totalValue)}. (Estimate only, subject to market fluctuations).`;
    try {
      await navigator.clipboard.writeText(text);
      trackEvent("calculator_copy_summary", { tool_id: "sip-calculator" });
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Params (7 cols) */}
        <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card lg:col-span-7">
          {/* Monthly Investment */}
          <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
            <div className="flex items-center justify-between">
              <label htmlFor="sip-amount" className="font-display font-headline-sm text-headline-sm text-on-surface">
                Monthly Investment
              </label>
              <span className="font-body-sm text-body-sm text-on-surface-variant">SIP deposit amount</span>
            </div>
            <div className="relative flex items-center">
              <span className="absolute left-3 font-code-data font-semibold text-on-surface-variant">₹</span>
              <input
                id="sip-amount"
                type="number"
                min="100"
                step="500"
                value={monthlyAmount}
                onChange={(e) => setMonthlyAmount(e.target.value)}
                className={`${inputClass} mt-0 pl-8 font-code-data`}
              />
            </div>
            <input
              type="range"
              min={500}
              max={100000}
              step={500}
              value={Math.min(monthlyAmountNum, 100000)}
              onChange={(e) => setMonthlyAmount(e.target.value)}
              className="h-2 w-full cursor-pointer accent-primary-container"
              aria-label="Monthly investment slider"
            />
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="mr-1 font-label-sm text-label-sm text-on-surface-variant">Presets:</span>
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setMonthlyAmount(String(preset))}
                  className={`btn-chip rounded px-2.5 py-1 font-code-data text-xs ${
                    monthlyAmountNum === preset ? "bg-primary-container text-white" : "bg-surface-container text-on-surface hover:bg-primary-container hover:text-white"
                  }`}
                >
                  ₹{preset.toLocaleString("en-IN")}
                </button>
              ))}
            </div>
          </div>

          {/* Expected Return Rate */}
          <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
            <div className="flex items-center justify-between">
              <label htmlFor="sip-rate" className="font-display font-headline-sm text-headline-sm text-on-surface">
                Expected Return Rate (p.a.)
              </label>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Historical avg 12-15%</span>
            </div>
            <div className="relative flex items-center">
              <input
                id="sip-rate"
                type="number"
                min="1"
                max="30"
                step="0.5"
                value={returnRate}
                onChange={(e) => setReturnRate(e.target.value)}
                className={`${inputClass} mt-0 pr-8 font-code-data`}
              />
              <span className="absolute right-3 font-code-data font-semibold text-on-surface-variant">%</span>
            </div>
            <input
              type="range"
              min={1}
              max={30}
              step={0.5}
              value={Number(returnRate) || 12}
              onChange={(e) => setReturnRate(e.target.value)}
              className="h-2 w-full cursor-pointer accent-primary-container"
              aria-label="Return rate slider"
            />
          </div>

          {/* Time Period (Years) */}
          <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
            <div className="flex items-center justify-between">
              <label htmlFor="sip-years" className="font-display font-headline-sm text-headline-sm text-on-surface">
                Investment Period
              </label>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Years</span>
            </div>
            <div className="relative flex items-center">
              <input
                id="sip-years"
                type="number"
                min="1"
                max="40"
                step="1"
                value={durationYears}
                onChange={(e) => setDurationYears(e.target.value)}
                className={`${inputClass} mt-0 pr-16 font-code-data`}
              />
              <span className="absolute right-3 font-code-data font-semibold text-on-surface-variant">Years</span>
            </div>
            <input
              type="range"
              min={1}
              max={40}
              step={1}
              value={Number(durationYears) || 10}
              onChange={(e) => setDurationYears(e.target.value)}
              className="h-2 w-full cursor-pointer accent-primary-container"
              aria-label="Investment period slider"
            />
          </div>
        </div>

        {/* Results (5 cols) */}
        <div className="space-y-4 lg:col-span-5">
          {error ? (
            <div role="alert" className="rounded-xl border border-error/20 bg-error-container/20 p-4 font-body-md text-error">
              {error}
            </div>
          ) : (
            <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card">
              <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">Expected Wealth Summary</h2>
              <div className="space-y-3">
                <div className="rounded-xl bg-surface-container-low p-4">
                  <span className="block font-label-md text-label-md text-on-surface-variant">Invested Amount</span>
                  <span className="mt-1 block font-code-data text-2xl font-bold text-on-surface">
                    {valid ? format.format(valid.investedAmount) : "₹ 0"}
                  </span>
                </div>
                <div className="rounded-xl bg-surface-container-low p-4">
                  <span className="block font-label-md text-label-md text-on-surface-variant">Estimated Wealth Gain</span>
                  <span className="mt-1 block font-code-data text-2xl font-bold text-primary">
                    {valid ? format.format(valid.estimatedReturns) : "₹ 0"}
                  </span>
                </div>
                <div className="rounded-xl bg-primary-container/10 border border-primary-container/20 p-4">
                  <span className="block font-label-md text-label-md text-primary">Total Maturity Value</span>
                  <span className="mt-1 block font-code-data text-3xl font-black text-on-surface">
                    {valid ? format.format(valid.totalValue) : "₹ 0"}
                  </span>
                </div>

                {valid && totalValue > 0 && (
                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between font-label-sm text-xs text-on-surface-variant">
                      <span>Invested: {investedPct}%</span>
                      <span>Growth: {returnsPct}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-container">
                      <div className="h-full bg-primary-container" style={{ width: `${investedPct}%` }} />
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={copySummary}
                  disabled={!valid}
                  className="btn-press flex w-full items-center justify-center gap-2 rounded-lg bg-primary-container px-3 py-2.5 font-label-md text-label-md text-white transition-colors hover:bg-primary disabled:opacity-50"
                >
                  <Icon name={copied ? "check" : "content_copy"} className="h-4 w-4" />
                  {copied ? "Summary copied!" : "Copy Summary"}
                </button>
              </div>
            </div>
          )}

          <div className="flex items-start gap-3 rounded-xl bg-surface-container p-4 shadow-sm">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary/10 text-secondary">
              <Icon name="lightbulb" className="h-5 w-5" />
            </span>
            <div className="space-y-1">
              <h3 className="font-display font-headline-sm text-sm font-semibold text-on-surface">Power of Compounding</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                SIP gains compound over time. The longer you stay invested, the larger the wealth gain component relative to your actual invested principal.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Formula explanation */}
      <div className="mt-6 rounded-2xl bg-surface-container-lowest p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary-container/10 text-primary">
            <Icon name="functions" className="h-4 w-4" />
          </span>
          <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">The Mathematical Formula Behind SIP Returns</h2>
        </div>
        <p className="mt-3 font-body-md text-body-md text-on-surface-variant">
          Future value of systematic periodic investments calculated using the standard annuity compound interest formula:
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl bg-surface-container-low p-4 text-center">
          <p className="font-mono text-lg font-bold tracking-wide text-on-surface md:text-xl">
            M = P × [((1 + i)<sup>n</sup> − 1) / i] × (1 + i)
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3">
          {[
            { k: "P = Monthly Deposit", v: "Fixed monthly amount invested regularly." },
            { k: "i = Monthly Return Rate", v: "Annual expected return rate divided by 12, then divided by 100." },
            { k: "n = Total Months", v: "Total number of monthly instalments (Years × 12)." },
          ].map((item) => (
            <div key={item.k} className="rounded-lg bg-surface-container-low p-3">
              <span className="block font-code-data font-bold text-primary">{item.k}</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">{item.v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function EmiPanel({ mortgage = false }: { mortgage?: boolean }) {
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState("");
  const [tenure, setTenure] = useState("");
  const [fee, setFee] = useState("");
  const [prepay, setPrepay] = useState("");
  const [prepayMonth, setPrepayMonth] = useState("");
  const [prepayMode, setPrepayMode] = useState<"tenure" | "emi">("tenure");
  const [propertyTax, setPropertyTax] = useState("");
  const [insurance, setInsurance] = useState("");
  const [pmi, setPmi] = useState("");
  const [unit, setUnit] = useState(mortgage ? "Years" : "Months");
  const [copied, setCopied] = useState(false);
  const hasValues = amount !== "" && rate !== "" && tenure !== "";
  const months = Number(tenure) * (unit === "Years" ? 12 : 1);
  const result = hasValues ? emi(Number(amount), Number(rate), months, mortgage || fee === "" ? 0 : Number(fee), mortgage && propertyTax !== "" ? Number(propertyTax) : 0, mortgage && insurance !== "" ? Number(insurance) : 0, mortgage && pmi !== "" ? Number(pmi) : 0) : null;
  const error = result && "error" in result ? result.error : null;
  const valid = result && !("error" in result) ? result : null;
  const format = numberFormat(mortgage ? "en-US" : "en-IN", mortgage ? "USD" : "INR");
  const prepayResult = !mortgage && valid && prepay !== "" && prepayMonth !== "" ? prepaymentImpact(Number(amount), Number(rate), months, Number(prepay), Number(prepayMonth), prepayMode) : null;
  const showPrepay = prepayResult !== null && prepayResult.interestSaved > 0;
  const symbol = mortgage ? "$" : "₹";
  const presets = mortgage ? [50000, 100000, 250000, 500000] : [500000, 1000000, 2500000, 5000000, 10000000];
  const presetLabel = (value: number) =>
    mortgage ? `$${value / 1000}K` : value >= 10000000 ? "₹1 Cr" : `₹${value / 100000}L`;
  const sliderMax = mortgage ? 1000000 : 10000000;
  const amountNum = Number(amount) || 0;
  const principalShare = valid ? Number(amount) / valid.totalPayment : 0;
  const principalPct = Math.round(principalShare * 100);
  const copySummary = async () => {
    if (!valid) return;
    const text = `Monthly payment: ${format.format(valid.monthlyPayment)}. Total payment: ${format.format(valid.totalPayment)}. Total interest: ${format.format(valid.totalInterest)}.${valid.processingFee > 0 ? ` Processing fee: ${format.format(valid.processingFee)}. Total cost including fee: ${format.format(valid.totalCost)}.` : ""}${valid.monthlyPropertyTax > 0 || valid.monthlyInsurance > 0 || valid.monthlyPmi > 0 ? ` Property tax: ${format.format(valid.monthlyPropertyTax)}/month. Homeowners insurance: ${format.format(valid.monthlyInsurance)}/month.${valid.monthlyPmi > 0 ? ` PMI: ${format.format(valid.monthlyPmi)}/month.` : ""} Total monthly payment: ${format.format(valid.totalMonthlyPayment)}.` : ""}${showPrepay && prepayResult ? (prepayMode === "emi" ? ` One-time prepayment of ${format.format(Number(prepay))} after month ${prepayMonth}: tenure unchanged, new EMI ${format.format(prepayResult.newMonthlyPayment)}, interest saved ${format.format(prepayResult.interestSaved)}.` : ` One-time prepayment of ${format.format(Number(prepay))} after month ${prepayMonth}: loan ends month ${prepayResult.payoffMonth}, ${prepayResult.monthsSaved} months saved, interest saved ${format.format(prepayResult.interestSaved)} (EMI unchanged).`) : ""} Estimate only; the lender's figure may differ slightly.`;
    try {
      await navigator.clipboard.writeText(text);
      trackEvent("calculator_copy_summary", { tool_id: mortgage ? "mortgage-calculator" : "emi-calculator" });
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Params (7) */}
        <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card lg:col-span-7">
          <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
            <div className="flex items-center justify-between">
              <label htmlFor="emi-amount" className="font-display font-headline-sm text-headline-sm text-on-surface">
                Loan Amount
              </label>
              <span className="font-body-sm text-body-sm text-on-surface-variant">{mortgage ? "US home loan principal" : "Indian loan principal"}</span>
            </div>
            <div className="relative flex items-center">
              <span className="absolute left-3 font-code-data font-semibold text-on-surface-variant">{symbol}</span>
              <input
                id="emi-amount"
                type="number"
                min="0"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className={`${inputClass} mt-0 pl-8 font-code-data`}
              />
            </div>
            <input
              type="range"
              min={0}
              max={sliderMax}
              step={mortgage ? 1000 : 10000}
              value={Math.min(amountNum, sliderMax)}
              onChange={(event) => setAmount(event.target.value)}
              className="h-2 w-full cursor-pointer accent-primary-container"
              aria-label="Loan amount slider"
            />
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="mr-1 font-label-sm text-label-sm text-on-surface-variant">Presets:</span>
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(String(preset))}
                  className={`btn-chip rounded px-2.5 py-1 font-code-data text-xs ${
                    amountNum === preset ? "bg-primary-container text-white" : "bg-surface-container text-on-surface hover:bg-primary-container hover:text-white"
                  }`}
                >
                  {presetLabel(preset)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
            <div className="flex items-center justify-between">
              <label htmlFor="emi-rate" className="font-display font-headline-sm text-headline-sm text-on-surface">
                Interest Rate
              </label>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Annual Percentage Rate (P.A.)</span>
            </div>
            <div className="relative flex items-center">
              <input id="emi-rate" type="number" min="0" max="100" step="0.01" value={rate} onChange={(event) => setRate(event.target.value)} className={`${inputClass} mt-0 pr-8 font-code-data`} />
              <span className="absolute right-3 font-code-data font-semibold text-on-surface-variant">%</span>
            </div>
            <input
              type="range"
              min={0}
              max={30}
              step={0.1}
              value={Math.min(Number(rate) || 0, 30)}
              onChange={(event) => setRate(event.target.value)}
              className="h-2 w-full cursor-pointer accent-primary-container"
              aria-label="Interest rate slider"
            />
            <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant">
              <span>0%</span>
              <span>30%</span>
            </div>
          </div>

          <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
            <div className="flex items-center justify-between">
              <span className="font-display font-headline-sm text-headline-sm text-on-surface">{mortgage ? "Loan Term" : "Loan Tenure"}</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">{Number.isFinite(months) && months > 0 ? `${months} Calendar Months` : "Enter a tenure"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Segmented value={unit} options={["Years", "Months"]} onChange={setUnit} ariaLabel="Tenure unit" />
              <label htmlFor="emi-tenure" className="sr-only">
                Tenure value
              </label>
              <input id="emi-tenure" type="number" min="1" value={tenure} onChange={(event) => setTenure(event.target.value)} className={`${inputClass} mt-0 font-code-data`} />
            </div>
            <input
              type="range"
              min={1}
              max={unit === "Years" ? 30 : 360}
              step={1}
              value={Math.min(Number(tenure) || 1, unit === "Years" ? 30 : 360)}
              onChange={(event) => setTenure(event.target.value)}
              className="h-2 w-full cursor-pointer accent-primary-container"
              aria-label="Tenure slider"
            />
            <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant">
              <span>1 {unit === "Years" ? "Year" : "Month"}</span>
              <span>{unit === "Years" ? "30 Years" : "360 Months"}</span>
            </div>
          </div>
          {!mortgage && (
            <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
              <div className="flex items-center justify-between">
                <label htmlFor="emi-fee" className="font-display font-headline-sm text-headline-sm text-on-surface">
                  Processing Fee (optional)
                </label>
                <span className="font-body-sm text-body-sm text-on-surface-variant">One-time, upfront — not financed</span>
              </div>
              <div className="relative flex items-center">
                <span className="absolute left-3 font-code-data font-semibold text-on-surface-variant">{symbol}</span>
                <input id="emi-fee" type="number" min="0" value={fee} onChange={(event) => setFee(event.target.value)} className={`${inputClass} mt-0 pl-8 font-code-data`} />
              </div>
            </div>
          )}
          {!mortgage && (
            <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
              <div className="flex items-center justify-between">
                <label htmlFor="emi-prepay" className="font-display font-headline-sm text-headline-sm text-on-surface">
                  One-time Prepayment (optional)
                </label>
                <span className="font-body-sm text-body-sm text-on-surface-variant">{prepayMode === "emi" ? "Tenure unchanged — EMI drops" : "EMI unchanged — tenure shortens"}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative flex flex-1 items-center">
                  <span className="absolute left-3 font-code-data font-semibold text-on-surface-variant">{symbol}</span>
                  <input id="emi-prepay" type="number" min="0" value={prepay} onChange={(event) => setPrepay(event.target.value)} className={`${inputClass} mt-0 pl-8 font-code-data`} placeholder="Prepayment amount" />
                </div>
                <label htmlFor="emi-prepay-month" className="sr-only">After month</label>
                <input id="emi-prepay-month" type="number" min="1" value={prepayMonth} onChange={(event) => setPrepayMonth(event.target.value)} className={`${inputClass} mt-0 w-32 font-code-data`} placeholder="After month" />
              </div>
              <label htmlFor="emi-prepay-mode" className="sr-only">Prepayment mode</label>
              <select id="emi-prepay-mode" value={prepayMode} onChange={(event) => setPrepayMode(event.target.value as "tenure" | "emi")} className={`${inputClass} mt-0`}>
                <option value="tenure">Keep EMI, shorten tenure (saves more interest)</option>
                <option value="emi">Keep tenure, lower EMI</option>
              </select>
            </div>
          )}
          {mortgage && (
            <>
              <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
                <div className="flex items-center justify-between">
                  <label htmlFor="mortgage-tax" className="font-display font-headline-sm text-headline-sm text-on-surface">
                    Property Tax (optional)
                  </label>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">Per year — added monthly (÷ 12)</span>
                </div>
                <div className="relative flex items-center">
                  <span className="absolute left-3 font-code-data font-semibold text-on-surface-variant">{symbol}</span>
                  <input id="mortgage-tax" type="number" min="0" value={propertyTax} onChange={(event) => setPropertyTax(event.target.value)} className={`${inputClass} mt-0 pl-8 font-code-data`} />
                </div>
              </div>
              <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
                <div className="flex items-center justify-between">
                  <label htmlFor="mortgage-insurance" className="font-display font-headline-sm text-headline-sm text-on-surface">
                    Homeowners Insurance (optional)
                  </label>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">Per year — added monthly (÷ 12)</span>
                </div>
                <div className="relative flex items-center">
                  <span className="absolute left-3 font-code-data font-semibold text-on-surface-variant">{symbol}</span>
                  <input id="mortgage-insurance" type="number" min="0" value={insurance} onChange={(event) => setInsurance(event.target.value)} className={`${inputClass} mt-0 pl-8 font-code-data`} />
                </div>
              </div>
              <div className="space-y-2 rounded-xl bg-surface-container-low/50 p-4">
                <div className="flex items-center justify-between">
                  <label htmlFor="mortgage-pmi" className="font-display font-headline-sm text-headline-sm text-on-surface">
                    PMI (optional)
                  </label>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">Per year — added monthly (÷ 12)</span>
                </div>
                <div className="relative flex items-center">
                  <span className="absolute left-3 font-code-data font-semibold text-on-surface-variant">{symbol}</span>
                  <input id="mortgage-pmi" type="number" min="0" value={pmi} onChange={(event) => setPmi(event.target.value)} className={`${inputClass} mt-0 pl-8 font-code-data`} />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Result (5) */}
        <div className="space-y-4 lg:col-span-5 lg:sticky lg:top-32">
          {error ? (
            <ErrorBox>{error}</ErrorBox>
          ) : (
            <div aria-live="polite" className="relative overflow-hidden rounded-2xl bg-midnight p-6 text-white shadow-xl">
              <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-primary-container/30 blur-2xl" aria-hidden="true" />
              <div className="relative z-10 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-label-sm text-label-sm uppercase tracking-wider text-primary-fixed">Computed {mortgage ? "Payment" : "EMI"}</span>
                  <span className="flex items-center gap-1 font-code-data text-xs text-tertiary-fixed-dim">
                    <span className="h-2 w-2 rounded-full bg-primary-container" aria-hidden="true" />
                    Live Synced
                  </span>
                </div>
                <div>
                  <p className="font-display font-result-metric text-result-metric tracking-tight text-white md:text-display-hero-mobile">
                    {valid ? format.format(valid.monthlyPayment) : `${symbol} 0`}
                    <span className="ml-1 font-body-md text-body-md font-normal text-tertiary-fixed-dim">/ month</span>
                  </p>
                  <p className="mt-1 font-body-sm text-body-sm text-tertiary-fixed-dim">
                    Payable across <span className="font-semibold text-white">{valid ? months : 0}</span> equal monthly installments.
                  </p>
                </div>
                <div className="flex items-center gap-4 rounded-xl bg-white/5 p-4 backdrop-blur-md">
                  <div className="relative h-28 w-28 shrink-0" aria-hidden="true">
                    <svg viewBox="0 0 100 100" className="h-28 w-28 -rotate-90">
                      <circle cx="50" cy="50" r="42" fill="none" stroke="#0072E2" strokeWidth="12" />
                      <circle
                        cx="50"
                        cy="50"
                        r="42"
                        fill="none"
                        stroke="#635BFF"
                        strokeWidth="12"
                        strokeDasharray={`${(principalShare || 0) * 264} 264`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="font-code-data text-xs text-tertiary-fixed-dim">Ratio</span>
                      <span className="font-headline-sm text-sm font-bold text-white">
                        {valid ? `${principalPct}:${100 - principalPct}` : "—"}
                      </span>
                    </div>
                  </div>
                  <div className="flex-grow space-y-2">
                    <div className="flex items-center justify-between font-label-md text-label-md">
                      <span className="flex items-center gap-1.5 text-white">
                        <span className="h-2.5 w-2.5 rounded-full bg-primary-container" aria-hidden="true" />
                        Principal
                      </span>
                      <span className="font-code-data text-white">{valid ? `${principalPct}.0%` : "—"}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full bg-primary-container" style={{ width: `${valid ? principalPct : 0}%` }} />
                    </div>
                    <div className="flex items-center justify-between pt-1 font-label-md text-label-md">
                      <span className="flex items-center gap-1.5 text-white">
                        <span className="h-2.5 w-2.5 rounded-full bg-secondary-container" aria-hidden="true" />
                        Total Interest
                      </span>
                      <span className="font-code-data text-secondary-fixed">{valid ? `${100 - principalPct}.0%` : "—"}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full bg-secondary-container" style={{ width: `${valid ? 100 - principalPct : 0}%` }} />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <div className="rounded-lg bg-white/5 p-3">
                    <span className="block font-label-sm text-label-sm uppercase text-tertiary-fixed-dim">Total Interest</span>
                    <span className="mt-0.5 block font-code-data text-base font-bold text-white">{valid ? format.format(valid.totalInterest) : `${symbol} 0`}</span>
                  </div>
                  <div className="rounded-lg bg-white/5 p-3">
                    <span className="block font-label-sm text-label-sm uppercase text-tertiary-fixed-dim">Total Payable</span>
                    <span className="mt-0.5 block font-code-data text-base font-bold text-secondary-fixed">{valid ? format.format(valid.totalPayment) : `${symbol} 0`}</span>
                  </div>
                </div>
                {valid && valid.processingFee > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg bg-white/5 p-3">
                      <span className="block font-label-sm text-label-sm uppercase text-tertiary-fixed-dim">Processing Fee</span>
                      <span className="mt-0.5 block font-code-data text-base font-bold text-white">{format.format(valid.processingFee)}</span>
                    </div>
                    <div className="rounded-lg bg-white/5 p-3">
                      <span className="block font-label-sm text-label-sm uppercase text-tertiary-fixed-dim">Total Cost incl. Fee</span>
                      <span className="mt-0.5 block font-code-data text-base font-bold text-secondary-fixed">{format.format(valid.totalCost)}</span>
                    </div>
                  </div>
                )}
                {valid && showPrepay && prepayResult && (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg bg-white/5 p-3">
                      <span className="block font-label-sm text-label-sm uppercase text-tertiary-fixed-dim">{prepayMode === "emi" ? "New EMI" : "Payoff Month"}</span>
                      <span className="mt-0.5 block font-code-data text-base font-bold text-white">{prepayMode === "emi" ? format.format(prepayResult.newMonthlyPayment) : `Month ${prepayResult.payoffMonth} (${prepayResult.monthsSaved} months saved)`}</span>
                    </div>
                    <div className="rounded-lg bg-white/5 p-3">
                      <span className="block font-label-sm text-label-sm uppercase text-tertiary-fixed-dim">Interest Saved</span>
                      <span className="mt-0.5 block font-code-data text-base font-bold text-secondary-fixed">{format.format(prepayResult.interestSaved)}</span>
                    </div>
                  </div>
                )}
                {valid && (valid.monthlyPropertyTax > 0 || valid.monthlyInsurance > 0 || valid.monthlyPmi > 0) && (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg bg-white/5 p-3">
                      <span className="block font-label-sm text-label-sm uppercase text-tertiary-fixed-dim">{valid.monthlyPmi > 0 ? "Tax + Insurance + PMI / mo" : "Tax + Insurance / mo"}</span>
                      <span className="mt-0.5 block font-code-data text-base font-bold text-white">{format.format(valid.monthlyPropertyTax + valid.monthlyInsurance + valid.monthlyPmi)}</span>
                    </div>
                    <div className="rounded-lg bg-white/5 p-3">
                      <span className="block font-label-sm text-label-sm uppercase text-tertiary-fixed-dim">Total Monthly Payment</span>
                      <span className="mt-0.5 block font-code-data text-base font-bold text-secondary-fixed">{format.format(valid.totalMonthlyPayment)}</span>
                    </div>
                  </div>
                )}
                <button type="button" onClick={copySummary} disabled={!valid} className="btn-press btn-sheen btn-glow flex w-full items-center justify-center gap-2 rounded-lg bg-primary-container px-3 py-2.5 font-label-md text-label-md text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-white/10">
                  <MorphIcon from="content_copy" to="check" morphed={copied} className="h-4 w-4" />
                  {copied ? "Summary copied!" : "Copy Summary"}
                </button>
              </div>
            </div>
          )}
          <div className="flex items-start gap-3 rounded-xl bg-surface-container p-4 shadow-sm">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary/10 text-secondary">
              <Icon name="lightbulb" className="h-5 w-5" />
            </span>
            <div className="space-y-1">
              <h2 className="font-display font-headline-sm text-sm font-semibold text-on-surface">Estimate, not a quote</h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                A longer tenure can lower the monthly payment while increasing the total interest. A lender&apos;s figure may differ slightly{mortgage ? " — optional property tax and insurance you enter are added monthly; PMI and fees are not included." : " — fees, taxes, and insurance are not included."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Formula block (Stitch EMI screen, formula text matches content.ts) */}
      <div className="mt-6 rounded-2xl bg-surface-container-lowest p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary-container/10 text-primary">
            <Icon name="functions" className="h-4 w-4" />
          </span>
          <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">The Mathematical Formula Behind {mortgage ? "the Mortgage Payment" : "EMI"}</h2>
        </div>
        <p className="mt-3 font-body-md text-body-md text-on-surface-variant">
          {mortgage ? "The monthly payment" : "Equated Monthly Installment"} is calculated using the standard reducing-balance formula.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl bg-surface-container-low p-4 text-center">
          <p className="font-mono text-lg font-bold tracking-wide text-on-surface md:text-xl">
            {mortgage ? "Payment" : "EMI"} = [P × R × (1 + R)<sup>N</sup>] / [(1 + R)<sup>N</sup> − 1]
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3">
          {[
            { k: "P = Principal", v: "Total borrowed loan sum." },
            { k: "R = Rate per Month", v: "Annual interest divided by 12 months, then by 100." },
            { k: "N = Total Months", v: "The duration expressed as calendar monthly payments." },
          ].map((item) => (
            <div key={item.k} className="rounded-lg bg-surface-container-low p-3">
              <span className="block font-code-data font-bold text-primary">{item.k}</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">{item.v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** BMI screening scales. WHO is the global standard; the Indian/Asian ICMR scale uses lower
 *  overweight/obesity cutoffs (23.0 / 25.0) because health risks rise at lower BMI values in
 *  Asian populations. Implemented here (not in tools/bmi/logic.ts) so the shared logic stays
 *  untouched. */
export const BMI_SCALES = {
  who: {
    label: "WHO Global Standard (25.0 Overweight / 30.0 Obese)",
    shortLabel: "WHO Global",
    categories: [
      { name: "Underweight", min: 0, max: 18.49, rangeText: "Below 18.5" },
      { name: "Normal Weight", min: 18.5, max: 24.99, rangeText: "18.5 – 24.9" },
      { name: "Overweight", min: 25.0, max: 29.99, rangeText: "25.0 – 29.9" },
      { name: "Obese (Class I–III)", min: 30.0, max: Infinity, rangeText: "30.0 & Above" },
    ],
    healthyRange: [18.5, 24.9] as const,
  },
  asian: {
    label: "Indian / Asian ICMR Standard (23.0 Overweight / 25.0 Obese)",
    shortLabel: "Indian / Asian ICMR",
    categories: [
      { name: "Underweight", min: 0, max: 18.49, rangeText: "Below 18.5" },
      { name: "Normal / Healthy Weight", min: 18.5, max: 22.99, rangeText: "18.5 – 22.9" },
      { name: "Overweight (At Risk)", min: 23.0, max: 24.99, rangeText: "23.0 – 24.9" },
      { name: "Obese (Action Required)", min: 25.0, max: Infinity, rangeText: "25.0 & Above" },
    ],
    healthyRange: [18.5, 22.9] as const,
  },
} as const;

export type BmiScaleKey = keyof typeof BMI_SCALES;

function BmiPanel() {
  const [unit, setUnit] = useState("Metric");
  const [scale, setScale] = useState<BmiScaleKey>("who");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [feet, setFeet] = useState("");
  const [inches, setInches] = useState("");
  const [copied, setCopied] = useState(false);
  const imperial = unit === "Imperial";
  const heightCm = imperial ? (Number(feet) * 12 + Number(inches)) * 2.54 : Number(height);
  const weightKg = imperial ? poundsToKg(Number(weight)) : Number(weight);
  const anyInput = imperial ? feet !== "" || inches !== "" || weight !== "" : height !== "" || weight !== "";
  // Per-field validation: a half-typed form never flashes an error for the
  // field the user has not reached yet.
  const heightError = (imperial ? feet !== "" || inches !== "" : height !== "") ? validateHeightCm(heightCm) : null;
  const weightError = weight !== "" ? validateWeightKg(weightKg) : null;
  const error = heightError ?? weightError;
  const value = !error && heightCm && weightKg ? Number(bmi(weightKg, heightCm / 100).toFixed(1)) : null;
  const activeScale = BMI_SCALES[scale];
  const category =
    value !== null
      ? activeScale.categories.find((c) => value >= c.min && value <= c.max)?.name ??
        activeScale.categories[activeScale.categories.length - 1].name
      : null;
  // Switching units CONVERTS the entered values (like the top BMI sites) —
  // never wipes them. A switch that clears the form reads as a page restart.
  const changeUnit = (next: string) => {
    if (next === unit) return;
    if (next === "Imperial") {
      if (height !== "") {
        const { feet: f, inches: i } = cmToFeetInches(Number(height));
        setFeet(String(f));
        setInches(String(i));
      }
      if (weight !== "") setWeight(String(Math.round(kgToLb(Number(weight)) * 10) / 10));
      setHeight("");
    } else {
      if (feet !== "" || inches !== "") {
        setHeight(String(Math.round(feetInchesToCm(Number(feet) || 0, Number(inches) || 0))));
      }
      if (weight !== "") setWeight(String(Math.round(poundsToKg(Number(weight)) * 10) / 10));
      setFeet("");
      setInches("");
    }
    setUnit(next);
  };
  const markerPct = value !== null ? Math.min(100, Math.max(0, ((value - 14) / (40 - 14)) * 100)) : 0;
  const [healthyLow, healthyHigh] = activeScale.healthyRange;
  const idealLow = heightCm ? healthyLow * (heightCm / 100) ** 2 : null;
  const idealHigh = heightCm ? healthyHigh * (heightCm / 100) ** 2 : null;
  const copySummary = async () => {
    if (value === null || !category) return;
    try {
      await navigator.clipboard.writeText(`BMI: ${value.toFixed(1)} (${category}). BMI is a screening measure, not a diagnosis.`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-xl bg-surface-container-lowest p-6 shadow-card lg:col-span-7">
          <Segmented value={unit} options={["Metric", "Imperial"]} onChange={changeUnit} ariaLabel="Unit system" />
          <div>
            <span className={labelClass}>BMI scale</span>
            <div className="mt-1">
              <Segmented
                value={activeScale.shortLabel}
                options={["WHO Global", "Indian / Asian ICMR"]}
                onChange={(next) => setScale(next === "WHO Global" ? "who" : "asian")}
                ariaLabel="BMI screening scale"
              />
            </div>
            <p className="mt-2 font-body-sm text-body-sm text-on-surface-variant">{activeScale.label}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {imperial ? (
              <>
                <div>
                  <label htmlFor="bmi-feet" className={labelClass}>
                    Feet
                  </label>
                  <input id="bmi-feet" type="number" min="0" value={feet} onChange={(event) => setFeet(event.target.value)} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="bmi-inches" className={labelClass}>
                    Inches
                  </label>
                  <input id="bmi-inches" type="number" min="0" value={inches} onChange={(event) => setInches(event.target.value)} className={inputClass} />
                </div>
              </>
            ) : (
              <div>
                <label htmlFor="bmi-height" className={labelClass}>
                  Height (cm)
                </label>
                <input id="bmi-height" type="number" min="0" value={height} onChange={(event) => setHeight(event.target.value)} className={inputClass} />
                <input
                  type="range"
                  min={50}
                  max={250}
                  value={Math.min(Number(height) || 50, 250)}
                  onChange={(event) => setHeight(event.target.value)}
                  className="mt-3 h-2 w-full cursor-pointer accent-primary-container"
                  aria-label="Height slider"
                />
                <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant">
                  <span>50 cm</span>
                  <span>250 cm</span>
                </div>
              </div>
            )}
            <div>
              <label htmlFor="bmi-weight" className={labelClass}>
                Weight ({imperial ? "lb" : "kg"})
              </label>
              <input id="bmi-weight" type="number" min="0" value={weight} onChange={(event) => setWeight(event.target.value)} className={inputClass} />
              {!imperial ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {[65, 70, 75, 80].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setWeight(String(preset))}
                      className={`btn-chip rounded px-2.5 py-1 font-code-data text-xs ${Number(weight) === preset ? "bg-primary-container text-white" : "bg-surface-container text-on-surface hover:bg-primary-container hover:text-white"}`}
                    >
                      {preset} kg
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
          <p className="flex items-center gap-1.5 font-body-sm text-body-sm text-on-surface-variant">
            <Icon name="lock" className="h-4 w-4 text-primary" />
            100% client-side computation • Zero health data leaves browser.
          </p>
        </div>

        <div aria-live="polite" className="space-y-4 lg:col-span-5">
          <div className="rounded-xl bg-surface-container-lowest p-6 shadow-card">
            <div className="flex items-center justify-between">
              <span className="rounded bg-secondary-fixed px-2 py-0.5 font-label-sm text-label-sm text-on-secondary-fixed-variant">
                {scale === "who" ? "WHO Clinical Result" : "Indian / Asian ICMR Result"}
              </span>
              <span className="font-code-data text-xs text-on-surface-variant">Adult screening</span>
            </div>
            {!anyInput ? (
              <p className="mt-4 font-body-md text-body-md text-on-surface-variant">Enter height and weight.</p>
            ) : error ? (
              <p role="alert" className="mt-4 font-body-md text-body-md font-medium text-error">
                {error}
              </p>
            ) : value !== null ? (
              <>
                <p className="mt-3 font-body-sm text-body-sm text-on-surface-variant">Your Computed BMI</p>
                <p className="font-display font-result-metric text-result-metric text-on-surface">
                  {value.toFixed(1)} <span className="font-body-md text-body-md font-normal text-on-surface-variant">kg/m²</span>
                </p>
                <p className="mt-1 font-display font-headline-sm text-headline-sm text-primary">{category}</p>
                <div className="relative mt-5">
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full">
                    <div className="bg-action" style={{ width: `${(4.5 / 26) * 100}%` }} />
                    <div className="bg-success" style={{ width: `${(6.5 / 26) * 100}%` }} />
                    <div className="bg-amber-500" style={{ width: `${(5 / 26) * 100}%` }} />
                    <div className="bg-error" style={{ width: `${(10 / 26) * 100}%` }} />
                  </div>
                  <div className="absolute -top-1 h-4 w-1 rounded bg-on-surface" style={{ left: `calc(${markerPct}% - 2px)` }} aria-hidden="true" />
                  <div className="mt-1.5 flex justify-between font-label-sm text-label-sm text-on-surface-variant">
                    <span>Under</span>
                    <span>Normal</span>
                    <span>Over</span>
                    <span>Obese</span>
                  </div>
                </div>
                {idealLow !== null && idealHigh !== null ? (
                  <p className="mt-4 font-body-sm text-body-sm text-on-surface-variant">
                    Ideal range:{" "}
                    <span className="font-semibold text-on-surface">
                      {imperial
                        ? `${(idealLow * 2.20462).toFixed(1)} – ${(idealHigh * 2.20462).toFixed(1)} lb`
                        : `${idealLow.toFixed(1)} – ${idealHigh.toFixed(1)} kg`}
                    </span>{" "}
                    (BMI {healthyLow}–{healthyHigh} for your height)
                  </p>
                ) : null}
                <p className="mt-2 font-body-sm text-body-sm text-on-surface-variant">
                  Healthy BMI range:{" "}
                  <span className="font-semibold text-on-surface">
                    {healthyLow} – {healthyHigh} kg/m²
                  </span>
                </p>
                <p className="mt-2 font-body-sm text-body-sm text-on-surface-variant">
                  BMI Prime: <span className="font-semibold text-on-surface">{bmiPrime(value).toFixed(2)}</span>
                  {" · "}
                  Ponderal Index:{" "}
                  <span className="font-semibold text-on-surface">{ponderalIndex(weightKg, heightCm / 100).toFixed(1)} kg/m³</span>
                </p>
                <button type="button" onClick={copySummary} className={`${secondaryButtonClass} mt-4 w-full`}>
                  <MorphIcon from="content_copy" to="check" morphed={copied} className="h-4 w-4" />
                  {copied ? "Copied!" : "Copy Summary"}
                </button>
              </>
            ) : (
              <p className="mt-4 font-body-md text-body-md text-on-surface-variant">Enter valid height and weight.</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm">
        <div className="border-b border-surface-container px-6 py-4">
          <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">WHO vs Indian / Asian ICMR Cut-offs</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left font-body-sm text-body-sm">
            <thead>
              <tr className="border-b border-surface-container">
                <th className="px-6 py-3 font-medium text-on-surface">Category</th>
                <th className="px-6 py-3 text-right font-medium text-on-surface">WHO Global</th>
                <th className="px-6 py-3 text-right font-medium text-on-surface">Indian / Asian ICMR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {[
                ["Underweight", "< 18.5", "< 18.5"],
                ["Normal", "18.5 – 24.9", "18.5 – 22.9"],
                ["Overweight", "25.0 – 29.9", "23.0 – 24.9"],
                ["Obese (Class I)", "30.0 – 34.9", "25.0 – 29.9"],
                ["Obese (Class II+)", "35.0 & above", "30.0 & above"],
              ].map(([label, who, asian]) => (
                <tr key={label}>
                  <td className="px-6 py-3 font-medium text-on-surface">{label}</td>
                  <td className="px-6 py-3 text-right font-mono text-on-surface-variant">{who}</td>
                  <td className="px-6 py-3 text-right font-mono text-on-surface-variant">{asian}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="px-6 py-4 font-body-sm text-body-sm text-on-surface-variant">
          BMI is a screening measure, not a diagnosis, and is intended for adults 18 and over.
        </p>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm">
        <div className="border-b border-surface-container px-6 py-4">
          <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">Healthy Weight by Height</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left font-body-sm text-body-sm">
            <thead>
              <tr className="border-b border-surface-container">
                <th className="px-6 py-3 font-medium text-on-surface">Height</th>
                <th className="px-6 py-3 text-right font-medium text-on-surface">Indian / Asian (18.5–22.9)</th>
                <th className="px-6 py-3 text-right font-medium text-on-surface">WHO (18.5–24.9)</th>
                <th className="px-6 py-3 text-right font-medium text-on-surface">WHO obesity (30.0)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {[
                ["150 cm", "41.6 – 51.5 kg", "41.6 – 56.0 kg", "67.5 kg"],
                ["155 cm", "44.4 – 55.0 kg", "44.4 – 59.8 kg", "72.1 kg"],
                ["160 cm", "47.4 – 58.6 kg", "47.4 – 63.7 kg", "76.8 kg"],
                ["165 cm", "50.4 – 62.3 kg", "50.4 – 67.8 kg", "81.7 kg"],
                ["170 cm", "53.5 – 66.2 kg", "53.5 – 72.0 kg", "86.7 kg"],
                ["175 cm", "56.7 – 70.1 kg", "56.7 – 76.3 kg", "91.9 kg"],
                ["180 cm", "59.9 – 74.2 kg", "59.9 – 80.7 kg", "97.2 kg"],
                ["185 cm", "63.3 – 78.4 kg", "63.3 – 85.2 kg", "102.7 kg"],
                ["190 cm", "66.8 – 82.7 kg", "66.8 – 89.9 kg", "108.3 kg"],
              ].map(([height, indian, who, obese]) => (
                <tr key={height}>
                  <td className="px-6 py-3 font-medium text-on-surface">{height}</td>
                  <td className="px-6 py-3 text-right font-mono text-on-surface-variant">{indian}</td>
                  <td className="px-6 py-3 text-right font-mono text-on-surface-variant">{who}</td>
                  <td className="px-6 py-3 text-right font-mono text-on-surface-variant">{obese}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="px-6 py-4 font-body-sm text-body-sm text-on-surface-variant">
          Healthy weight ranges are BMI × height² for each scale. The last column is the weight at
          which the WHO obesity threshold (BMI 30.0) is reached for that height.
        </p>
      </div>
    </div>
  );
}

/** CGPA-to-percentage formulas by institution. Verified against published conversions:
 *  CBSE ×9.5; UGC/AICTE/IIT/NIT ×10; VTU/AKTU/JNTU (CGPA−0.75)×10; GTU/BPUT (CGPA−0.5)×10;
 *  Mumbai University 7.1×CGPA+11 (the most widely cited MU formula — check your transcript).
 *  Deliberately NOT shipped: SPPU (its formula varies by batch/circular: ×8.8, ×8.9, or
 *  (CGPA−0.75)×10) and Anna University (varies by regulation: CGPA×10 or (CGPA×10)−7.5).
 *  Implemented here (not in tools/cgpa/logic.ts) so the shared logic stays untouched. */
export const CGPA_FORMULAS = {
  cbse95: {
    name: "CBSE Class 10/12 & Standard 9.5 Rule (CGPA × 9.5)",
    shortFormula: "Percentage = CGPA × 9.5",
    maxCgpa: 10,
    calculate: (cgpa: number) => Math.min(100, cgpa * 9.5),
  },
  ugc10: {
    name: "UGC / AICTE / IIT / NIT 10-Point Direct Scale (CGPA × 10)",
    shortFormula: "Percentage = CGPA × 10",
    maxCgpa: 10,
    calculate: (cgpa: number) => Math.min(100, cgpa * 10),
  },
  vtu: {
    name: "VTU / AKTU / JNTU (CBCS Scheme): (CGPA − 0.75) × 10",
    shortFormula: "Percentage = (CGPA − 0.75) × 10",
    maxCgpa: 10,
    calculate: (cgpa: number) => Math.max(0, Math.min(100, (cgpa - 0.75) * 10)),
  },
  gtu: {
    name: "GTU / BPUT: (CGPA − 0.5) × 10",
    shortFormula: "Percentage = (CGPA − 0.5) × 10",
    maxCgpa: 10,
    calculate: (cgpa: number) => Math.max(0, Math.min(100, (cgpa - 0.5) * 10)),
  },
  mumbai: {
    name: "Mumbai University (MU 10-Point CBSGS): (7.1 × CGPA) + 11",
    shortFormula: "Percentage = (7.1 × CGPA) + 11",
    maxCgpa: 10,
    calculate: (cgpa: number) => Math.min(100, 7.1 * cgpa + 11),
  },
} as const;

export type CgpaFormulaKey = keyof typeof CGPA_FORMULAS;

function cgpaDivision(percentage: number): string {
  if (percentage >= 75) return "First Class with Distinction";
  if (percentage >= 60) return "First Class / Division";
  if (percentage >= 50) return "Second Class / Division";
  return "Pass Class";
}

function CgpaPanel() {
  const [value, setValue] = useState("");
  const [formulaKey, setFormulaKey] = useState<CgpaFormulaKey>("cbse95");
  const [copied, setCopied] = useState(false);
  const formula = CGPA_FORMULAS[formulaKey];
  const num = value === "" ? null : Number(value);
  const validInput =
    num !== null && Number.isFinite(num) && num >= 0 && num <= 10 && /^\d+(\.\d{1,2})?$/.test(value.trim());
  const errorMessage = value === "" ? null : validInput ? null : "CGPA must be a number from 0 to 10 with up to 2 decimals.";
  const percent = validInput && num !== null ? Number(formula.calculate(num).toFixed(2)) : null;
  const division = percent !== null ? cgpaDivision(percent) : null;
  const copyResult = async () => {
    if (percent === null) return;
    try {
      await navigator.clipboard.writeText(`${percent.toFixed(2)}% (Estimated, ${formula.shortFormula})`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-xl bg-surface-container-lowest p-6 shadow-card lg:col-span-7">
          <div>
            <label htmlFor="cgpa-formula" className={labelClass}>
              Grading Standard &amp; University Rule
            </label>
            <select
              id="cgpa-formula"
              value={formulaKey}
              onChange={(event) => setFormulaKey(event.target.value as CgpaFormulaKey)}
              className={inputClass}
            >
              {(Object.keys(CGPA_FORMULAS) as CgpaFormulaKey[]).map((key) => (
                <option key={key} value={key}>
                  {CGPA_FORMULAS[key].name}
                </option>
              ))}
            </select>
            <p className="mt-2 font-body-sm text-body-sm text-on-surface-variant">
              {formula.shortFormula}. Institutions differ — if your transcript already prints a
              percentage, use that. SPPU and Anna University are not listed because their official
              formulas vary by batch and regulation; check your college&apos;s circular.
            </p>
          </div>
          <div>
            <label htmlFor="cgpa-input" className={labelClass}>
              Enter Your CGPA <span className="text-on-surface-variant">Range: 0.00 – 10.00</span>
            </label>
            <input id="cgpa-input" type="number" min="0" max="10" step="0.01" value={value} onChange={(event) => setValue(event.target.value)} className={inputClass} />
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-label-sm text-label-sm text-on-surface-variant">Quick Presets:</span>
              {[7.5, 8.0, 8.5, 9.0, 9.5, 10.0].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setValue(preset.toFixed(2))}
                  className={`btn-chip rounded px-2.5 py-1 font-code-data text-xs ${Number(value) === preset ? "bg-primary-container text-white" : "bg-surface-container text-on-surface hover:bg-primary-container hover:text-white"}`}
                >
                  {preset.toFixed(2)}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div aria-live="polite" className="rounded-xl bg-surface-container-lowest p-6 shadow-card lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Calculated Grade Assessment</span>
            <span className="rounded-full bg-secondary-fixed px-2 py-0.5 font-label-sm text-label-sm text-on-secondary-fixed-variant">Estimated</span>
          </div>
          {errorMessage ? (
            <p role="alert" className="mt-4 font-body-md text-body-md font-medium text-error">
              {errorMessage}
            </p>
          ) : percent === null ? (
            <p className="mt-4 font-body-md text-body-md text-on-surface-variant">Enter your CGPA.</p>
          ) : (
            <>
              <p className="mt-3 font-display font-result-metric text-result-metric text-on-surface">
                {percent.toFixed(2)}% <span className="font-body-md text-body-md font-normal text-on-surface-variant">/ 100</span>
              </p>
              <p className="mt-1 font-display font-headline-sm text-headline-sm text-primary">{division}</p>
              <p className="mt-2 font-body-sm text-body-sm text-on-surface-variant">
                Active calculation formula:{" "}
                <span className="font-code-data text-on-surface">
                  {formula.shortFormula.replace("CGPA", `CGPA (${num !== null ? num.toFixed(2) : ""})`)}
                </span>
              </p>
              <p className="mt-2 font-body-sm text-body-sm text-on-surface-variant">Estimated percentage. Institutions differ; check your own rule.</p>
              <button type="button" onClick={copyResult} className={`${secondaryButtonClass} mt-4 w-full`}>
                <MorphIcon from="content_copy" to="check" morphed={copied} className="h-4 w-4" />
                {copied ? "Copied!" : "Copy Result"}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm">
        <div className="border-b border-surface-container px-6 py-4">
          <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">Official Conversion Formulas</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left font-body-sm text-body-sm">
            <thead>
              <tr className="border-b border-surface-container">
                <th className="px-6 py-3 font-medium text-on-surface">University / Board</th>
                <th className="px-6 py-3 font-medium text-on-surface">Formula</th>
                <th className="px-6 py-3 text-right font-medium text-on-surface">8.0 CGPA</th>
                <th className="px-6 py-3 text-right font-medium text-on-surface">9.0 CGPA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {[
                ["CBSE (Class 10/12)", "CGPA × 9.5", "76.00%", "85.50%"],
                ["UGC / AICTE / IIT / NIT", "CGPA × 10", "80.00%", "90.00%"],
                ["VTU / AKTU / JNTU", "(CGPA − 0.75) × 10", "72.50%", "82.50%"],
                ["GTU / BPUT", "(CGPA − 0.5) × 10", "75.00%", "85.00%"],
                ["Mumbai University", "(7.1 × CGPA) + 11", "67.80%", "74.90%"],
              ].map(([board, rule, eight, nine]) => (
                <tr key={board}>
                  <td className="px-6 py-3 font-medium text-on-surface">{board}</td>
                  <td className="px-6 py-3 font-mono text-on-surface-variant">{rule}</td>
                  <td className="px-6 py-3 text-right font-mono text-on-surface-variant">{eight}</td>
                  <td className="px-6 py-3 text-right font-mono text-on-surface-variant">{nine}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="px-6 py-4 font-body-sm text-body-sm text-on-surface-variant">
          Mumbai University&apos;s (7.1 × CGPA) + 11 is the most widely cited MU formula — verify it
          against your transcript. SPPU&apos;s formula varies by batch and circular (×8.8, ×8.9, or
          (CGPA − 0.75) × 10 in different circulars); Anna University&apos;s conversion also varies by
          regulation. When in doubt, quote the CGPA itself.
        </p>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm">
        <div className="border-b border-surface-container px-6 py-4">
          <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">CGPA to Percentage Conversion Chart</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left font-body-sm text-body-sm">
            <thead>
              <tr className="border-b border-surface-container">
                <th className="px-6 py-3 font-medium text-on-surface">CGPA</th>
                <th className="px-6 py-3 text-right font-medium text-on-surface">CBSE × 9.5</th>
                <th className="px-6 py-3 text-right font-medium text-on-surface">× 10</th>
                <th className="px-6 py-3 text-right font-medium text-on-surface">VTU (CGPA − 0.75) × 10</th>
                <th className="px-6 py-3 text-right font-medium text-on-surface">Mumbai (7.1 × CGPA) + 11</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {[
                ["5.0", "47.50%", "50.00%", "42.50%", "46.50%"],
                ["5.5", "52.25%", "55.00%", "47.50%", "50.05%"],
                ["6.0", "57.00%", "60.00%", "52.50%", "53.60%"],
                ["6.5", "61.75%", "65.00%", "57.50%", "57.15%"],
                ["7.0", "66.50%", "70.00%", "62.50%", "60.70%"],
                ["7.5", "71.25%", "75.00%", "67.50%", "64.25%"],
                ["8.0", "76.00%", "80.00%", "72.50%", "67.80%"],
                ["8.2", "77.90%", "82.00%", "74.50%", "69.22%"],
                ["8.5", "80.75%", "85.00%", "77.50%", "71.35%"],
                ["8.8", "83.60%", "88.00%", "80.50%", "73.48%"],
                ["9.0", "85.50%", "90.00%", "82.50%", "74.90%"],
                ["9.2", "87.40%", "92.00%", "84.50%", "76.32%"],
                ["9.5", "90.25%", "95.00%", "87.50%", "78.45%"],
                ["9.8", "93.10%", "98.00%", "90.50%", "80.58%"],
                ["10.0", "95.00%", "100.00%", "92.50%", "82.00%"],
              ].map(([cgpa, cbse, ten, vtu, mumbai]) => (
                <tr key={cgpa}>
                  <td className="px-6 py-3 font-medium text-on-surface">{cgpa}</td>
                  <td className="px-6 py-3 text-right font-mono text-on-surface-variant">{cbse}</td>
                  <td className="px-6 py-3 text-right font-mono text-on-surface-variant">{ten}</td>
                  <td className="px-6 py-3 text-right font-mono text-on-surface-variant">{vtu}</td>
                  <td className="px-6 py-3 text-right font-mono text-on-surface-variant">{mumbai}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="px-6 py-4 font-body-sm text-body-sm text-on-surface-variant">
          Every value is computed with the formula in its column heading. All results are estimates —
          your institution&apos;s rule wins.
        </p>
      </div>
    </div>
  );
}

function WordPanel() {
  const [text, setText] = useState("");
  const [notice, setNotice] = useState("");
  const stats = wordStats(text);
  const paste = async () => {
    try {
      const value = await navigator.clipboard.readText();
      setText(value);
      setNotice("");
    } catch {
      setNotice("Could not read the clipboard. Paste with Ctrl+V (Cmd+V on Mac).");
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice("Copied to clipboard.");
    } catch {
      setNotice("Could not copy. Select the text and press Ctrl+C (Cmd+C on Mac).");
    }
  };
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ["Words", String(stats.words), "total"],
          ["Chars (All)", String(stats.characters), "With spaces"],
          ["Chars (Dense)", String(stats.charactersWithoutSpaces), "No whitespace"],
          ["Sentences", String(stats.sentences), "Approx. count"],
          ["Paragraphs", String(stats.paragraphs), "Blank-line blocks"],
          ["Lines", String(stats.lines), "Newline count"],
          ["Reading Time", stats.readingTime, "At 200 wpm"],
        ].map(([label, value, sub]) => (
          <div key={label} className="rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-card">
            <p className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{label}</p>
            <p className="mt-1 font-display font-headline-md text-headline-md text-on-surface tabular-nums">{value}</p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{sub}</p>
          </div>
        ))}
      </div>
      <div className="rounded-xl bg-surface-container-lowest p-4 shadow-card md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-2 font-display font-headline-sm text-headline-sm text-on-surface">
            <Icon name="edit_note" className="h-5 w-5 text-primary" />
            Text Editor
          </span>
          <span className="flex items-center gap-2">
            <button type="button" onClick={paste} className={secondaryButtonClass}>
              <Icon name="content_paste" className="h-4 w-4" />
              Paste
            </button>
            <button type="button" onClick={copy} disabled={!text} className={secondaryButtonClass}>
              <MorphIcon from="content_copy" to="check" morphed={notice === "Copied to clipboard."} className="h-4 w-4" />
              Copy
            </button>
            <button type="button" onClick={() => setText("")} className={secondaryButtonClass}>
              <Icon name="delete_sweep" className="h-4 w-4" />
              Clear
            </button>
          </span>
        </div>
        <label htmlFor="word-input" className="sr-only">
          Text
        </label>
        <textarea id="word-input" value={text} onChange={(event) => setText(event.target.value)} rows={8} placeholder="Type or paste your text here…" className={`${inputClass} mt-4`} />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-body-sm text-body-sm text-on-surface-variant">
          <span>Live synchronized engine • {stats.characters.toLocaleString()} characters • Reading time assumes 200 words per minute.</span>
          {notice ? (
            <span role="status" className="text-on-surface">
              {notice}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function SpeechPanel() {
  const [text, setText] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voice, setVoice] = useState("");
  const [rate, setRate] = useState("1");
  const [status, setStatus] = useState("Loading voices…");
  const chunksRef = useRef<string[]>([]);
  const indexRef = useRef(0);
  const errorRef = useRef(false);
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setStatus("Your browser does not support text to speech. Try Chrome, Edge or Safari.");
      return;
    }
    const load = () => {
      const next = window.speechSynthesis.getVoices();
      setVoices(next);
      setVoice((current) => current || next[0]?.name || "");
      setStatus(next.length ? "Ready" : "Your browser does not support text to speech. Try Chrome, Edge or Safari.");
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", load);
  }, []);
  const speakNext = () => {
    if (indexRef.current >= chunksRef.current.length) {
      setStatus(errorRef.current ? "Finished with errors" : "Finished");
      return;
    }
    const utterance = new SpeechSynthesisUtterance(chunksRef.current[indexRef.current]);
    utterance.voice = voices.find((item) => item.name === voice) ?? null;
    utterance.rate = Number(rate);
    utterance.onend = () => {
      indexRef.current += 1;
      speakNext();
    };
    utterance.onerror = () => {
      errorRef.current = true;
      indexRef.current += 1;
      speakNext();
    };
    window.speechSynthesis.speak(utterance);
  };
  const play = () => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    chunksRef.current = chunkText(text);
    indexRef.current = 0;
    errorRef.current = false;
    setStatus("Speaking");
    speakNext();
  };
  const speechAction = (action: "pause" | "resume" | "stop") => {
    if (!("speechSynthesis" in window)) return;
    if (action === "pause") window.speechSynthesis.pause();
    if (action === "resume") window.speechSynthesis.resume();
    if (action === "stop") {
      window.speechSynthesis.cancel();
      setStatus("Stopped");
    }
  };
  const paste = async () => {
    try {
      setText(await navigator.clipboard.readText());
    } catch {
      setStatus("Could not read the clipboard. Paste with Ctrl+V (Cmd+V on Mac).");
    }
  };
  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card lg:col-span-7">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 font-display font-headline-sm text-headline-sm text-on-surface">
            <Icon name="notes" className="h-5 w-5 text-primary" />
            Text to Speak
          </span>
          <span className="font-code-data text-code-data text-on-surface-variant">
            {text.length} / 10,000 chars
          </span>
        </div>
        <label className="sr-only" htmlFor="tts-text">
          Text
        </label>
        <textarea id="tts-text" maxLength={10000} rows={8} value={text} onChange={(event) => setText(event.target.value)} placeholder="Type or paste text to hear it read aloud…" className={inputClass} />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={paste} className={secondaryButtonClass}>
            <Icon name="content_paste" className="h-4 w-4" />
            Paste
          </button>
          <button type="button" onClick={() => setText("")} className={secondaryButtonClass}>
            <Icon name="delete_sweep" className="h-4 w-4" />
            Clear
          </button>
        </div>
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          Speech uses your browser&apos;s built-in speechSynthesis API. No audio download in v1. Some browser voices may send text to the browser vendor&apos;s servers.
        </p>
      </div>
      <div className="space-y-4 lg:col-span-5">
        <div className="rounded-xl bg-surface-container-lowest p-6 shadow-card">
          <h2 className="flex items-center gap-2 font-display font-headline-sm text-headline-sm text-on-surface">
            <Icon name="tune" className="h-5 w-5 text-primary" />
            Voice &amp; Speed
          </h2>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="tts-voice" className={labelClass}>
                Voice
              </label>
              <select id="tts-voice" value={voice} onChange={(event) => setVoice(event.target.value)} className={inputClass}>
                {voices.map((item) => (
                  <option key={item.name} value={item.name}>
                    {item.name} {item.localService ? "" : "(online)"}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="tts-rate" className={labelClass}>
                Speed ({rate}×)
              </label>
              <input id="tts-rate" type="range" min="0.5" max="2" step="0.1" value={rate} onChange={(event) => setRate(event.target.value)} className="mt-3 h-2 w-full cursor-pointer accent-primary-container" />
              <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant">
                <span>0.5×</span>
                <span>2×</span>
              </div>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" className={buttonClass} disabled={!text || !voices.length} onClick={play}>
              <Icon name="play_arrow" className="h-4 w-4" />
              Speak Now
            </button>
            <button type="button" className={secondaryButtonClass} onClick={() => speechAction("pause")}>
              <Icon name="pause" className="h-4 w-4" />
              Pause
            </button>
            <button type="button" className={secondaryButtonClass} onClick={() => speechAction("resume")}>
              <Icon name="play_arrow" className="h-4 w-4" />
              Resume
            </button>
            <button type="button" className={secondaryButtonClass} onClick={() => speechAction("stop")}>
              <Icon name="stop" className="h-4 w-4" />
              Stop
            </button>
          </div>
          <p className="mt-4 flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant" aria-live="polite">
            <Icon name="volume_up" className="h-4 w-4 text-secondary" />
            {status}
          </p>
        </div>
      </div>
    </div>
  );
}

const styles: Style[] = ["Bold", "Italic", "Bold Italic", "Script", "Bold Script", "Fraktur", "Bold Fraktur", "Double-struck", "Monospace", "Circled", "Small Caps", "Sans-Serif Bold", "Sans-Serif Italic", "Sans-Serif Bold Italic", "Fullwidth", "Squared", "Parenthesized", "Negative Squared", "Upside-Down", "Strikethrough", "Underline", "Spaced Out", "Superscript", "Subscript", "Sans-Serif", "Negative Circled", "Braille", "Leet", "Vaporwave", "Brackets", "Double Brackets", "Stars", "Hearts", "Sparkles", "Fancy Brackets", "Arrows", "Waves"];

function FancyPanel() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState("");
  const copy = async (value: string, style: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(style);
      window.setTimeout(() => setCopied(""), 2000);
    } catch {
      setCopied("error");
    }
  };
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-surface-container-lowest p-6 shadow-card">
        <div className="flex items-center justify-between">
          <label htmlFor="fancy-input" className="font-display font-headline-sm text-headline-sm text-on-surface">
            Source Input
          </label>
          <span className="font-code-data text-code-data text-on-surface-variant">
            {text.length} Chars • {words} Words
          </span>
        </div>
        <input
          id="fancy-input"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Type something to style…"
          className={`${inputClass} mt-3`}
        />
        <p className="mt-2 font-body-sm text-body-sm text-on-surface-variant">
          {styles.length} styles • Encoding: UTF-8 • Characters without a mapping pass through unchanged.
        </p>
      </div>
      <div className="rounded-xl bg-surface-container-lowest p-4 shadow-card md:p-6">
        <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">Transformed Unicode Formats</h2>
        <p className="mt-1 font-body-sm text-body-sm text-on-surface-variant">Click Copy to populate the system clipboard.</p>
        <div className="mt-4 space-y-2">
          {styles.map((style) => {
            const output = text ? styleText(text, style) : "Your styled text appears here";
            return (
              <div key={style} className="flex flex-wrap items-center gap-3 rounded-xl border border-outline-variant/60 bg-surface-container-low/50 p-3">
                <span className="w-32 shrink-0 font-label-md text-label-md text-on-surface">{style}</span>
                <span className="min-w-0 flex-1 break-words font-body-md text-body-md text-on-surface">{output}</span>
                <button type="button" className={secondaryButtonClass} onClick={() => copy(output, style)} disabled={!text}>
                  <MorphIcon from="content_copy" to="check" morphed={copied === style} className="h-4 w-4" />
                  {copied === style ? "Copied" : "Copy"}
                </button>
              </div>
            );
          })}
        </div>
        <p aria-live="polite" className="mt-4 font-body-sm text-body-sm text-on-surface-variant">
          {copied === "error"
            ? "Could not copy. Select the text and press Ctrl+C (Cmd+C on Mac)."
            : copied
              ? `${copied} copied.`
              : "Styled text may not display on every device and can be read poorly by screen readers."}
        </p>
      </div>
    </div>
  );
}

function Base64Panel() {
  const [mode, setMode] = useState("Encode");
  const [alphabet, setAlphabet] = useState<"standard" | "urlSafe">("standard");
  const [input, setInput] = useState("");
  const [fileBase64, setFileBase64] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [fileMime, setFileMime] = useState("");
  const [asDataUrl, setAsDataUrl] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const result = input ? (mode === "Encode" ? encodeB64(input, { urlSafe: alphabet === "urlSafe" }) : decodeB64(input)) : "";
  const textOutput = typeof result === "string" ? result : "";
  const output = mode === "Encode" && fileBase64 ? (asDataUrl && fileMime ? `data:${fileMime};base64,${fileBase64}` : fileBase64) : textOutput;
  const onFile = async (file: File | undefined) => {
    if (!file) return;
    const bytes = new Uint8Array(await file.arrayBuffer());
    setFileBase64(encodeBytesToBase64(bytes));
    setFileName(file.name);
    setFileSize(file.size);
    setFileMime(file.type);
  };
  const error = typeof result === "string" ? undefined : result.error;
  const inputBytes = new TextEncoder().encode(input).length;
  const outputBytes = new TextEncoder().encode(output).length;
  const paste = async () => {
    try {
      setInput(await navigator.clipboard.readText());
    } catch {
      setCopyFailed(true);
    }
  };
  const copyOutput = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setCopyFailed(false);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyFailed(true);
    }
  };
  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented value={mode} options={["Encode", "Decode"]} onChange={setMode} ariaLabel="Mode" />
          <span className="flex items-center gap-1.5 rounded-full bg-primary-fixed px-2.5 py-1 font-label-sm text-label-sm text-on-primary-fixed">
            <Icon name="verified" className="h-3.5 w-3.5" />
            RFC 4648
          </span>
        </div>
        {mode === "Encode" ? (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setAlphabet("standard")} className={alphabet === "standard" ? buttonClass : secondaryButtonClass}>
              Standard
            </button>
            <button type="button" onClick={() => setAlphabet("urlSafe")} className={alphabet === "urlSafe" ? buttonClass : secondaryButtonClass}>
              URL-safe
            </button>
          </div>
        ) : null}
        <div>
          <label htmlFor="b64-input" className={labelClass}>
            Source Text / Payload
          </label>
          <textarea id="b64-input" rows={7} value={input} onChange={(event) => setInput(event.target.value)} placeholder={mode === "Encode" ? "Enter text to encode…" : "Enter Base64 to decode…"} className={inputClass} />
          <p className="mt-2 font-code-data text-code-data text-on-surface-variant">
            {input.length} chars • {inputBytes} bytes (UTF-8)
          </p>
        </div>
        {mode === "Encode" ? (
          <div>
            <label htmlFor="b64-file" className={labelClass}>Or encode a file</label>
            <input id="b64-file" type="file" onChange={(event) => void onFile(event.target.files?.[0])} className={inputClass} />
            {fileName ? <p className="mt-2 font-body-sm text-body-sm text-on-surface-variant">{fileName} • {fileSize} bytes{fileSize > 5 * 1024 * 1024 ? " — files over 5 MB produce very long Base64 output that can be unwieldy to copy or embed." : ""}</p> : null}
            <label className="mt-2 flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant">
              <input type="checkbox" checked={asDataUrl} onChange={(event) => setAsDataUrl(event.target.checked)} />
              Include data-URL prefix (for embedding images in HTML/CSS)
            </label>
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={paste} className={secondaryButtonClass}>
            <Icon name="content_paste" className="h-4 w-4" />
            Paste
          </button>
          <button type="button" onClick={() => { setInput(""); setFileBase64(""); setFileName(""); setFileSize(0); setFileMime(""); }} className={secondaryButtonClass}>
            <Icon name="delete_sweep" className="h-4 w-4" />
            Clear
          </button>
        </div>
        <p className="font-body-sm text-body-sm text-on-surface-variant">Base64 is encoding, not encryption. Anyone who receives the output can decode it.</p>
      </div>
      <div aria-live="polite" className="rounded-xl bg-surface-container-lowest p-6 shadow-card lg:col-span-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-headline-sm text-headline-sm text-on-surface">RFC 4648 Output</h2>
          <span className="font-code-data text-code-data text-on-surface-variant">
            {outputBytes} bytes{inputBytes > 0 && output ? ` • +${Math.round(((outputBytes - inputBytes) / inputBytes) * 100)}%` : ""}
          </span>
        </div>
        {error ? (
          <p role="alert" className="mt-4 font-body-md text-body-md font-medium text-error">
            {error}
          </p>
        ) : (
          <>
            <p className="mt-4 break-words font-mono text-sm leading-relaxed text-on-surface">{output || "Output appears here"}</p>
            <button type="button" className={`${secondaryButtonClass} mt-4`} disabled={!output} onClick={copyOutput}>
              <MorphIcon from="content_copy" to="check" morphed={copied} className="h-4 w-4" />
              {copied ? "Copied" : "Copy Base64"}
            </button>
            {copyFailed ? <p className="mt-2 font-body-sm text-body-sm text-error">Could not copy. Select the text and press Ctrl+C (Cmd+C on Mac).</p> : null}
          </>
        )}
      </div>
    </div>
  );
}

function InvoicePanel() {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [issueDate, setIssueDate] = useState(today);
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<InvoiceItem[]>([{ description: "", quantity: 0, unitPrice: 0 }]);
  const [tax, setTax] = useState("0");
  const [currency, setCurrency] = useState("INR");
  const totals = invoiceTotals(items, Number(tax));
  const totalsError = totals && "error" in totals ? totals.error : null;
  const validTotals = totals && !("error" in totals) ? totals : null;
  const format = numberFormat(currency === "USD" ? "en-US" : "en-IN", currency);
  const formatDate = (value: string) => {
    if (!value) return "";
    const [y, m, d] = value.split("-").map(Number);
    if (!y || !m || !d) return value;
    return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(y, m - 1, d));
  };
  const update = (index: number, field: keyof InvoiceItem, value: string) =>
    setItems((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, [field]: field === "description" ? value : Number(value) } : item)));
  const usedItems = items.filter((item) => item.description.trim() || item.quantity || item.unitPrice);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      <div className="space-y-5 rounded-xl bg-surface-container-lowest p-6 shadow-card lg:col-span-7">
        <h2 className="flex items-center gap-2 font-display font-headline-sm text-headline-sm text-on-surface">
          <Icon name="briefcase" className="h-5 w-5 text-primary" />
          Invoice Details
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="inv-from" className={labelClass}>
              From
            </label>
            <input id="inv-from" value={from} onChange={(event) => setFrom(event.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="inv-to" className={labelClass}>
              To
            </label>
            <input id="inv-to" value={to} onChange={(event) => setTo(event.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="inv-number" className={labelClass}>
              Invoice number
            </label>
            <input id="inv-number" value={invoiceNumber} onChange={(event) => setInvoiceNumber(event.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="inv-currency" className={labelClass}>
              Currency
            </label>
            <select id="inv-currency" value={currency} onChange={(event) => setCurrency(event.target.value)} className={inputClass}>
              <option value="INR">₹ INR</option>
              <option value="USD">$ USD</option>
            </select>
          </div>
          <div>
            <label htmlFor="inv-issue" className={labelClass}>
              Issue date
            </label>
            <input id="inv-issue" type="date" value={issueDate} onChange={(event) => setIssueDate(event.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="inv-due" className={labelClass}>
              Due date (optional)
            </label>
            <input id="inv-due" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="inv-tax" className={labelClass}>
              Tax rate (%)
            </label>
            <input id="inv-tax" type="number" min="0" max="100" step="0.01" value={tax} onChange={(event) => setTax(event.target.value)} className={inputClass} />
          </div>
        </div>
        <div>
          <label htmlFor="inv-notes" className={labelClass}>
            Notes
          </label>
          <textarea id="inv-notes" value={notes} onChange={(event) => setNotes(event.target.value)} rows={2} className={inputClass} />
        </div>
        <div>
          <h3 className="font-display font-headline-sm text-headline-sm text-on-surface">Line Items &amp; Services</h3>
          <div className="mt-3 space-y-3">
            {items.map((item, index) => (
              <div key={index} className="grid gap-3 rounded-xl border border-outline-variant/60 p-3 md:grid-cols-[1fr_110px_130px_auto]">
                <div>
                  <label htmlFor={`inv-desc-${index}`} className={labelClass}>
                    Description
                  </label>
                  <input id={`inv-desc-${index}`} value={item.description} onChange={(event) => update(index, "description", event.target.value)} className={inputClass} />
                </div>
                <div>
                  <label htmlFor={`inv-qty-${index}`} className={labelClass}>
                    Quantity
                  </label>
                  <input id={`inv-qty-${index}`} type="number" min="0" step="0.01" value={item.quantity || ""} onChange={(event) => update(index, "quantity", event.target.value)} className={inputClass} />
                </div>
                <div>
                  <label htmlFor={`inv-price-${index}`} className={labelClass}>
                    Unit price
                  </label>
                  <input id={`inv-price-${index}`} type="number" min="0" step="0.01" value={item.unitPrice || ""} onChange={(event) => update(index, "unitPrice", event.target.value)} className={inputClass} />
                </div>
                <button type="button" className={`${secondaryButtonClass} self-end`} disabled={items.length === 1} onClick={() => setItems(items.filter((_, itemIndex) => itemIndex !== index))}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" className={secondaryButtonClass} disabled={items.length >= 50} onClick={() => setItems([...items, { description: "", quantity: 0, unitPrice: 0 }])}>
            <Icon name="add_circle" className="h-4 w-4" />
            Add item
          </button>
          <button type="button" className={buttonClass} onClick={() => window.print()}>
            <Icon name="print" className="h-4 w-4" />
            Print / Save as PDF
          </button>
        </div>
        <p className="font-body-sm text-body-sm text-on-surface-variant">Refreshing clears this form. The printed invoice has no watermark.</p>
      </div>

      {/* Live preview (print area) */}
      <div className="lg:col-span-5 lg:sticky lg:top-32">
        <div className="print-area rounded-xl bg-surface-container-lowest p-6 shadow-card" aria-live="polite">
          <div className="flex items-start justify-between border-b border-outline-variant/60 pb-4">
            <div>
              <p className="font-display font-headline-md text-headline-md text-on-surface">Invoice</p>
              <p className="font-code-data text-code-data text-on-surface-variant">#{invoiceNumber || "draft"}</p>
            </div>
            <p className="rounded-full bg-primary-fixed px-2.5 py-1 font-label-sm text-label-sm text-on-primary-fixed">Draft</p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 font-body-sm text-body-sm">
            <div>
              <p className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">From</p>
              <p className="mt-1 text-on-surface">{from || "—"}</p>
            </div>
            <div>
              <p className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Bill To</p>
              <p className="mt-1 text-on-surface">{to || "—"}</p>
            </div>
            <div>
              <p className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Issued</p>
              <p className="mt-1 text-on-surface">{formatDate(issueDate)}</p>
            </div>
            <div>
              <p className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Due</p>
              <p className="mt-1 text-on-surface">{dueDate ? formatDate(dueDate) : "—"}</p>
            </div>
          </div>
          <table className="mt-5 w-full text-left font-body-sm text-body-sm">
            <thead>
              <tr className="border-b border-outline-variant/60 font-label-sm text-label-sm text-on-surface-variant">
                <th className="py-2 pr-2 font-semibold">Item</th>
                <th className="py-2 pr-2 text-right font-semibold">Qty</th>
                <th className="py-2 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              {usedItems.length ? (
                usedItems.map((item, index) => (
                  <tr key={index} className="border-b border-outline-variant/40">
                    <td className="py-2 pr-2 text-on-surface">{item.description || "Untitled item"}</td>
                    <td className="py-2 pr-2 text-right tabular-nums text-on-surface-variant">{item.quantity}</td>
                    <td className="py-2 text-right font-mono tabular-nums text-on-surface">{format.format(item.quantity * item.unitPrice)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="py-4 text-center text-on-surface-variant">
                    Add at least one item.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          {totalsError ? (
            <p role="alert" className="mt-4 font-body-sm text-body-sm font-medium text-error">
              {totalsError}
            </p>
          ) : (
            <div className="mt-4 space-y-1.5 font-body-md text-body-md text-on-surface">
              <p className="flex justify-between">
                <span className="text-on-surface-variant">Subtotal</span>
                <span className="font-mono tabular-nums">{format.format(validTotals!.subtotal / 100)}</span>
              </p>
              <p className="flex justify-between">
                <span className="text-on-surface-variant">Tax ({tax || 0}%)</span>
                <span className="font-mono tabular-nums">{format.format(validTotals!.tax / 100)}</span>
              </p>
              <p className="flex justify-between border-t border-outline-variant/60 pt-2 font-display font-headline-sm text-headline-sm">
                <span>Total</span>
                <span className="font-mono tabular-nums">{format.format(validTotals!.total / 100)}</span>
              </p>
            </div>
          )}
          {notes ? <p className="mt-4 border-t border-outline-variant/60 pt-3 font-body-sm text-body-sm text-on-surface-variant">{notes}</p> : null}
        </div>
      </div>
    </div>
  );
}

function FakePanel() {
  const [name, setName] = useState("");
  const [messages, setMessages] = useState<FakeMessage[]>([]);
  const [text, setText] = useState("");
  const [side, setSide] = useState<FakeMessage["side"]>("received");
  const [error, setError] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const add = () => {
    const next = { side, text };
    const nextError = validateMessage(next);
    if (nextError) {
      setError(nextError);
      return;
    }
    setMessages([...messages, next]);
    setText("");
    setError("");
  };
  const exportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const wrap = (value: string, maxWidth: number): string[] => {
      const lines: string[] = [];
      let line = "";
      const flush = () => {
        if (line) {
          lines.push(line);
          line = "";
        }
      };
      for (const word of value.split(/\s+/)) {
        if (context.measureText(word).width > maxWidth) {
          flush();
          let rest = word;
          while (rest) {
            let cut = 1;
            while (cut < rest.length && context.measureText(rest.slice(0, cut + 1)).width <= maxWidth) cut += 1;
            lines.push(rest.slice(0, cut));
            rest = rest.slice(cut);
          }
          continue;
        }
        const test = line ? `${line} ${word}` : word;
        if (context.measureText(test).width <= maxWidth) line = test;
        else {
          flush();
          line = word;
        }
      }
      flush();
      return lines;
    };
    context.font = "16px system-ui";
    const boxes = messages.map((message) => {
      const lines = wrap(message.text, 372);
      return { message, lines, height: lines.length * 22 + 20 };
    });
    canvas.width = 720;
    canvas.height = Math.max(220, 100 + boxes.reduce((sum, box) => sum + box.height + 18, 0));
    context.fillStyle = "#f4f6fc";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#0f172a";
    context.font = "600 20px system-ui";
    context.fillText(name || "Chat mockup", 24, 36);
    context.font = "16px system-ui";
    let y = 70;
    for (const box of boxes) {
      const x = box.message.side === "sent" ? 300 : 24;
      context.fillStyle = box.message.side === "sent" ? "#e2dfff" : "#ffffff";
      context.fillRect(x, y, 396, box.height);
      context.fillStyle = "#0f172a";
      box.lines.forEach((lineText, lineIndex) => {
        context.fillText(lineText, x + 12, y + 26 + lineIndex * 22);
      });
      y += box.height + 18;
    }
    const link = document.createElement("a");
    link.download = "fake-chat.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
  return (
    <div className="grid items-start gap-6 md:grid-cols-2">
      <div className="space-y-4 rounded-xl bg-surface-container-lowest p-6 shadow-card">
        <h2 className="flex items-center gap-2 font-display font-headline-sm text-headline-sm text-on-surface">
          <Icon name="chat_bubble" className="h-5 w-5 text-primary" />
          Message Composer
        </h2>
        <div>
          <label htmlFor="fake-name" className={labelClass}>
            Contact name
          </label>
          <input id="fake-name" value={name} onChange={(event) => setName(event.target.value)} className={inputClass} />
        </div>
        <Segmented value={side} options={["received", "sent"]} onChange={(value) => setSide(value as FakeMessage["side"])} ariaLabel="Message side" />
        <div>
          <label htmlFor="fake-text" className={labelClass}>
            Message ({text.length}/500)
          </label>
          <textarea id="fake-text" maxLength={500} rows={3} value={text} onChange={(event) => setText(event.target.value)} className={inputClass} />
        </div>
        {error ? (
          <p role="alert" className="font-body-sm text-body-sm font-medium text-error">
            {error}
          </p>
        ) : null}
        <button type="button" className={buttonClass} disabled={!canAddMessage(messages)} onClick={add}>
          <Icon name="add_circle" className="h-4 w-4" />
          Add message
        </button>
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          Label fictional conversations clearly when context could be misunderstood. Never present a mockup as evidence of a real exchange.
        </p>
      </div>
      <div className="rounded-xl bg-surface-container-lowest p-4 shadow-card">
        <div className="rounded-xl bg-canvas p-4">
          <p className="text-center font-display font-headline-sm text-headline-sm text-on-surface">{name || "Chat mockup"}</p>
          {messages.length ? (
            <div className="mt-4 space-y-3">
              {messages.map((message, index) => (
                <div key={index} className={`flex ${message.side === "sent" ? "justify-end" : "justify-start"}`}>
                  <span className={`max-w-[85%] break-words rounded-xl px-3 py-2 shadow-sm font-body-md text-body-md ${message.side === "sent" ? "bg-primary-fixed text-on-surface" : "bg-white text-on-surface"}`}>
                    {message.text}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-8 text-center font-body-sm text-body-sm text-on-surface-variant">Add a message to see the preview.</p>
          )}
        </div>
        <button type="button" className={`${buttonClass} mt-4 w-full`} disabled={!messages.length} onClick={exportPng}>
          <Icon name="download" className="h-4 w-4" />
          Export PNG
        </button>
      </div>
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
    </div>
  );
}

const SAMPLE_IMAGES = [
  {
    name: "Red Sneaker",
    url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'><rect width='400' height='300' fill='%23ffffff'/><path d='M60 220 Q120 120 220 130 Q310 140 340 180 Q320 230 250 230 Q170 230 60 220 Z' fill='%23ef4444'/><circle cx='180' cy='180' r='20' fill='%23111827'/><rect x='80' y='210' width='240' height='20' rx='10' fill='%230f172a'/><text x='130' y='270' font-size='16' font-weight='bold' font-family='sans-serif' fill='%2394a3b8'>Sample Sneaker</text></svg>",
  },
  {
    name: "Person Portrait",
    url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'><rect width='400' height='300' fill='%2338bdf8'/><circle cx='200' cy='120' r='55' fill='%23fbcfe8'/><path d='M110 270 C120 185 280 185 290 270 Z' fill='%231e293b'/><circle cx='180' cy='115' r='6' fill='%230f172a'/><circle cx='220' cy='115' r='6' fill='%230f172a'/><path d='M190 140 Q200 150 210 140' stroke='%230f172a' stroke-width='3' fill='none'/><text x='135' y='285' font-size='14' font-weight='bold' font-family='sans-serif' fill='%23ffffff'>Sample Portrait</text></svg>",
  },
  {
    name: "Camera Gadget",
    url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'><rect width='400' height='300' fill='%23f8fafc'/><rect x='100' y='100' width='200' height='130' rx='20' fill='%23334155'/><circle cx='200' cy='165' r='45' fill='%230284c7'/><circle cx='200' cy='165' r='25' fill='%230f172a'/><rect x='130' y='80' width='40' height='20' rx='5' fill='%2364748b'/><text x='140' y='265' font-size='14' font-weight='bold' font-family='sans-serif' fill='%2364748b'>Sample Camera</text></svg>",
  },
];

function RemoveBackgroundPanel() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [targetColor, setTargetColor] = useState<string>("#ffffff");
  const [tolerance, setTolerance] = useState<number>(20);
  const [feather, setFeather] = useState<number>(10);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("image");
  const [bgChoice, setBgChoice] = useState<"transparent" | "white" | "black" | "custom">("transparent");
  const [customBgColor, setCustomBgColor] = useState<string>("#3b82f6");
  const [sliderPos, setSliderPos] = useState<number>(50);
  const [viewMode, setViewMode] = useState<"slider" | "side">("slider");
  const [engineMode, setEngineMode] = useState<"ai" | "chroma">("ai");
  const [aiProgress, setAiProgress] = useState<RemoveBackgroundAIProgress | null>(null);
  const [aiStatusMessage, setAiStatusMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [aiBlob, setAiBlob] = useState<Blob | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const originalImageRef = useRef<HTMLImageElement | null>(null);
  const currentFileBlobRef = useRef<Blob | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const processedUrlRef = useRef<string | null>(null);
  const imageSrcRef = useRef<string | null>(null);
  const chromaRunRef = useRef(0);

  // Swap a displayed URL, revoking the previous object URL so memory is freed.
  const setProcessedUrlSafe = useCallback((url: string | null) => {
    revokeIfBlob(processedUrlRef.current);
    processedUrlRef.current = url;
    setProcessedUrl(url);
  }, []);
  const setImageSrcSafe = useCallback((url: string | null) => {
    revokeIfBlob(imageSrcRef.current);
    imageSrcRef.current = url;
    setImageSrc(url);
  }, []);

  // Free object URLs when the panel unmounts.
  useEffect(() => {
    return () => {
      revokeIfBlob(processedUrlRef.current);
      revokeIfBlob(imageSrcRef.current);
    };
  }, []);

  // Decode + downscale any source image to the on-device processing cap,
  // then wire it into the panel. Full-res phone photos are the crash:
  // BiRefNet plus full-res canvas copies blow the tab's memory on mobile.
  const prepareImage = useCallback(
    async (blob: Blob, name: string) => {
      setErrorMessage(null);
      setAiProgress(null);
      setProcessedUrlSafe(null);
      setAiBlob(null);
      setIsProcessing(true);
      setAiStatusMessage("Preparing image…");
      try {
        const maxEdge = getProcessingMaxEdge();
        const { width, height, blob: ready } = await decodeDownscaled(blob, maxEdge);
        currentFileBlobRef.current = ready;
        setFileName(name);
        const previewUrl = URL.createObjectURL(ready);
        setImageSrcSafe(previewUrl);
        const img = await loadImageElement(previewUrl);
        originalImageRef.current = img;
        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = width;
        tempCanvas.height = height;
        const ctx = tempCanvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const imgData = ctx.getImageData(0, 0, width, height);
          const detected = detectCornerColor(imgData);
          setTargetColor(rgbToHex(detected.r, detected.g, detected.b));
        }
      } catch {
        setErrorMessage("Could not read that image. Try a JPG, PNG or WEBP photo under 25 MB.");
      } finally {
        setIsProcessing(false);
        setAiStatusMessage("");
      }
    },
    [setImageSrcSafe, setProcessedUrlSafe]
  );

  const loadSample = async (sampleUrl: string, sampleName: string) => {
    try {
      const res = await fetch(sampleUrl);
      const blob = await res.blob();
      await prepareImage(blob, sampleName.toLowerCase().replace(/\s+/g, "-"));
    } catch {
      setErrorMessage("Could not load that sample. Try uploading your own image.");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // File validation: JPG, JPEG, PNG, WEBP, up to 25MB
    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (!validTypes.includes(file.type) && !/\.(jpe?g|png|webp)$/i.test(file.name)) {
      setErrorMessage("Please upload a valid image file (JPG, PNG, or WEBP).");
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setErrorMessage("Image is too large (over the 25 MB limit). Please choose a smaller photo.");
      return;
    }

    void prepareImage(file, file.name.replace(/\.[^/.]+$/, ""));
  };

  // Run AI background removal via @bg0/browser
  const runAiRemoval = async () => {
    if (!currentFileBlobRef.current && !imageSrc) return;

    setIsProcessing(true);
    setErrorMessage(null);
    setAiStatusMessage("Initializing on-device AI...");
    abortControllerRef.current?.abort();
    const ac = new AbortController();
    abortControllerRef.current = ac;

    try {
      let blob = currentFileBlobRef.current;
      if (!blob && imageSrc) {
        const res = await fetch(imageSrc);
        blob = await res.blob();
        currentFileBlobRef.current = blob;
      }
      if (!blob) throw new Error("No image data available");

      const result = await removeBackgroundAI(blob, {
        quality: isLowPowerDevice() ? "fast" : "quality",
        signal: ac.signal,
        onProgress: (prog) => {
          setAiProgress(prog);
          setAiStatusMessage(prog.message || `${Math.round(prog.progress * 100)}% complete`);
        },
      });

      setAiBlob(result.blob);
      applyBackdrop(result.blob);
      setIsProcessing(false);
      setAiStatusMessage(`Completed with ${result.provider.toUpperCase()} in ${(result.durationMs / 1000).toFixed(1)}s`);
    } catch (err: unknown) {
      if (ac.signal.aborted) {
        setAiStatusMessage("Cancelled");
        setIsProcessing(false);
        return;
      }
      const msg = err instanceof Error ? err.message : String(err);
      console.warn("AI removal failed, switching to high-accuracy color keying:", msg);
      setErrorMessage(`On-device AI notice: ${msg}. Switching to instant edge keying mode.`);
      setEngineMode("chroma");
      setIsProcessing(false);
    }
  };

  const applyBackdrop = useCallback(
    (cutoutBlob: Blob) => {
      if (bgChoice === "transparent") {
        setProcessedUrlSafe(URL.createObjectURL(cutoutBlob));
        return;
      }
      const srcUrl = URL.createObjectURL(cutoutBlob);
      void loadImageElement(srcUrl)
        .then((img) => {
          const canvas = document.createElement("canvas");
          canvas.width = img.naturalWidth || img.width;
          canvas.height = img.naturalHeight || img.height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            setProcessedUrlSafe(srcUrl);
            return;
          }
          ctx.fillStyle =
            bgChoice === "white" ? "#ffffff" : bgChoice === "black" ? "#000000" : customBgColor;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
          canvas.toBlob((out) => {
            if (out) {
              URL.revokeObjectURL(srcUrl);
              setProcessedUrlSafe(URL.createObjectURL(out));
            } else {
              setProcessedUrlSafe(srcUrl);
            }
          }, "image/png");
        })
        .catch(() => {
          setProcessedUrlSafe(srcUrl);
        });
    },
    [bgChoice, customBgColor, setProcessedUrlSafe]
  );

  // Re-apply backdrop whenever bgChoice or customBgColor changes on existing AI cutout
  useEffect(() => {
    if (engineMode === "ai" && aiBlob) {
      applyBackdrop(aiBlob);
    }
  }, [applyBackdrop, aiBlob, engineMode]);

  // Chroma keying fallback / manual adjustment pipeline
  useEffect(() => {
    if (engineMode !== "chroma") return;
    if (!originalImageRef.current || !imageSrc) return;

    setIsProcessing(true);
    const runId = ++chromaRunRef.current;
    const timer = setTimeout(() => {
      const img = originalImageRef.current;
      if (!img) {
        setIsProcessing(false);
        return;
      }

      const canvas = canvasRef.current || document.createElement("canvas");
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setIsProcessing(false);
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);

      const rgb = hexToRgb(targetColor) || { r: 255, g: 255, b: 255 };
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      processImageBackground(imgData, {
        targetColor: rgb,
        tolerance,
        feather,
      });

      if (bgChoice === "transparent") {
        ctx.putImageData(imgData, 0, 0);
      } else {
        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        const tempCtx = tempCanvas.getContext("2d");
        if (tempCtx) {
          tempCtx.putImageData(imgData, 0, 0);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = bgChoice === "white" ? "#ffffff" : bgChoice === "black" ? "#000000" : customBgColor;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(tempCanvas, 0, 0);
        }
      }

      canvas.toBlob((out) => {
        if (runId !== chromaRunRef.current) return;
        if (out) setProcessedUrlSafe(URL.createObjectURL(out));
        setIsProcessing(false);
      }, "image/png");
    }, 40);

    return () => clearTimeout(timer);
  }, [imageSrc, targetColor, tolerance, feather, bgChoice, customBgColor, engineMode, setProcessedUrlSafe]);

  const handleDownload = () => {
    if (!processedUrl) return;
    const a = document.createElement("a");
    a.href = processedUrl;
    a.download = `${fileName}-transparent.png`;
    a.click();
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    setImageSrcSafe(null);
    setProcessedUrlSafe(null);
    setAiBlob(null);
    setAiProgress(null);
    setAiStatusMessage("");
    setErrorMessage(null);
    currentFileBlobRef.current = null;
    originalImageRef.current = null;
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCancel = () => {
    abortControllerRef.current?.abort();
    setIsProcessing(false);
    setAiStatusMessage("Processing cancelled");
  };

  return (
    <div className="space-y-6">
      {errorMessage && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500 flex items-start justify-between gap-3">
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-xs font-bold underline hover:opacity-80"
          >
            Dismiss
          </button>
        </div>
      )}

      {!imageSrc ? (
        <div className="space-y-6">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="group relative flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-primary/40 bg-gradient-to-b from-surface-container-lowest to-surface-container-low p-8 sm:p-14 text-center transition hover:border-primary hover:shadow-xl cursor-pointer"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary mb-4 transition transform group-hover:scale-110 shadow-inner">
              <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">Upload an Image</h2>
            <p className="mt-2 text-sm sm:text-base text-on-surface-variant max-w-lg">
              100% Automatically and <span className="font-bold text-primary">Free</span>. Drop any image here or click to browse.
            </p>
            <button type="button" className={`${buttonClass} mt-6 px-8 py-3.5 text-base font-bold shadow-lg hover:shadow-primary/30`}>
              Upload Image
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              aria-label="Upload an image to remove its background"
              className="hidden"
            />
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs text-on-surface-variant">
              <span>Supports PNG, JPG, WEBP (up to 25 MB)</span>
              <span>•</span>
              <span className="font-medium text-primary">Private WebGPU/WASM AI Engine</span>
              <span>•</span>
              <span>Zero server uploads</span>
            </div>
          </div>

          <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-on-surface">No image? Try one of these:</p>
                <p className="text-xs text-on-surface-variant">Click any sample to test automatic background removal</p>
              </div>
              <div className="flex flex-wrap gap-3">
                {SAMPLE_IMAGES.map((sample) => (
                  <button
                    key={sample.name}
                    type="button"
                    onClick={() => loadSample(sample.url, sample.name)}
                    className="flex items-center gap-2.5 rounded-xl border border-outline-variant bg-surface-container-low px-3 py-2 text-xs font-semibold text-on-surface hover:border-primary hover:bg-surface-container transition shadow-sm"
                  >
                    <img src={sample.url} alt={sample.name} width={36} height={36} className="h-9 w-9 rounded-lg object-cover border border-outline-variant" />
                    <span>{sample.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant pb-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode("slider")}
                className={viewMode === "slider" ? buttonClass : secondaryButtonClass}
              >
                Before / After Slider
              </button>
              <button
                type="button"
                onClick={() => setViewMode("side")}
                className={viewMode === "side" ? buttonClass : secondaryButtonClass}
              >
                Side-by-Side
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-on-surface-variant">Engine:</span>
              <button
                type="button"
                onClick={() => setEngineMode("ai")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
                  engineMode === "ai"
                    ? "bg-primary text-white border-primary shadow-sm"
                    : "bg-surface-container-lowest text-on-surface border-outline-variant"
                }`}
              >
                AI Model (BiRefNet)
              </button>
              <button
                type="button"
                onClick={() => setEngineMode("chroma")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
                  engineMode === "chroma"
                    ? "bg-primary text-white border-primary shadow-sm"
                    : "bg-surface-container-lowest text-on-surface border-outline-variant"
                }`}
              >
                Instant Edge Keying
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-on-surface-variant">Backdrop:</span>
              <button
                type="button"
                onClick={() => setBgChoice("transparent")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
                  bgChoice === "transparent" ? "bg-primary text-white border-primary" : "bg-surface-container-lowest text-on-surface border-outline-variant"
                }`}
              >
                Transparent
              </button>
              <button
                type="button"
                onClick={() => setBgChoice("white")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
                  bgChoice === "white" ? "bg-primary text-white border-primary" : "bg-surface-container-lowest text-on-surface border-outline-variant"
                }`}
              >
                White
              </button>
              <button
                type="button"
                onClick={() => setBgChoice("black")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
                  bgChoice === "black" ? "bg-primary text-white border-primary" : "bg-surface-container-lowest text-on-surface border-outline-variant"
                }`}
              >
                Black
              </button>
              <input
                type="color"
                value={customBgColor}
                onChange={(e) => {
                  setCustomBgColor(e.target.value);
                  setBgChoice("custom");
                }}
                aria-label="Pick custom backdrop color"
                className="h-7 w-7 rounded cursor-pointer border border-outline-variant bg-transparent p-0"
                title="Pick custom backdrop color"
              />
            </div>
          </div>

          {/* AI Mode Banner & Trigger */}
          {engineMode === "ai" ? (
            <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <p className="text-sm font-bold text-on-surface">BiRefNet On-Device AI Engine</p>
                </div>
                <p className="text-xs text-on-surface-variant">
                  Runs locally in your browser with WebGPU / WASM acceleration. No images uploaded.
                </p>
                <p className="text-xs font-medium text-primary">
                  Photos are resized for on-device AI (1024px on phones) so the tab stays smooth.
                </p>
                {aiStatusMessage && (
                  <p className="text-xs font-semibold text-primary pt-1">{aiStatusMessage}</p>
                )}
              </div>

              <div className="flex items-center gap-2">
                {isProcessing ? (
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="rounded-xl border border-red-500/50 bg-red-500/10 px-4 py-2.5 text-xs font-bold text-red-500 hover:bg-red-500/20 transition"
                  >
                    Cancel
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={runAiRemoval}
                    className={`${buttonClass} px-6 py-2.5 font-bold shadow-md hover:shadow-primary/30`}
                  >
                    ✨ Run AI Background Removal
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl bg-surface-container-low p-4">
              <div>
                <label htmlFor="rb-target-color" className={labelClass}>Target Background Color</label>
                <div className="mt-2 flex items-center gap-3">
                  <input
                    id="rb-target-color"
                    type="color"
                    value={targetColor}
                    onChange={(e) => setTargetColor(e.target.value)}
                    className="h-10 w-12 cursor-pointer rounded border border-outline-variant bg-transparent p-0"
                  />
                  <input
                    type="text"
                    value={targetColor}
                    onChange={(e) => setTargetColor(e.target.value)}
                    aria-label="Target background color hex value"
                    className="w-24 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-1.5 text-sm text-on-surface"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between">
                  <label htmlFor="rb-tolerance" className={labelClass}>Tolerance</label>
                  <span className="text-xs text-on-surface-variant font-medium">{tolerance}%</span>
                </div>
                <input
                  id="rb-tolerance"
                  type="range"
                  min="1"
                  max="85"
                  value={tolerance}
                  onChange={(e) => setTolerance(Number(e.target.value))}
                  className="mt-3 w-full accent-primary"
                />
              </div>

              <div>
                <div className="flex justify-between">
                  <label htmlFor="rb-feather" className={labelClass}>Edge Feathering</label>
                  <span className="text-xs text-on-surface-variant font-medium">{feather}%</span>
                </div>
                <input
                  id="rb-feather"
                  type="range"
                  min="0"
                  max="50"
                  value={feather}
                  onChange={(e) => setFeather(Number(e.target.value))}
                  className="mt-3 w-full accent-primary"
                />
              </div>
            </div>
          )}

          {/* Progress bar if AI is working */}
          {isProcessing && aiProgress && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-on-surface-variant">
                <span>{aiProgress.message}</span>
                <span>{Math.round(aiProgress.progress * 100)}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container-highest">
                <div
                  className="h-full bg-primary transition-all duration-200"
                  style={{ width: `${Math.round(aiProgress.progress * 100)}%` }}
                />
              </div>
            </div>
          )}

          {viewMode === "slider" ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant px-1">
                <span>Original</span>
                <span className="hidden sm:inline">Drag slider to inspect cutout</span>
                <span>Cutout {isProcessing && "(Processing...)"}</span>
              </div>
              <div className="relative mx-auto max-w-2xl h-[360px] sm:h-[420px] rounded-2xl border border-outline-variant overflow-hidden select-none shadow-lg">
                <div
                  className="absolute inset-0 flex items-center justify-center"
                  style={{
                    backgroundImage:
                      bgChoice === "transparent"
                        ? "linear-gradient(45deg, #1e293b 25%, transparent 25%), linear-gradient(-45deg, #1e293b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1e293b 75%), linear-gradient(-45deg, transparent 75%, #1e293b 75%)"
                        : "none",
                    backgroundSize: "16px 16px",
                    backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
                    backgroundColor: bgChoice === "transparent" ? "#0f172a" : bgChoice === "white" ? "#ffffff" : bgChoice === "black" ? "#000000" : customBgColor,
                  }}
                >
                  {processedUrl ? (
                    <img
                      src={processedUrl}
                      alt="Processed output"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="text-center p-6 text-on-surface-variant text-sm">
                      Click <span className="font-bold text-primary">&quot;Run AI Background Removal&quot;</span> above to generate cutout
                    </div>
                  )}
                </div>

                <div
                  className="absolute inset-0"
                  style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                >
                  <img
                    src={imageSrc}
                    alt="Original uploaded image"
                    className="h-full w-full object-contain"
                  />
                </div>

                <div
                  className="pointer-events-none absolute inset-y-0 w-0.5 bg-primary z-10"
                  style={{ left: `${sliderPos}%` }}
                />

                <input
                  type="range"
                  min="0"
                  max="100"
                  value={sliderPos}
                  onChange={(e) => setSliderPos(Number(e.target.value))}
                  aria-label="Compare original and processed image"
                  className="absolute inset-0 h-full w-full opacity-0 cursor-ew-resize z-20"
                />

                <div
                  className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white shadow-xl z-10"
                  style={{ left: `${sliderPos}%` }}
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 9l4-4 4 4m0 6l-4 4-4-4" transform="rotate(90 12 12)" />
                  </svg>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <span className="text-sm font-medium text-on-surface-variant">Original Image</span>
                <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-outline-variant bg-surface-container-lowest p-3 overflow-hidden shadow-sm">
                  <img
                    src={imageSrc}
                    alt="Original upload"
                    className="max-h-[360px] max-w-full rounded object-contain"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-sm font-medium text-on-surface-variant">
                  Processed Cutout {isProcessing && <span className="text-xs text-primary">({aiStatusMessage || "Processing..."})</span>}
                </span>
                <div
                  className="flex min-h-[300px] items-center justify-center rounded-2xl border border-outline-variant p-3 overflow-hidden shadow-sm"
                  style={{
                    backgroundImage:
                      bgChoice === "transparent"
                        ? "linear-gradient(45deg, #1e293b 25%, transparent 25%), linear-gradient(-45deg, #1e293b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1e293b 75%), linear-gradient(-45deg, transparent 75%, #1e293b 75%)"
                        : "none",
                    backgroundSize: "16px 16px",
                    backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
                    backgroundColor: bgChoice === "transparent" ? "#0f172a" : bgChoice === "white" ? "#ffffff" : bgChoice === "black" ? "#000000" : customBgColor,
                  }}
                >
                  {processedUrl ? (
                    <img
                      src={processedUrl}
                      alt="Processed output"
                      className="max-h-[360px] max-w-full rounded object-contain"
                    />
                  ) : (
                    <div className="text-center p-6 text-on-surface-variant text-sm">
                      Ready to remove background. Click <span className="font-bold text-primary">&quot;Run AI Background Removal&quot;</span>.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <button
              type="button"
              onClick={handleReset}
              className={secondaryButtonClass}
            >
              Start Over / New Image
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!processedUrl || isProcessing}
              className={`${buttonClass} px-6 py-2.5 shadow-md`}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download Cutout ({bgChoice.toUpperCase()})
            </button>
          </div>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
    </div>
  );
}

function GstPanel() {
  const [amount, setAmount] = useState("10000");
  const [rate, setRate] = useState("18");
  const [type, setType] = useState<"exclusive" | "inclusive">("exclusive");
  const [supplyType, setSupplyType] = useState<"intrastate" | "interstate">("intrastate");
  const [copied, setCopied] = useState(false);

  const numAmount = Number(amount) || 0;
  const numRate = Number(rate) || 0;

  const result = calculateGst({
    amount: numAmount,
    rate: numRate,
    type,
    supplyType,
  });

  const fmt = (v: number) => "₹" + v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const handleCopy = () => {
    navigator.clipboard.writeText(
      supplyType === "interstate"
        ? `GST Calculation (${type.toUpperCase()}, INTERSTATE): Net ${fmt(result.netAmount)}, GST (${rate}%) ${fmt(result.gstAmount)} [IGST ${fmt(result.igst)}], Total ${fmt(result.totalAmount)}`
        : `GST Calculation (${type.toUpperCase()}): Net ${fmt(result.netAmount)}, GST (${rate}%) ${fmt(result.gstAmount)} [CGST ${fmt(result.cgst)} + SGST ${fmt(result.sgst)}], Total ${fmt(result.totalAmount)}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setType("exclusive")}
          className={type === "exclusive" ? buttonClass : secondaryButtonClass}
        >
          GST Exclusive (Add GST)
        </button>
        <button
          type="button"
          onClick={() => setType("inclusive")}
          className={type === "inclusive" ? buttonClass : secondaryButtonClass}
        >
          GST Inclusive (Remove GST)
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSupplyType("intrastate")}
          className={supplyType === "intrastate" ? buttonClass : secondaryButtonClass}
        >
          Intrastate (CGST + SGST)
        </button>
        <button
          type="button"
          onClick={() => setSupplyType("interstate")}
          className={supplyType === "interstate" ? buttonClass : secondaryButtonClass}
        >
          Interstate (IGST)
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="gst-amount">
            {type === "exclusive" ? "Initial Net Amount (₹)" : "Total Gross Amount (₹)"}
          </label>
          <input
            id="gst-amount"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={inputClass}
            placeholder="e.g. 10000"
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="gst-rate">GST Rate (%)</label>
          <div className="flex flex-wrap gap-2 mt-1">
            {["0", "5", "18", "40"].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRate(r)}
                className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition ${
                  rate === r
                    ? "bg-primary text-on-primary"
                    : "bg-surface-container-high text-on-surface hover:bg-surface-container-highest"
                }`}
              >
                {r}%
              </button>
            ))}
          </div>
          <p className="text-xs text-on-surface-variant mt-2">
            Current GST 2.0 slabs since 22 September 2025. Legacy (pre-22 Sep 2025 invoices) only:
          </p>
          <div className="flex flex-wrap gap-2 mt-1">
            {["12", "28"].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRate(r)}
                className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition ${
                  rate === r
                    ? "bg-primary text-on-primary"
                    : "bg-surface-container-high text-on-surface hover:bg-surface-container-highest"
                }`}
              >
                {r}% legacy
              </button>
            ))}
          </div>
          <input
            id="gst-rate"
            type="number"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className={`${inputClass} mt-2`}
            placeholder="Custom GST %"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-xl bg-surface-container-low p-4">
        <div className="rounded-lg bg-surface-container-lowest p-4 border border-outline-variant">
          <p className="text-xs text-on-surface-variant font-medium">Net Pre-Tax Value</p>
          <p className="text-xl font-bold text-on-surface mt-1">{fmt(result.netAmount)}</p>
        </div>
        {supplyType === "interstate" ? (
          <div className="rounded-lg bg-surface-container-lowest p-4 border border-outline-variant">
            <p className="text-xs text-on-surface-variant font-medium">IGST ({numRate}%)</p>
            <p className="text-xl font-bold text-on-surface mt-1">{fmt(result.igst)}</p>
          </div>
        ) : (
          <>
            <div className="rounded-lg bg-surface-container-lowest p-4 border border-outline-variant">
              <p className="text-xs text-on-surface-variant font-medium">CGST ({numRate / 2}%)</p>
              <p className="text-xl font-bold text-on-surface mt-1">{fmt(result.cgst)}</p>
            </div>
            <div className="rounded-lg bg-surface-container-lowest p-4 border border-outline-variant">
              <p className="text-xs text-on-surface-variant font-medium">SGST ({numRate / 2}%)</p>
              <p className="text-xl font-bold text-on-surface mt-1">{fmt(result.sgst)}</p>
            </div>
          </>
        )}
        <div className="rounded-lg bg-surface-container-lowest p-4 border border-outline-variant">
          <p className="text-xs text-on-surface-variant font-medium">Total Gross Value</p>
          <p className="text-xl font-bold text-primary mt-1">{fmt(result.totalAmount)}</p>
        </div>
      </div>

      <div className="rounded-xl bg-surface-container-lowest p-4 border border-outline-variant flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs text-on-surface-variant font-medium">Total GST Component ({rate}%)</span>
          <p className="text-2xl font-bold text-primary mt-0.5">{fmt(result.gstAmount)}</p>
        </div>
        <button onClick={handleCopy} className={secondaryButtonClass}>
          {copied ? "Copied Breakdown!" : "Copy Tax Breakdown"}
        </button>
      </div>
    </div>
  );
}

function SwpPanel() {
  const [investment, setInvestment] = useState("1000000");
  const [withdrawal, setWithdrawal] = useState("10000");
  const [rate, setRate] = useState("10");
  const [years, setYears] = useState("5");
  const [copied, setCopied] = useState(false);

  const numInv = Number(investment) || 0;
  const numWith = Number(withdrawal) || 0;
  const numRate = Number(rate) || 0;
  const numYears = Number(years) || 0;

  const result = calculateSwp({
    initialInvestment: numInv,
    monthlyWithdrawal: numWith,
    annualRate: numRate,
    tenureYears: numYears,
  });

  const fmt = (v: number) => "₹" + v.toLocaleString("en-IN");

  const handleCopy = () => {
    navigator.clipboard.writeText(
      `SWP Plan: Total Invested ${fmt(result.totalInvestment)}, Total Withdrawn ${fmt(result.totalWithdrawn)}, Remaining Balance ${fmt(result.finalBalance)}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="swp-investment" className={labelClass}>Total Investment (₹)</label>
          <input
            id="swp-investment"
            type="number"
            value={investment}
            onChange={(e) => setInvestment(e.target.value)}
            className={inputClass}
            placeholder="e.g. 1000000"
          />
        </div>
        <div>
          <label htmlFor="swp-withdrawal" className={labelClass}>Monthly Withdrawal (₹)</label>
          <input
            id="swp-withdrawal"
            type="number"
            value={withdrawal}
            onChange={(e) => setWithdrawal(e.target.value)}
            className={inputClass}
            placeholder="e.g. 10000"
          />
        </div>
        <div>
          <label htmlFor="swp-rate" className={labelClass}>Expected Return Rate (p.a %)</label>
          <input
            id="swp-rate"
            type="number"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className={inputClass}
            placeholder="e.g. 10"
          />
        </div>
        <div>
          <label htmlFor="swp-years" className={labelClass}>Tenure (Years)</label>
          <input
            id="swp-years"
            type="number"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className={inputClass}
            placeholder="e.g. 5"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl bg-surface-container-low p-4">
        <div className="rounded-lg bg-surface-container-lowest p-4 border border-outline-variant">
          <p className="text-xs text-on-surface-variant font-medium">Total Withdrawn</p>
          <p className="text-xl font-bold text-on-surface mt-1">{fmt(result.totalWithdrawn)}</p>
        </div>
        <div className="rounded-lg bg-surface-container-lowest p-4 border border-outline-variant">
          <p className="text-xs text-on-surface-variant font-medium">Final Balance</p>
          <p className="text-xl font-bold text-primary mt-1">{fmt(result.finalBalance)}</p>
        </div>
        <div className="rounded-lg bg-surface-container-lowest p-4 border border-outline-variant">
          <p className="text-xs text-on-surface-variant font-medium">Total Wealth Created</p>
          <p className="text-xl font-bold text-on-surface mt-1">{fmt(result.totalGained)}</p>
        </div>
      </div>

      {result.depletedMonth && (
        <div className="rounded-lg bg-error-container/20 border border-error/30 p-3 text-sm text-error">
          ⚠️ Note: At this withdrawal rate, your capital is exhausted by month {result.depletedMonth}. Consider lowering monthly withdrawal or extending returns.
        </div>
      )}

      <button onClick={handleCopy} className={secondaryButtonClass}>
        {copied ? "Copied Summary!" : "Copy SWP Summary"}
      </button>
    </div>
  );
}

function LumpsumPanel() {
  const [investment, setInvestment] = useState("100000");
  const [rate, setRate] = useState("12");
  const [years, setYears] = useState("10");
  const [copied, setCopied] = useState(false);

  const numInv = Number(investment) || 0;
  const numRate = Number(rate) || 0;
  const numYears = Number(years) || 0;

  const result = calculateLumpsum({
    totalInvestment: numInv,
    annualRate: numRate,
    tenureYears: numYears,
  });

  const fmt = (v: number) => "₹" + v.toLocaleString("en-IN");

  const handleCopy = () => {
    navigator.clipboard.writeText(
      `Lumpsum Plan: Invested ${fmt(result.totalInvestment)}, Wealth Gain ${fmt(result.estimatedReturns)}, Total Maturity ${fmt(result.totalValue)}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="lump-investment" className={labelClass}>Total Investment (₹)</label>
          <input
            id="lump-investment"
            type="number"
            value={investment}
            onChange={(e) => setInvestment(e.target.value)}
            className={inputClass}
            placeholder="e.g. 100000"
          />
        </div>
        <div>
          <label htmlFor="lump-rate" className={labelClass}>Expected Return Rate (p.a %)</label>
          <input
            id="lump-rate"
            type="number"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className={inputClass}
            placeholder="e.g. 12"
          />
        </div>
        <div>
          <label htmlFor="lump-years" className={labelClass}>Tenure (Years)</label>
          <input
            id="lump-years"
            type="number"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className={inputClass}
            placeholder="e.g. 10"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl bg-surface-container-low p-4">
        <div className="rounded-lg bg-surface-container-lowest p-4 border border-outline-variant">
          <p className="text-xs text-on-surface-variant font-medium">Invested Amount</p>
          <p className="text-xl font-bold text-on-surface mt-1">{fmt(result.totalInvestment)}</p>
        </div>
        <div className="rounded-lg bg-surface-container-lowest p-4 border border-outline-variant">
          <p className="text-xs text-on-surface-variant font-medium">Estimated Wealth Gain</p>
          <p className="text-xl font-bold text-on-surface mt-1">{fmt(result.estimatedReturns)}</p>
        </div>
        <div className="rounded-lg bg-surface-container-lowest p-4 border border-outline-variant">
          <p className="text-xs text-on-surface-variant font-medium">Total Maturity Value</p>
          <p className="text-xl font-bold text-primary mt-1">{fmt(result.totalValue)}</p>
        </div>
      </div>

      <button onClick={handleCopy} className={secondaryButtonClass}>
        {copied ? "Copied Summary!" : "Copy Maturity Summary"}
      </button>
    </div>
  );
}

function CagrPanel() {
  const [initial, setInitial] = useState("100000");
  const [finalVal, setFinalVal] = useState("250000");
  const [years, setYears] = useState("5");
  const [copied, setCopied] = useState(false);

  const numInit = Number(initial) || 0;
  const numFinal = Number(finalVal) || 0;
  const numYears = Number(years) || 0;

  const result = calculateCagr({
    initialValue: numInit,
    finalValue: numFinal,
    tenureYears: numYears,
  });

  const handleCopy = () => {
    navigator.clipboard.writeText(
      `CAGR Result: ${result.cagrPercentage}% annual growth, ${result.totalGrowthPercentage}% total return over ${years} years`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="cagr-initial" className={labelClass}>Initial Investment Value</label>
          <input
            id="cagr-initial"
            type="number"
            value={initial}
            onChange={(e) => setInitial(e.target.value)}
            className={inputClass}
            placeholder="e.g. 100000"
          />
        </div>
        <div>
          <label htmlFor="cagr-final" className={labelClass}>Final Maturity Value</label>
          <input
            id="cagr-final"
            type="number"
            value={finalVal}
            onChange={(e) => setFinalVal(e.target.value)}
            className={inputClass}
            placeholder="e.g. 250000"
          />
        </div>
        <div>
          <label htmlFor="cagr-years" className={labelClass}>Duration (Years)</label>
          <input
            id="cagr-years"
            type="number"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className={inputClass}
            placeholder="e.g. 5"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl bg-surface-container-low p-4">
        <div className="rounded-lg bg-surface-container-lowest p-4 border border-outline-variant">
          <p className="text-xs text-on-surface-variant font-medium">CAGR (Annual Growth)</p>
          <p className="text-2xl font-bold text-primary mt-1">{result.cagrPercentage}%</p>
        </div>
        <div className="rounded-lg bg-surface-container-lowest p-4 border border-outline-variant">
          <p className="text-xs text-on-surface-variant font-medium">Total Return</p>
          <p className="text-2xl font-bold text-on-surface mt-1">{result.totalGrowthPercentage}%</p>
        </div>
        <div className="rounded-lg bg-surface-container-lowest p-4 border border-outline-variant">
          <p className="text-xs text-on-surface-variant font-medium">Absolute Profit</p>
          <p className="text-2xl font-bold text-on-surface mt-1">{result.absoluteGain.toLocaleString()}</p>
        </div>
      </div>

      <button onClick={handleCopy} className={secondaryButtonClass}>
        {copied ? "Copied!" : "Copy CAGR Result"}
      </button>
    </div>
  );
}

function PercentagePanel() {
  const [mode, setMode] = useState<"of" | "what" | "change">("of");

  // Mode 1: What is X% of Y?
  const [pct1, setPct1] = useState("18");
  const [val1, setVal1] = useState("5000");

  // Mode 2: X is what % of Y?
  const [num2, setNum2] = useState("450");
  const [total2, setTotal2] = useState("600");

  // Mode 3: % Increase/Decrease from X to Y
  const [oldVal3, setOldVal3] = useState("120");
  const [newVal3, setNewVal3] = useState("150");

  const res1 = calculatePercentOf(Number(pct1) || 0, Number(val1) || 0);
  const res2 = calculateIsWhatPercent(Number(num2) || 0, Number(total2) || 0);
  const res3 = calculatePercentChange(Number(oldVal3) || 0, Number(newVal3) || 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode("of")}
          className={mode === "of" ? buttonClass : secondaryButtonClass}
        >
          What is X% of Y?
        </button>
        <button
          type="button"
          onClick={() => setMode("what")}
          className={mode === "what" ? buttonClass : secondaryButtonClass}
        >
          X is what % of Y?
        </button>
        <button
          type="button"
          onClick={() => setMode("change")}
          className={mode === "change" ? buttonClass : secondaryButtonClass}
        >
          % Increase / Decrease
        </button>
      </div>

      {mode === "of" && (
        <div className="space-y-4 rounded-xl bg-surface-container-low p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pct-percent" className={labelClass}>Percentage (%)</label>
              <input
                id="pct-percent"
                type="number"
                value={pct1}
                onChange={(e) => setPct1(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="pct-total" className={labelClass}>Total Value</label>
              <input
                id="pct-total"
                type="number"
                value={val1}
                onChange={(e) => setVal1(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <div className="rounded-lg bg-surface-container-lowest p-4 border border-outline-variant">
            <span className="text-xs text-on-surface-variant font-medium">Result</span>
            <p className="text-2xl font-bold text-primary mt-1">
              {pct1}% of {val1} = {Number(res1.toFixed(2))}
            </p>
          </div>
        </div>
      )}

      {mode === "what" && (
        <div className="space-y-4 rounded-xl bg-surface-container-low p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pct-part" className={labelClass}>Part Value (X)</label>
              <input
                id="pct-part"
                type="number"
                value={num2}
                onChange={(e) => setNum2(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="pct-total2" className={labelClass}>Total Value (Y)</label>
              <input
                id="pct-total2"
                type="number"
                value={total2}
                onChange={(e) => setTotal2(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <div className="rounded-lg bg-surface-container-lowest p-4 border border-outline-variant">
            <span className="text-xs text-on-surface-variant font-medium">Result</span>
            <p className="text-2xl font-bold text-primary mt-1">
              {num2} is {Number(res2.toFixed(2))}% of {total2}
            </p>
          </div>
        </div>
      )}

      {mode === "change" && (
        <div className="space-y-4 rounded-xl bg-surface-container-low p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pct-initial" className={labelClass}>Initial Value</label>
              <input
                id="pct-initial"
                type="number"
                value={oldVal3}
                onChange={(e) => setOldVal3(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="pct-new" className={labelClass}>New Value</label>
              <input
                id="pct-new"
                type="number"
                value={newVal3}
                onChange={(e) => setNewVal3(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <div className="rounded-lg bg-surface-container-lowest p-4 border border-outline-variant">
            <span className="text-xs text-on-surface-variant font-medium">Result</span>
            <p className="text-2xl font-bold text-primary mt-1">
              {res3.changePercent}% {res3.type === "increase" ? "Increase (+)" : res3.type === "decrease" ? "Decrease (-)" : "No change"}
            </p>
            <p className="text-xs text-on-surface-variant mt-1">Difference: {res3.difference}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function ImageConverterPanel({ initialMode }: { initialMode?: "heic" | "jpg-to-png" | "png-to-jpg" }) {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [outputFormat, setOutputFormat] = useState<"png" | "jpeg" | "webp">(
    initialMode === "jpg-to-png" ? "png" : "jpeg"
  );
  const [quality, setQuality] = useState<number>(0.92);
  const [convertedUrl, setConvertedUrl] = useState<string | null>(null);
  const [originalSize, setOriginalSize] = useState<number>(0);
  const [convertedSize, setConvertedSize] = useState<number>(0);
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setErrorMsg("");
    setConvertedUrl(null);
    setFile(selected);
    setOriginalSize(selected.size);

    const isTargetHeic = selected.name.toLowerCase().endsWith(".heic") || selected.name.toLowerCase().endsWith(".heif");
    if (isTargetHeic) {
      setPreviewUrl(null);
      setDimensions({ width: 0, height: 0 });
      // heic-to only outputs JPEG/PNG — a WebP choice would produce a JPEG blob named .webp
      if (outputFormat === "webp") setOutputFormat("jpeg");
      return;
    }

    const url = URL.createObjectURL(selected);
    setPreviewUrl(url);

    const img = new Image();
    img.onload = () => {
      setDimensions({ width: img.naturalWidth || img.width, height: img.naturalHeight || img.height });
    };
    img.src = url;
  };

  const handleConvert = async () => {
    if (!file) return;
    setIsProcessing(true);
    setErrorMsg("");
    try {
      const { convertImage, convertHeic } = await import("@/tools/image-converter/logic");
      const isTargetHeic = file.name.toLowerCase().endsWith(".heic") || file.name.toLowerCase().endsWith(".heif") || initialMode === "heic";

      if (isTargetHeic) {
        const convertedBlob = await convertHeic(file, {
          format: outputFormat === "png" ? "png" : "jpeg",
          quality,
        });
        setConvertedSize(convertedBlob.size);
        const url = URL.createObjectURL(convertedBlob);
        setConvertedUrl(url);
        setPreviewUrl(url);
      } else {
        const result = await convertImage(file, {
          format: outputFormat,
          quality,
        });
        setConvertedSize(result.convertedSize);
        setConvertedUrl(URL.createObjectURL(result.blob));
      }
    } catch (err) {
      setErrorMsg((err as Error).message || "Failed to convert image");
    } finally {
      setIsProcessing(false);
    }
  };

  const getCleanFileName = () => {
    if (!file) return `converted.${outputFormat === "jpeg" ? "jpg" : outputFormat}`;
    const base = file.name.replace(/\.[^/.]+$/, "");
    return `${base}.${outputFormat === "jpeg" ? "jpg" : outputFormat}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 rounded-xl bg-surface-container-low p-3.5 text-xs text-on-surface-variant">
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-700 font-bold">
          ✓
        </span>
        <span>
          <strong>100% Client-Side Conversion:</strong> Runs entirely in your browser via HTML5 Canvas. Photos never leave your device.
        </span>
      </div>

      <div>
        <label htmlFor="imgconv-upload" className="block text-sm font-medium mb-1">
          {initialMode === "heic" ? "Upload Apple iPhone Photo (.HEIC / .HEIF)" : "Upload Image (JPG, PNG, WebP, HEIC)"}
        </label>
        <input
          id="imgconv-upload"
          type="file"
          accept={initialMode === "heic" ? ".heic,.heif,image/heic,image/heif" : "image/jpeg,image/png,image/webp,.heic,.heif"}
          onChange={handleFileChange}
          className={inputClass}
          disabled={isProcessing}
        />
      </div>

      {file && (
        <div className="space-y-4 rounded-xl border border-border p-4 bg-surface-container-lowest">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">{file?.name}</p>
              <p className="text-xs text-muted-foreground">
                Original: {previewUrl ? `${dimensions.width}x${dimensions.height}px • ` : ""}{(originalSize / 1024).toFixed(1)} KB
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase">Format:</span>
              <button
                type="button"
                onClick={() => setOutputFormat("png")}
                className={`px-3 py-1 rounded text-xs font-semibold transition ${
                  outputFormat === "png" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
                }`}
              >
                PNG
              </button>
              <button
                type="button"
                onClick={() => setOutputFormat("jpeg")}
                className={`px-3 py-1 rounded text-xs font-semibold transition ${
                  outputFormat === "jpeg" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
                }`}
              >
                JPG
              </button>
              {/* WebP hidden for HEIC input: heic-to outputs JPEG/PNG only, so a WebP pick would download a JPEG blob named .webp */}
              {!(file && /\.hei[cf]$/i.test(file.name)) && (
              <button
                type="button"
                onClick={() => setOutputFormat("webp")}
                className={`px-3 py-1 rounded text-xs font-semibold transition ${
                  outputFormat === "webp" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
                }`}
              >
                WebP
              </button>
              )}
            </div>
          </div>

          {outputFormat !== "png" && (
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium">Output Quality</span>
                <span className="text-muted-foreground">{Math.round(quality * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="1.0"
                step="0.05"
                value={quality}
                onChange={(e) => setQuality(parseFloat(e.target.value))}
                aria-label="Output quality"
                className="w-full accent-primary"
              />
            </div>
          )}

          <button
            onClick={handleConvert}
            disabled={isProcessing}
            className={buttonClass}
          >
            {isProcessing ? "Converting..." : `Convert to ${outputFormat.toUpperCase()}`}
          </button>

          {errorMsg && <p className="text-xs text-destructive">{errorMsg}</p>}

          {convertedUrl && (
            <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-emerald-800">Ready for Download</p>
                <p className="text-xs text-muted-foreground">
                  New size: {(convertedSize / 1024).toFixed(1)} KB (
                  {convertedSize > originalSize
                    ? `+${((convertedSize - originalSize) / 1024).toFixed(1)} KB`
                    : `-${((originalSize - convertedSize) / 1024).toFixed(1)} KB`}
                  )
                </p>
              </div>
              <a
                href={convertedUrl}
                download={getCleanFileName()}
                className={buttonClass}
              >
                Download {outputFormat.toUpperCase()}
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ImageCompressorPanel() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [targetKb, setTargetKb] = useState<number>(50);
  const [customKb, setCustomKb] = useState<string>("50");
  const [activePreset, setActivePreset] = useState<string>("upsc-photo");
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
  const [currentBytes, setCurrentBytes] = useState<number>(0);
  const [originalBytes, setOriginalBytes] = useState<number>(0);
  const [origDimensions, setOrigDimensions] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const [outputDimensions, setOutputDimensions] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const [fileName, setFileName] = useState<string>("compressed-image");
  const [isCompressing, setIsCompressing] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setOriginalBytes(file.size);
    setFileName(file.name.replace(/\.[^/.]+$/, ""));

    const reader = new FileReader();
    reader.onload = (ev) => {
      const src = ev.target?.result as string;
      setImageSrc(src);

      const img = new Image();
      img.onload = () => {
        imgRef.current = img;
        setOrigDimensions({ width: img.naturalWidth || img.width, height: img.naturalHeight || img.height });
        runBinarySearchCompress(img, targetKb);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const runBinarySearchCompress = useCallback(
    async (img: HTMLImageElement, target: number) => {
      if (!img) return;
      setIsCompressing(true);

      const targetBytes = target * 1024;
      const naturalW = img.naturalWidth || img.width;
      const naturalH = img.naturalHeight || img.height;

      // Iterative binary search over dimensions & quality
      let bestBlob: Blob | null = null;
      let bestDims = { width: naturalW, height: naturalH };

      // Try dimension levels: 100%, 75%, 50%, 35%, 20%
      const dimScales = [1.0, 0.8, 0.6, 0.45, 0.3, 0.2];

      for (const scale of dimScales) {
        const w = Math.max(100, Math.round(naturalW * scale));
        const h = Math.max(100, Math.round(naturalH * scale));

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) continue;
        ctx.drawImage(img, 0, 0, w, h);

        // Binary search quality between 0.10 and 0.95
        let lowQ = 0.1;
        let highQ = 0.95;
        let candidateBlob: Blob | null = null;

        for (let iter = 0; iter < 7; iter++) {
          const midQ = (lowQ + highQ) / 2;
          const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob((b) => resolve(b), "image/jpeg", midQ)
          );

          if (!blob) break;

          if (blob.size <= targetBytes) {
            candidateBlob = blob;
            lowQ = midQ; // try higher quality
          } else {
            highQ = midQ; // too big, lower quality
          }
        }

        if (candidateBlob) {
          bestBlob = candidateBlob;
          bestDims = { width: w, height: h };
          // If we hit target at high quality (>0.7), no need to downscale further
          if (candidateBlob.size <= targetBytes && candidateBlob.size >= targetBytes * 0.7) {
            break;
          }
        }
      }

      // Fallback: if all attempts exceeded targetBytes, take lowest possible quality & scale
      if (!bestBlob) {
        const w = Math.max(80, Math.round(naturalW * 0.2));
        const h = Math.max(80, Math.round(naturalH * 0.2));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          bestBlob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob((b) => resolve(b), "image/jpeg", 0.1)
          );
          bestDims = { width: w, height: h };
        }
      }

      if (bestBlob) {
        setCurrentBytes(bestBlob.size);
        setOutputDimensions(bestDims);
        setCompressedUrl((prev) => {
          revokeIfBlob(prev);
          return URL.createObjectURL(bestBlob);
        });
      }

      setIsCompressing(false);
    },
    []
  );

  const applyPreset = (preset: ExamPreset) => {
    setActivePreset(preset.id);
    setTargetKb(preset.defaultKb);
    setCustomKb(String(preset.defaultKb));
    if (imgRef.current) {
      runBinarySearchCompress(imgRef.current, preset.defaultKb);
    }
  };

  const applyQuickKb = (kb: number) => {
    setActivePreset("");
    setTargetKb(kb);
    setCustomKb(String(kb));
    if (imgRef.current) {
      runBinarySearchCompress(imgRef.current, kb);
    }
  };

  const handleCustomKbChange = (val: string) => {
    setCustomKb(val);
    const parsed = parseInt(val, 10);
    if (!isNaN(parsed) && parsed >= 5 && parsed <= 5000) {
      setActivePreset("");
      setTargetKb(parsed);
      if (imgRef.current) {
        runBinarySearchCompress(imgRef.current, parsed);
      }
    }
  };

  const savings = calculateSavingsPercent(originalBytes, currentBytes);
  const isUnderTarget = currentBytes <= targetKb * 1024;

  return (
    <div className="space-y-6">
      {/* Privacy guarantee badge */}
      <div className="flex items-center gap-2 rounded-xl bg-surface-container-low p-3.5 text-xs text-on-surface-variant">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-700 font-bold">
          ✓
        </span>
        <span>
          <strong>100% Client-Side & Private:</strong> Your photos are compressed directly in your browser using Canvas. Files are never uploaded to any server.
        </span>
      </div>

      {!imageSrc ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-outline-variant bg-surface-container-lowest p-10 text-center transition hover:border-primary cursor-pointer"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-container text-white mb-4">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-on-surface">Select Photo or Signature</h2>
          <p className="mt-1 text-sm text-on-surface-variant">Compress to exact 20KB, 50KB, 100KB, or 200KB limits for UPSC, SSC, NEET, and job portals.</p>
          <button type="button" className={`${buttonClass} mt-5`}>
            Choose File
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            aria-label="Choose a file to compress"
            className="hidden"
          />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Indian Exam Presets */}
          <div className="space-y-3 rounded-xl bg-surface-container-low p-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
              Indian Exam & Govt Portal Presets
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {EXAM_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className={`text-left p-3 rounded-lg border transition ${
                    activePreset === p.id
                      ? "border-primary bg-primary-container/10 text-on-surface ring-1 ring-primary"
                      : "border-outline-variant bg-surface-container-lowest hover:border-outline text-on-surface-variant"
                  }`}
                >
                  <div className="font-medium text-sm text-on-surface">{p.name}</div>
                  <div className="text-xs text-primary font-semibold mt-0.5">
                    Target: {p.defaultKb} KB (Limit: {p.maxKb} KB)
                  </div>
                  <div className="text-[11px] text-on-surface-variant mt-1 leading-snug">{p.description}</div>
                </button>
              ))}
            </div>

            {/* Quick target buttons */}
            <div className="pt-2 border-t border-outline-variant flex flex-wrap items-center gap-2">
              <span className="text-xs text-on-surface-variant font-medium">Quick KB:</span>
              {[20, 50, 100, 200].map((kb) => (
                <button
                  key={kb}
                  type="button"
                  onClick={() => applyQuickKb(kb)}
                  className={targetKb === kb && !activePreset ? buttonClass : secondaryButtonClass}
                >
                  Under {kb} KB
                </button>
              ))}

              <div className="ml-auto flex items-center gap-2">
                <span className="text-xs text-on-surface-variant">Custom KB:</span>
                <input
                  type="number"
                  min="5"
                  max="5000"
                  value={customKb}
                  onChange={(e) => handleCustomKbChange(e.target.value)}
                  aria-label="Custom KB"
                  className="w-20 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-1.5 text-sm text-center text-on-surface font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Before & After Comparison Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Original Card */}
            <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4 flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Original File</span>
                <div className="text-xl font-bold text-on-surface mt-1">{formatBytes(originalBytes)}</div>
                <div className="text-xs text-on-surface-variant mt-0.5">
                  Dimensions: {origDimensions.width} × {origDimensions.height} px
                </div>
              </div>
              <div className="mt-4 flex items-center justify-center bg-surface-container rounded-lg p-2 h-48 overflow-hidden">
                <img
                  src={imageSrc}
                  alt="Original uploaded image"
                  className="max-h-full max-w-full object-contain rounded"
                />
              </div>
            </div>

            {/* Compressed Card */}
            <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Compressed File</span>
                  {savings > 0 && (
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      -{savings}% Reduced
                    </span>
                  )}
                </div>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className={`text-xl font-bold ${isUnderTarget ? "text-emerald-600" : "text-amber-600"}`}>
                    {formatBytes(currentBytes)}
                  </span>
                  <span className="text-xs text-on-surface-variant">
                    (Target: ≤ {targetKb} KB)
                  </span>
                </div>
                <div className="text-xs text-on-surface-variant mt-0.5">
                  Dimensions: {outputDimensions.width} × {outputDimensions.height} px
                </div>
              </div>

              <div className="mt-4 flex items-center justify-center bg-surface-container rounded-lg p-2 h-48 overflow-hidden relative">
                {isCompressing && (
                  <div className="absolute inset-0 bg-surface/80 flex items-center justify-center">
                    <span className="text-xs font-semibold text-primary animate-pulse">Calculating optimal size...</span>
                  </div>
                )}
                {compressedUrl && (
                  <img
                    src={compressedUrl}
                    alt="Compressed Preview"
                    className="max-h-full max-w-full object-contain rounded"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <button
              type="button"
              onClick={() => {
                setImageSrc(null);
                setCompressedUrl(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              className={secondaryButtonClass}
            >
              Upload Another Photo
            </button>

            {compressedUrl && (
              <a
                href={compressedUrl}
                download={`${fileName}-${targetKb}kb.jpg`}
                className={`${buttonClass} text-base px-6 py-3 font-semibold`}
              >
                Download Compressed JPG ({formatBytes(currentBytes)})
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ImageResizerPanel() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [targetKb, setTargetKb] = useState<number>(50);
  const [quality, setQuality] = useState<number>(85);
  const [maxDimension, setMaxDimension] = useState<number>(1000);
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
  const [currentSize, setCurrentSize] = useState<number>(0);
  const [originalSize, setOriginalSize] = useState<number>(0);
  const [fileName, setFileName] = useState<string>("resized-image");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setOriginalSize(file.size);
    setFileName(file.name.replace(/\.[^/.]+$/, ""));

    const reader = new FileReader();
    reader.onload = (ev) => {
      const src = ev.target?.result as string;
      setImageSrc(src);

      const img = new Image();
      img.onload = () => {
        imgRef.current = img;
        runCompression(img, maxDimension, quality);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const runCompression = (img: HTMLImageElement, maxDim: number, q: number) => {
    const canvas = document.createElement("canvas");
    const fit = computeAspectRatioFit(img.naturalWidth || img.width, img.naturalHeight || img.height, maxDim, maxDim);
    canvas.width = fit.width;
    canvas.height = fit.height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, fit.width, fit.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        setCurrentSize(blob.size);
        setCompressedUrl(URL.createObjectURL(blob));
      },
      "image/jpeg",
      q / 100
    );
  };

  useEffect(() => {
    if (imgRef.current) {
      runCompression(imgRef.current, maxDimension, quality);
    }
  }, [maxDimension, quality]);

  const handlePreset = (kb: number) => {
    setTargetKb(kb);
    if (kb <= 20) {
      setMaxDimension(600);
      setQuality(60);
    } else if (kb <= 50) {
      setMaxDimension(800);
      setQuality(75);
    } else if (kb <= 100) {
      setMaxDimension(1200);
      setQuality(85);
    } else {
      setMaxDimension(1600);
      setQuality(90);
    }
  };

  return (
    <div className="space-y-6">
      {!imageSrc ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-outline-variant bg-surface-container-lowest p-10 text-center transition hover:border-primary cursor-pointer"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-container text-white mb-4">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-on-surface">Upload photo or signature</h2>
          <p className="mt-1 text-sm text-on-surface-variant">Compress to 20KB, 50KB, or 100KB for exam forms. 100% private in browser.</p>
          <button type="button" className={`${buttonClass} mt-5`}>
            Select Image
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            aria-label="Select an image to resize"
            className="hidden"
          />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="space-y-4 rounded-xl bg-surface-container-low p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-on-surface-variant font-medium">Exam & Target Presets (SSC / UPSC / NTA / Signatures)</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setMaxDimension(450);
                  setQuality(75);
                  setTargetKb(50);
                }}
                className={targetKb === 50 ? buttonClass : secondaryButtonClass}
              >
                SSC Photo (3.5x4.5cm &lt;50KB)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMaxDimension(350);
                  setQuality(80);
                  setTargetKb(100);
                }}
                className={targetKb === 100 ? buttonClass : secondaryButtonClass}
              >
                UPSC Photo (&lt;100KB)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMaxDimension(350);
                  setQuality(60);
                  setTargetKb(20);
                }}
                className={targetKb === 20 ? buttonClass : secondaryButtonClass}
              >
                Govt Signature (10-20KB)
              </button>
              {[20, 50, 100, 200].map((kb) => (
                <button
                  key={kb}
                  type="button"
                  onClick={() => handlePreset(kb)}
                  className={targetKb === kb ? buttonClass : secondaryButtonClass}
                >
                  Under {kb} KB
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <div className="flex justify-between">
                  <label htmlFor="resizer-quality" className={labelClass}>Quality</label>
                  <span className="text-xs text-on-surface-variant font-medium">{quality}%</span>
                </div>
                <input
                  id="resizer-quality"
                  type="range"
                  min="10"
                  max="100"
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="mt-2 w-full accent-primary"
                />
              </div>
              <div>
                <div className="flex justify-between">
                  <label htmlFor="resizer-max-dimension" className={labelClass}>Max Resolution</label>
                  <span className="text-xs text-on-surface-variant font-medium">{maxDimension}px</span>
                </div>
                <input
                  id="resizer-max-dimension"
                  type="range"
                  min="300"
                  max="2000"
                  step="50"
                  value={maxDimension}
                  onChange={(e) => setMaxDimension(Number(e.target.value))}
                  className="mt-2 w-full accent-primary"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-lg bg-surface-container-lowest p-4 border border-outline-variant">
              <span className="text-xs text-on-surface-variant font-medium">Original Size</span>
              <p className="text-xl font-bold text-on-surface mt-1">{formatFileSize(originalSize)}</p>
            </div>
            <div className="rounded-lg bg-surface-container-lowest p-4 border border-outline-variant">
              <span className="text-xs text-on-surface-variant font-medium">New Compressed Size</span>
              <p className={`text-xl font-bold mt-1 ${currentSize / 1024 <= targetKb ? "text-primary" : "text-amber-500"}`}>
                {formatFileSize(currentSize)} {currentSize / 1024 <= targetKb ? "✓ (Fits under limit)" : "⚠️ (Adjust slider)"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setImageSrc(null);
                setCompressedUrl(null);
                imgRef.current = null;
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              className={secondaryButtonClass}
            >
              Upload Different Image
            </button>
            <a
              href={compressedUrl || "#"}
              download={`${fileName}-${targetKb}kb.jpg`}
              className={buttonClass}
            >
              Download Resized JPEG ({formatFileSize(currentSize)})
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

function PdfToolsPanel({ initialMode = "pdf-to-img" }: { initialMode?: "pdf-to-img" | "img-to-pdf" | "merge-pdf" | "split-pdf" | "compress-pdf" }) {
  const [mode, setMode] = useState<"pdf-to-img" | "img-to-pdf" | "merge-pdf" | "split-pdf" | "compress-pdf">(initialMode);
  const [pages, setPages] = useState<{ pageNumber: number; dataUrl: string; width: number; height: number }[]>([]);
  const [pdfImages, setPdfImages] = useState<{ name: string; dataUrl: string; width: number; height: number }[]>([]);
  const [pdfFiles, setPdfFiles] = useState<{ name: string; buffer: ArrayBuffer; size: number }[]>([]);
  const [splitFile, setSplitFile] = useState<{ name: string; buffer: ArrayBuffer; size: number; totalPages: number } | null>(null);
  const [pageRangesInput, setPageRangesInput] = useState("");
  const [pdfPagesInput, setPdfPagesInput] = useState("");
  const [splitPdfBlob, setSplitPdfBlob] = useState<string | null>(null);
  const [compressFile, setCompressFile] = useState<{ name: string; buffer: ArrayBuffer; size: number } | null>(null);
  const [compressPreset, setCompressPreset] = useState<"strong" | "standard" | "minimal">("standard");
  const [compressedPdfBlob, setCompressedPdfBlob] = useState<string | null>(null);
  const [compressedPdfSize, setCompressedPdfSize] = useState<number>(0);
  const [progress, setProgress] = useState("");
  const [busy, setBusy] = useState(false);
  const [format, setFormat] = useState<"jpeg" | "png">("jpeg");
  const [pdfBlob, setPdfBlob] = useState<string | null>(null);

  async function handlePdfUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setPages([]);
    setProgress("Loading PDF...");
    try {
      const { pdfToImages } = await import("@/tools/pdf-tools/logic");
      const { selectRenderPages } = await import("@/tools/image-converter/logic");
      const buf = await file.arrayBuffer();
      const result = await pdfToImages(buf, {
        format,
        scale: 2,
        pages: (totalPages) => selectRenderPages(pdfPagesInput, totalPages),
        onProgress: (done, total) => setProgress(`Rendering page ${done}/${total}`),
      });
      setPages(result);
      setProgress(`Done — ${result.length} page(s) rendered`);
    } catch (err) {
      setProgress(`Error: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleImagesUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files?.length) return;
    setBusy(true);
    setPdfBlob(null);
    setProgress("Reading images...");
    const imgs: { name: string; dataUrl: string; width: number; height: number }[] = [];
    for (const f of Array.from(files)) {
      const url = await new Promise<string>((res) => {
        const r = new FileReader();
        r.onload = () => res(r.result as string);
        r.readAsDataURL(f);
      });
      const img = new Image();
      await new Promise<void>((res) => { img.onload = () => res(); img.src = url; });
      imgs.push({ name: f.name, dataUrl: url, width: img.naturalWidth, height: img.naturalHeight });
    }
    setPdfImages(imgs);
    setProgress(`${imgs.length} image(s) ready — click Convert`);
    setBusy(false);
  }

  async function convertImagesToPdf() {
    if (!pdfImages.length) return;
    setBusy(true);
    setProgress("Generating PDF...");
    try {
      const { imagesToPdf } = await import("@/tools/pdf-tools/logic");
      const blob = await imagesToPdf(pdfImages, {
        pageSize: "fit",
        onProgress: (done, total) => setProgress(`Processing image ${done}/${total}`),
      });
      setPdfBlob(URL.createObjectURL(blob));
      setProgress("PDF ready — click Download");
    } catch (err) {
      setProgress(`Error: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleMergePdfUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files?.length) return;
    setBusy(true);
    setPdfBlob(null);
    setProgress("Reading PDF files...");
    const list: { name: string; buffer: ArrayBuffer; size: number }[] = [];
    for (const f of Array.from(files)) {
      const buf = await f.arrayBuffer();
      list.push({ name: f.name, buffer: buf, size: f.size });
    }
    setPdfFiles(list);
    setProgress(`${list.length} PDF(s) loaded. Click 'Merge PDFs' to combine.`);
    setBusy(false);
  }

  async function mergePdfFiles() {
    if (pdfFiles.length < 2) {
      setProgress("Please select at least 2 PDF files to merge.");
      return;
    }
    setBusy(true);
    setProgress("Merging PDF files in browser...");
    try {
      const { mergePdfs } = await import("@/tools/pdf-tools/logic");
      const buffers = pdfFiles.map((p) => p.buffer);
      const blob = await mergePdfs(buffers, (done, total) => setProgress(`Merging document ${done}/${total}`));
      setPdfBlob(URL.createObjectURL(blob));
      setProgress("PDFs merged successfully — click Download");
    } catch (err) {
      setProgress(`Error: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleSplitPdfUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setSplitPdfBlob(null);
    setProgress("Loading PDF inspection...");
    try {
      const buf = await file.arrayBuffer();
      const { loadScript } = await import("@/tools/pdf-tools/logic");
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js");
      // @ts-expect-error PDFLib global
      const { PDFDocument } = window.PDFLib;
      const doc = await PDFDocument.load(buf);
      const totalPages = doc.getPageCount();
      setSplitFile({ name: file.name, buffer: buf, size: file.size, totalPages });
      setPageRangesInput(`1-${Math.min(totalPages, 3)}`);
      setProgress(`PDF loaded: ${totalPages} page(s)`);
    } catch (err) {
      setProgress(`Error: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  async function extractPdfPages() {
    if (!splitFile) return;
    setBusy(true);
    setProgress("Extracting pages in browser...");
    try {
      const { splitPdf } = await import("@/tools/pdf-tools/logic");
      const { parsePageRanges } = await import("@/tools/image-converter/logic");
      const pagesToExtract = parsePageRanges(pageRangesInput, splitFile.totalPages);
      if (pagesToExtract.length === 0) {
        throw new Error("Please specify valid page numbers within the PDF's range");
      }
      const blob = await splitPdf(splitFile.buffer, pagesToExtract, (done, total) =>
        setProgress(`Extracting page ${done}/${total}`)
      );
      setSplitPdfBlob(URL.createObjectURL(blob));
      setProgress(`Extracted ${pagesToExtract.length} page(s) successfully!`);
    } catch (err) {
      setProgress(`Error: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleCompressUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setCompressedPdfBlob(null);
    setProgress("Loading PDF for compression...");
    try {
      const buf = await file.arrayBuffer();
      setCompressFile({ name: file.name, buffer: buf, size: file.size });
      setProgress(`PDF loaded: ${(file.size / 1024).toFixed(1)} KB`);
    } catch (err) {
      setProgress(`Error: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  async function runCompressPdf() {
    if (!compressFile) return;
    setBusy(true);
    setCompressedPdfBlob(null);
    setProgress("Compressing PDF in browser...");
    try {
      const { compressPdf } = await import("@/tools/pdf-tools/logic");
      const scale = compressPreset === "strong" ? 0.9 : compressPreset === "standard" ? 1.2 : 1.5;
      const quality = compressPreset === "strong" ? 0.45 : compressPreset === "standard" ? 0.65 : 0.85;

      const result = await compressPdf(compressFile.buffer, {
        scale,
        quality,
        onProgress: (done, total) => setProgress(`Processing page ${done}/${total}...`),
      });

      setCompressedPdfSize(result.compressedSize);
      setCompressedPdfBlob(URL.createObjectURL(result.blob));
      setProgress(
        `Compressed from ${(result.originalSize / 1024).toFixed(1)} KB to ${(result.compressedSize / 1024).toFixed(1)} KB!`
      );
    } catch (err) {
      setProgress(`Error: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button onClick={() => { setMode("compress-pdf"); setPages([]); setPdfBlob(null); setPdfImages([]); setPdfFiles([]); setProgress(""); }}
          className={mode === "compress-pdf" ? buttonClass : secondaryButtonClass}>
          Compress PDF
        </button>
        <button onClick={() => { setMode("split-pdf"); setPages([]); setPdfBlob(null); setPdfImages([]); setPdfFiles([]); setProgress(""); }}
          className={mode === "split-pdf" ? buttonClass : secondaryButtonClass}>
          Split PDF
        </button>
        <button onClick={() => { setMode("merge-pdf"); setPages([]); setPdfBlob(null); setPdfImages([]); setProgress(""); }}
          className={mode === "merge-pdf" ? buttonClass : secondaryButtonClass}>
          Merge PDF
        </button>
        <button onClick={() => { setMode("img-to-pdf"); setPages([]); setPdfBlob(null); setPdfImages([]); setPdfFiles([]); setProgress(""); }}
          className={mode === "img-to-pdf" ? buttonClass : secondaryButtonClass}>
          JPG → PDF
        </button>
        <button onClick={() => { setMode("pdf-to-img"); setPages([]); setPdfBlob(null); setPdfImages([]); setPdfFiles([]); setProgress(""); }}
          className={mode === "pdf-to-img" ? buttonClass : secondaryButtonClass}>
          PDF → JPG
        </button>
      </div>

      {mode === "compress-pdf" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 rounded-xl bg-surface-container-low p-3.5 text-xs text-on-surface-variant">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-700 font-bold">
              ✓
            </span>
            <span>
              <strong>100% Client-Side Compression:</strong> Documents are compressed locally via browser rendering. Zero data uploaded.
            </span>
          </div>

          <div>
            <label htmlFor="pdf-compress-upload" className="block text-sm font-medium mb-1">Upload PDF Document</label>
            <input id="pdf-compress-upload" type="file" accept="application/pdf" onChange={handleCompressUpload} disabled={busy} className={inputClass} />
          </div>

          {compressFile && (
            <div className="space-y-4 rounded-xl border border-border p-4 bg-surface-container-lowest">
              <div className="flex justify-between items-center text-sm">
                <span className="font-semibold truncate max-w-xs">{compressFile.name}</span>
                <span className="text-xs text-muted-foreground">Original: {(compressFile.size / 1024).toFixed(1)} KB</span>
              </div>

              <div>
                <p className="block text-xs font-semibold uppercase text-muted-foreground mb-2">Compression Level</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setCompressPreset("strong")}
                    className={`p-3 rounded-lg border text-left transition ${
                      compressPreset === "strong"
                        ? "border-primary bg-primary/10 text-primary font-semibold"
                        : "border-border hover:bg-surface-container-low"
                    }`}
                  >
                    <div className="text-xs font-bold">Strong Compression</div>
                    <div className="text-[11px] text-muted-foreground">Target &lt;100KB–200KB for exam forms</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompressPreset("standard")}
                    className={`p-3 rounded-lg border text-left transition ${
                      compressPreset === "standard"
                        ? "border-primary bg-primary/10 text-primary font-semibold"
                        : "border-border hover:bg-surface-container-low"
                    }`}
                  >
                    <div className="text-xs font-bold">Standard (Recommended)</div>
                    <div className="text-[11px] text-muted-foreground">Balanced size and crisp readability</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompressPreset("minimal")}
                    className={`p-3 rounded-lg border text-left transition ${
                      compressPreset === "minimal"
                        ? "border-primary bg-primary/10 text-primary font-semibold"
                        : "border-border hover:bg-surface-container-low"
                    }`}
                  >
                    <div className="text-xs font-bold">Minimal (High Quality)</div>
                    <div className="text-[11px] text-muted-foreground">Light compression for print & docs</div>
                  </button>
                </div>
              </div>

              <button onClick={runCompressPdf} disabled={busy} className={buttonClass}>
                {busy ? "Compressing PDF..." : "Compress PDF"}
              </button>

              {compressedPdfBlob && (
                <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-emerald-800">Compression Completed!</p>
                    <p className="text-xs text-muted-foreground">
                      New size: {(compressedPdfSize / 1024).toFixed(1)} KB (
                      {Math.round((1 - compressedPdfSize / compressFile.size) * 100)}% reduction)
                    </p>
                  </div>
                  <a
                    href={compressedPdfBlob}
                    download={`compressed-${compressFile.name}`}
                    className={buttonClass}
                  >
                    Download Compressed PDF
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {mode === "split-pdf" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 rounded-xl bg-surface-container-low p-3.5 text-xs text-on-surface-variant">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-700 font-bold">
              ✓
            </span>
            <span>
              <strong>100% Client-Side Extraction:</strong> Your PDF pages are extracted locally inside your browser. No files are uploaded to any server.
            </span>
          </div>

          <div>
            <label htmlFor="pdf-split-upload" className="block text-sm font-medium mb-1">Upload PDF to Split</label>
            <input id="pdf-split-upload" type="file" accept="application/pdf" onChange={handleSplitPdfUpload} disabled={busy} className={inputClass} />
          </div>

          {splitFile && (
            <div className="space-y-3 rounded-lg border border-border p-4 bg-surface-container-lowest">
              <div className="flex justify-between items-center text-sm">
                <span className="font-medium truncate max-w-xs">{splitFile.name}</span>
                <span className="text-muted-foreground">{splitFile.totalPages} total page(s)</span>
              </div>

              <div>
                <label htmlFor="pdf-split-ranges" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                  Pages to Extract (e.g. 1-3, 5, 8)
                </label>
                <input
                  id="pdf-split-ranges"
                  type="text"
                  value={pageRangesInput}
                  onChange={(e) => setPageRangesInput(e.target.value)}
                  placeholder={`1-${splitFile.totalPages}`}
                  className={inputClass}
                  disabled={busy}
                />
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  onClick={() => setPageRangesInput("1")}
                  className="text-xs px-2.5 py-1 rounded bg-secondary text-secondary-foreground hover:bg-secondary/80"
                >
                  First Page Only
                </button>
                <button
                  onClick={() => setPageRangesInput(`1-${Math.min(splitFile.totalPages, 5)}`)}
                  className="text-xs px-2.5 py-1 rounded bg-secondary text-secondary-foreground hover:bg-secondary/80"
                >
                  Pages 1–{Math.min(splitFile.totalPages, 5)}
                </button>
                <button
                  onClick={() => setPageRangesInput(`1-${splitFile.totalPages}`)}
                  className="text-xs px-2.5 py-1 rounded bg-secondary text-secondary-foreground hover:bg-secondary/80"
                >
                  All Pages
                </button>
              </div>

              <button
                onClick={extractPdfPages}
                disabled={busy || !pageRangesInput.trim()}
                className={buttonClass}
              >
                {busy ? "Processing..." : "Extract Selected Pages"}
              </button>
            </div>
          )}

          {progress && <p className="text-sm font-medium text-primary">{progress}</p>}

          {splitPdfBlob && (
            <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-emerald-800">Split PDF Ready</p>
                <p className="text-xs text-muted-foreground">Original pages extracted safely into new PDF.</p>
              </div>
              <a
                href={splitPdfBlob}
                download={splitFile ? `split-${splitFile.name}` : "split.pdf"}
                className={buttonClass}
              >
                Download Split PDF
              </a>
            </div>
          )}
        </div>
      )}

      {mode === "merge-pdf" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 rounded-xl bg-surface-container-low p-3.5 text-xs text-on-surface-variant">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-700 font-bold">
              ✓
            </span>
            <span>
              <strong>100% Client-Side:</strong> Your PDF files are merged directly on your device. Zero server upload, complete privacy for certificates, marksheets, and Aadhaar.
            </span>
          </div>

          <label htmlFor="pdf-merge-upload" className={labelClass}>Select 2 or more PDF files to combine:</label>
          <input id="pdf-merge-upload" type="file" accept=".pdf" multiple onChange={handleMergePdfUpload} disabled={busy} className={inputClass} />
          {progress && <p className="text-sm font-medium text-on-surface-variant">{progress}</p>}

          {pdfFiles.length > 0 && (
            <div className="space-y-2 rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
              <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                Files to Merge ({pdfFiles.length}):
              </span>
              <ul className="divide-y divide-outline-variant text-sm">
                {pdfFiles.map((f, idx) => (
                  <li key={idx} className="py-1.5 flex justify-between items-center text-on-surface">
                    <span className="truncate max-w-xs">{idx + 1}. {f.name}</span>
                    <span className="text-xs text-on-surface-variant">{(f.size / 1024).toFixed(1)} KB</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {pdfFiles.length >= 2 && !pdfBlob && (
            <button onClick={mergePdfFiles} disabled={busy} className={`${buttonClass} w-full py-3 text-base`}>
              Merge {pdfFiles.length} PDFs into Single File
            </button>
          )}

          {pdfBlob && (
            <div className="pt-2">
              <a href={pdfBlob} download="merged-document.pdf" className={`${buttonClass} w-full py-3 text-base font-semibold`}>
                Download Merged PDF
              </a>
            </div>
          )}
        </div>
      )}

      {mode === "pdf-to-img" && (
        <div className="space-y-4">
          <div className="flex gap-3 items-center">
            <label htmlFor="pdf-format" className="text-sm font-medium">Output Image Format:</label>
            <select id="pdf-format" value={format} onChange={(e) => setFormat(e.target.value as "jpeg" | "png")}
              className={inputClass}>
              <option value="jpeg">JPG / JPEG (Compact file size)</option>
              <option value="png">PNG (High quality lossless)</option>
            </select>
          </div>
          <div>
            <label htmlFor="pdf-pages" className={labelClass}>Pages (optional — blank = all pages, type before uploading):</label>
            <input id="pdf-pages" type="text" value={pdfPagesInput} onChange={(e) => setPdfPagesInput(e.target.value)} disabled={busy} placeholder="e.g. 1, 3-5" className={inputClass} />
          </div>
          <input type="file" accept=".pdf,application/pdf" onChange={handlePdfUpload} disabled={busy} aria-label="Upload a PDF to convert to images" className={inputClass} />
          {progress && <p className="text-sm text-muted-foreground">{progress}</p>}
          {pages.length > 0 && (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs text-muted-foreground">{pages.length} page(s) extracted</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {pages.map((p) => (
                  <div key={p.pageNumber} className="border rounded p-2 text-center bg-card">
                    <img src={p.dataUrl} alt={`Preview of PDF page ${p.pageNumber}`} className="max-h-48 mx-auto object-contain rounded" />
                    <a href={p.dataUrl} download={`page-${p.pageNumber}.${format === "jpeg" ? "jpg" : "png"}`}
                      className={`${secondaryButtonClass} mt-2 inline-block text-xs`}>
                      Download Page {p.pageNumber}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {mode === "img-to-pdf" && (
        <div className="space-y-4">
          <div className="p-3 bg-muted/40 rounded-lg text-xs text-muted-foreground">
            Supports all image formats: <strong>JPG, PNG, WebP, GIF, SVG, BMP, AVIF</strong>. Images are auto-fit into high-resolution PDF pages in browser.
          </div>
          <input
            type="file"
            accept="image/*,.jpg,.jpeg,.png,.webp,.gif,.svg,.bmp,.avif"
            multiple
            onChange={handleImagesUpload}
            disabled={busy}
            aria-label="Upload images to combine into a PDF"
            className={inputClass}
          />
          {progress && <p className="text-sm text-muted-foreground">{progress}</p>}
          {pdfImages.length > 0 && (
            <div className="space-y-2 rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
              <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                Images in PDF order ({pdfImages.length}):
              </span>
              <ul className="divide-y divide-outline-variant text-sm">
                {pdfImages.map((img, idx) => (
                  <li key={`${img.name}-${idx}`} className="py-1.5 flex justify-between items-center gap-2 text-on-surface">
                    <span className="truncate max-w-xs">{idx + 1}. {img.name}</span>
                    <span className="flex gap-2 shrink-0">
                      <button type="button" disabled={busy || idx === 0} aria-label={`Move ${img.name} up`}
                        onClick={() => { setPdfImages(moveItem(pdfImages, idx, -1)); setPdfBlob(null); }}
                        className={secondaryButtonClass}>Move up</button>
                      <button type="button" disabled={busy || idx === pdfImages.length - 1} aria-label={`Move ${img.name} down`}
                        onClick={() => { setPdfImages(moveItem(pdfImages, idx, 1)); setPdfBlob(null); }}
                        className={secondaryButtonClass}>Move down</button>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {pdfImages.length > 0 && !pdfBlob && (
            <button onClick={convertImagesToPdf} disabled={busy} className={buttonClass}>
              Convert {pdfImages.length} Image(s) to PDF
            </button>
          )}
          {pdfBlob && (
            <a href={pdfBlob} download="converted.pdf" className={buttonClass}>
              Download PDF
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function RotatePdfPanel() {
  const [file, setFile] = useState<File | null>(null);
  const [rotation, setRotation] = useState<90 | 180 | 270>(90);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [rotatedBlobUrl, setRotatedBlobUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [pagesInput, setPagesInput] = useState("");

  async function handleRotate() {
    if (!file) return;
    setBusy(true);
    setErrorMsg("");
    setRotatedBlobUrl(null);
    setProgress("Rotating PDF document...");

    try {
      const { rotatePdf, loadScript } = await import("@/tools/pdf-tools/logic");
      const buffer = await file.arrayBuffer();
      let pageNumbers: number[] | undefined;
      if (pagesInput.trim()) {
        const { selectRotatePages } = await import("@/tools/image-converter/logic");
        await loadScript("https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js");
        // @ts-expect-error PDFLib global
        const { PDFDocument } = window.PDFLib;
        const totalPages = (await PDFDocument.load(buffer)).getPageCount();
        pageNumbers = selectRotatePages(pagesInput, totalPages);
        if (!pageNumbers || pageNumbers.length === 0) {
          throw new Error("Please specify valid page numbers within the PDF's range");
        }
      }
      const rotatedBlob = await rotatePdf(buffer, rotation, pageNumbers);
      const url = URL.createObjectURL(rotatedBlob);
      setRotatedBlobUrl(url);
      setProgress(
        pageNumbers
          ? `Done! Rotated ${pageNumbers.length} page(s) by ${rotation}°.`
          : `Done! Document rotated by ${rotation}°.`
      );
    } catch (err) {
      setErrorMsg(`Rotation failed: ${(err as Error).message}`);
      setProgress("");
    } finally {
      setBusy(false);
    }
  }

  const outputFilename = file
    ? file.name.replace(/\.pdf$/i, "") + `-rotated-${rotation}deg.pdf`
    : "rotated.pdf";

  return (
    <div className="space-y-6">
      <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary/50 transition">
        <label className="cursor-pointer block">
          <input
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFile(f);
                setRotatedBlobUrl(null);
                setErrorMsg("");
                setProgress("");
              }
            }}
          />
          <div className="text-4xl mb-2">🔄</div>
          <span className="font-medium text-foreground block">
            {file ? file.name : "Select or Drop PDF File"}
          </span>
          <span className="text-xs text-muted-foreground mt-1 block">
            {file ? `${(file.size / 1024).toFixed(1)} KB — Click to change` : "Permanently rotate upside-down or sideways pages • 100% Client-Side"}
          </span>
        </label>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-muted-foreground block">
          Rotation Angle
        </p>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { deg: 90, label: "90° Right", icon: "↷" },
              { deg: 180, label: "180° Flip", icon: "🔃" },
              { deg: 270, label: "90° Left", icon: "↶" },
            ] as const
          ).map((item) => (
            <button
              key={item.deg}
              type="button"
              onClick={() => setRotation(item.deg)}
              className={`p-3 rounded-lg border text-center transition text-xs flex flex-col items-center gap-1 ${
                rotation === item.deg
                  ? "border-primary bg-primary/10 text-primary font-medium"
                  : "border-border hover:bg-card/50"
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-bold">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="pdf-rotate-pages" className="text-xs font-semibold text-muted-foreground block">
          Pages to Rotate (optional — blank = all pages)
        </label>
        <input
          id="pdf-rotate-pages"
          type="text"
          value={pagesInput}
          onChange={(e) => setPagesInput(e.target.value)}
          placeholder="e.g. 1, 3-5"
          className={inputClass}
          disabled={busy}
        />
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground bg-card/50 p-3 rounded-lg border border-border">
        <span>🔒</span>
        <span>
          <strong>100% On-Device:</strong> Document stays in your local browser memory. Zero bytes sent to any cloud server.
        </span>
      </div>

      {errorMsg && (
        <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-lg">
          {errorMsg}
        </div>
      )}

      {progress && (
        <div className="p-3 bg-primary/10 border border-primary/20 text-primary text-sm rounded-lg flex items-center gap-2">
          {busy && <span className="inline-block animate-spin">⏳</span>}
          <span>{progress}</span>
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={handleRotate}
          disabled={!file || busy}
          className="flex-1 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 transition"
        >
          {busy ? "Rotating..." : `Rotate PDF by ${rotation}°`}
        </button>

        {rotatedBlobUrl && (
          <a
            href={rotatedBlobUrl}
            download={outputFilename}
            className="flex-1 px-4 py-2.5 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 text-center transition flex items-center justify-center gap-2"
          >
            <span>⬇️</span> Download {outputFilename}
          </a>
        )}
      </div>
    </div>
  );
}

function PdfToWordPanel() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [docxBlobUrl, setDocxBlobUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [extractedPages, setExtractedPages] = useState<number>(0);

  async function handleConvert() {
    if (!file) return;
    setBusy(true);
    setErrorMsg("");
    setDocxBlobUrl(null);
    setProgress("Reading PDF file...");

    try {
      const { extractPdfText, pdfTextToDocx } = await import("@/tools/pdf-to-word/logic");
      const buffer = await file.arrayBuffer();

      setProgress("Extracting text layer...");
      const pages = await extractPdfText(buffer, (done, total) => {
        setProgress(`Extracting text: page ${done} of ${total}...`);
      });

      setExtractedPages(pages.length);
      setProgress("Generating Word document (.docx)...");

      const docxBlob = await pdfTextToDocx(pages, (done, total) => {
        setProgress(`Formatting DOCX: page ${done} of ${total}...`);
      });

      const url = URL.createObjectURL(docxBlob);
      setDocxBlobUrl(url);
      setProgress("Done! Document converted successfully.");
    } catch (err) {
      setErrorMsg(`Conversion failed: ${(err as Error).message}`);
      setProgress("");
    } finally {
      setBusy(false);
    }
  }

  const outputFilename = file ? file.name.replace(/\.pdf$/i, ".docx") : "converted.docx";

  return (
    <div className="space-y-6">
      <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary/50 transition">
        <label className="cursor-pointer block">
          <input
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFile(f);
                setDocxBlobUrl(null);
                setErrorMsg("");
                setProgress("");
              }
            }}
          />
          <div className="text-4xl mb-2">📄</div>
          <span className="font-medium text-foreground block">
            {file ? file.name : "Select or Drop PDF File"}
          </span>
          <span className="text-xs text-muted-foreground mt-1 block">
            {file ? `${(file.size / 1024).toFixed(1)} KB — Click to change` : "Digital PDFs with text layer • 100% Client-Side"}
          </span>
        </label>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground bg-card/50 p-3 rounded-lg border border-border">
        <span>🔒</span>
        <span>
          <strong>100% Private:</strong> Your document is processed in browser memory and never uploaded to any server.
        </span>
      </div>

      {errorMsg && (
        <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-lg">
          {errorMsg}
        </div>
      )}

      {progress && (
        <div className="p-3 bg-primary/10 border border-primary/20 text-primary text-sm rounded-lg flex items-center gap-2">
          {busy && <span className="inline-block animate-spin">⏳</span>}
          <span>{progress}</span>
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={handleConvert}
          disabled={!file || busy}
          className="flex-1 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 transition"
        >
          {busy ? "Converting..." : "Convert to Word (DOCX)"}
        </button>

        {docxBlobUrl && (
          <a
            href={docxBlobUrl}
            download={outputFilename}
            className="flex-1 px-4 py-2.5 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 text-center transition flex items-center justify-center gap-2"
          >
            <span>⬇️</span> Download {outputFilename}
          </a>
        )}
      </div>

      {extractedPages > 0 && (
        <p className="text-xs text-muted-foreground text-center">
          Extracted {extractedPages} page(s) into editable Microsoft Word (.docx) format.
        </p>
      )}
    </div>
  );
}

function Mp4ToMp3Panel() {
  const [file, setFile] = useState<File | null>(null);
  const [bitrate, setBitrate] = useState<"128k" | "192k" | "320k">("192k");
  const [format, setFormat] = useState<"mp3" | "wav">("mp3");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [mp3BlobUrl, setMp3BlobUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [progressPct, setProgressPct] = useState<number>(0);

  async function handleConvert() {
    if (!file) return;
    setBusy(true);
    setErrorMsg("");
    setMp3BlobUrl(null);
    setProgress("Loading FFmpeg WebAssembly engine...");
    setProgressPct(5);

    try {
      const { videoToMp3 } = await import("@/tools/mp4-to-mp3/logic");

      const mp3Blob = await videoToMp3(file, {
        bitrate,
        format,
        onProgress: (p) => {
          const pct = Math.round(p.ratio * 100);
          setProgressPct(pct);
          setProgress(`Processing audio: ${pct}%`);
        },
      });

      const url = URL.createObjectURL(mp3Blob);
      setMp3BlobUrl(url);
      setProgress("Done! Audio extracted successfully.");
      setProgressPct(100);
    } catch (err) {
      const msg = err instanceof Error && err.message ? err.message : "unknown error — the file may have no audio track or be in an unsupported format.";
      setErrorMsg(`Extraction failed: ${msg}`);
      setProgress("");
      setProgressPct(0);
    } finally {
      setBusy(false);
    }
  }

  const outputFilename = file
    ? file.name.replace(/\.[^/.]+$/, "") + "." + format
    : "audio." + format;

  return (
    <div className="space-y-6">
      <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary/50 transition">
        <label className="cursor-pointer block">
          <input
            type="file"
            accept="video/*,.mp4,.mkv,.avi,.mov,.webm"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFile(f);
                setMp3BlobUrl(null);
                setErrorMsg("");
                setProgress("");
                setProgressPct(0);
              }
            }}
          />
          <div className="text-4xl mb-2">🎬</div>
          <span className="font-medium text-foreground block">
            {file ? file.name : "Select or Drop Video File"}
          </span>
          <span className="text-xs text-muted-foreground mt-1 block">
            {file
              ? `${file.size >= 1048576 ? (file.size / (1024 * 1024)).toFixed(1) + " MB" : Math.max(1, Math.round(file.size / 1024)) + " KB"} — Click to change`
              : "MP4, MKV, AVI, MOV, WebM • 100% Client-Side FFmpeg"}
          </span>
        </label>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-muted-foreground block">
          Output Format
        </p>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { id: "mp3", label: "MP3", desc: "Compressed, small file" },
              { id: "wav", label: "WAV", desc: "Uncompressed, much larger" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={format === item.id}
              onClick={() => { setFormat(item.id); setMp3BlobUrl(null); }}
              className={`p-2.5 rounded-lg border text-left transition text-xs ${
                format === item.id
                  ? "border-primary bg-primary/10 text-primary font-medium"
                  : "border-border hover:bg-card/50"
              }`}
            >
              <div className="font-bold">{item.label}</div>
              <div className="text-muted-foreground">{item.desc}</div>
            </button>
          ))}
        </div>
        {format === "wav" && (
          <p className="text-xs text-muted-foreground">
            WAV is uncompressed, so bitrate does not apply — expect a much larger file than MP3.
          </p>
        )}
      </div>

      {format === "mp3" && (
      <div className="space-y-2">
        <p className="text-xs font-semibold text-muted-foreground block">
          Audio Bitrate (Quality)
        </p>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: "128k", label: "128 kbps", desc: "Compact size" },
              { id: "192k", label: "192 kbps", desc: "Balanced (Recommended)" },
              { id: "320k", label: "320 kbps", desc: "High quality" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setBitrate(item.id)}
              className={`p-2.5 rounded-lg border text-left transition text-xs ${
                bitrate === item.id
                  ? "border-primary bg-primary/10 text-primary font-medium"
                  : "border-border hover:bg-card/50"
              }`}
            >
              <div className="font-bold">{item.label}</div>
              <div className="text-muted-foreground">{item.desc}</div>
            </button>
          ))}
        </div>
      </div>
      )}

      <div className="flex items-center gap-2 text-xs text-muted-foreground bg-card/50 p-3 rounded-lg border border-border">
        <span>⚡</span>
        <span>
          <strong>WASM Powered:</strong> First run downloads the ~25MB FFmpeg engine once; browser caches it for instant offline conversions.
        </span>
      </div>

      {errorMsg && (
        <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-lg">
          {errorMsg}
        </div>
      )}

      {progress && (
        <div className="space-y-1">
          <div className="p-3 bg-primary/10 border border-primary/20 text-primary text-sm rounded-lg flex items-center justify-between">
            <div className="flex items-center gap-2">
              {busy && <span className="inline-block animate-spin">⏳</span>}
              <span>{progress}</span>
            </div>
            {progressPct > 0 && <span className="font-mono text-xs">{progressPct}%</span>}
          </div>
          {busy && progressPct > 0 && (
            <div className="w-full bg-border rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-primary h-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={handleConvert}
          disabled={!file || busy}
          className="flex-1 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 transition"
        >
          {busy ? "Extracting..." : `Extract ${format.toUpperCase()} Audio`}
        </button>

        {mp3BlobUrl && (
          <a
            href={mp3BlobUrl}
            download={outputFilename}
            className="flex-1 px-4 py-2.5 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 text-center transition flex items-center justify-center gap-2"
          >
            <span>⬇️</span> Download {outputFilename}
          </a>
        )}
      </div>
    </div>
  );
}

function BarcodePanel() {
  const [format, setFormat] = useState<BarcodeFormat>("ean13");
  const [text, setText] = useState("590123412345");
  const [barHeight, setBarHeight] = useState(100);
  const [narrow, setNarrow] = useState(2);
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BarcodeResult | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const QUIET = 10; // quiet-zone width in narrow units, each side

  useEffect(() => {
    void (async () => {
      const { encodeBarcode } = await import("@/tools/barcode-generator/logic");
      const r = encodeBarcode(text, format);
      if (r.valid) {
        setResult(r);
        setError(null);
      } else {
        setResult(null);
        setError(r.error ?? "Could not generate barcode.");
      }
    })();
  }, [text, format]);

  const totalUnits = useMemo(() => {
    if (!result?.bars) return 0;
    return result.bars.reduce((sum, b) => sum + b.units, 0) + QUIET * 2;
  }, [result]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !result?.bars) return;
    const width = Math.max(1, totalUnits * narrow);
    const height = barHeight;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = fgColor;
    let x = QUIET * narrow;
    for (const el of result.bars) {
      const w = el.units * narrow;
      if (el.bar) ctx.fillRect(x, 0, w, height);
      x += w;
    }
  }, [result, totalUnits, narrow, barHeight, fgColor, bgColor]);

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas || !result) return;
    trackEvent("tool_download_file", { tool_id: "barcode-generator", format: "png" });
    const a = document.createElement("a");
    a.download = "barcode.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  const downloadSvg = () => {
    if (!result?.bars) return;
    trackEvent("tool_download_file", { tool_id: "barcode-generator", format: "svg" });
    const width = totalUnits * narrow;
    const height = barHeight + 24;
    let x = QUIET * narrow;
    let rects = `<rect width="${width}" height="${height}" fill="${bgColor}"/>`;
    for (const el of result.bars) {
      const w = el.units * narrow;
      if (el.bar) rects += `<rect x="${x}" y="0" width="${w}" height="${barHeight}" fill="${fgColor}"/>`;
      x += w;
    }
    const label = result.humanText ?? "";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${rects}<text x="${width / 2}" y="${barHeight + 18}" font-family="monospace" font-size="14" text-anchor="middle" fill="${fgColor}">${label}</text></svg>`;
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const a = document.createElement("a");
    a.download = "barcode.svg";
    a.href = URL.createObjectURL(blob);
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const placeholder =
    format === "code39" ? "e.g. TULYRO-123" : format === "ean13" ? "e.g. 590123412345" : "e.g. 03600029145";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="barcode-format" className="text-xs font-semibold uppercase text-muted-foreground mb-1 block">Format</label>
          <select
            id="barcode-format"
            value={format}
            onChange={(e) => {
              const f = e.target.value as BarcodeFormat;
              setFormat(f);
              setText(f === "code39" ? "TULYRO-123" : f === "ean13" ? "590123412345" : "03600029145");
            }}
            className="text-xs p-2 rounded border bg-card"
          >
            <option value="code39">Code 39 (text &amp; labels)</option>
            <option value="ean13">EAN-13 (retail)</option>
            <option value="upca">UPC-A (US retail)</option>
          </select>
        </div>
        <div className="flex-1 min-w-52">
          <label htmlFor="barcode-text" className="text-xs font-semibold uppercase text-muted-foreground mb-1 block">
            {format === "code39" ? "Text" : "Digits"}
          </label>
          <input
            id="barcode-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full p-2 font-mono text-sm rounded border bg-card focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder={placeholder}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label htmlFor="barcode-height" className="text-xs text-muted-foreground">Bar height (px)</label>
          <input
            id="barcode-height"
            type="number"
            value={barHeight}
            onChange={(e) => setBarHeight(Math.min(200, Math.max(40, Number(e.target.value) || 100)))}
            min={40}
            max={200}
            className="w-full p-2 rounded border bg-card text-sm"
          />
        </div>
        <div>
          <label htmlFor="barcode-narrow" className="text-xs text-muted-foreground">Narrow bar (px)</label>
          <input
            id="barcode-narrow"
            type="number"
            value={narrow}
            onChange={(e) => setNarrow(Math.min(4, Math.max(1, Number(e.target.value) || 2)))}
            min={1}
            max={4}
            className="w-full p-2 rounded border bg-card text-sm"
          />
        </div>
        <div>
          <label htmlFor="barcode-fg" className="text-xs text-muted-foreground">Bar color</label>
          <input
            id="barcode-fg"
            type="color"
            value={fgColor}
            onChange={(e) => setFgColor(e.target.value)}
            className="w-full h-10 cursor-pointer rounded"
          />
        </div>
        <div>
          <label htmlFor="barcode-bg" className="text-xs text-muted-foreground">Background</label>
          <input
            id="barcode-bg"
            type="color"
            value={bgColor}
            onChange={(e) => setBgColor(e.target.value)}
            className="w-full h-10 cursor-pointer rounded"
          />
        </div>
      </div>

      {error ? (
        <div role="alert" className="rounded-xl border border-error/20 bg-error-container/20 p-4 font-body-md text-error">
          {error}
        </div>
      ) : (
        <div className="space-y-3 rounded-xl bg-surface-container-lowest p-6 shadow-card">
          <div className="flex justify-center overflow-x-auto bg-white rounded-lg p-4">
            <canvas ref={canvasRef} role="img" aria-label={`Barcode for ${text}`} className="max-w-full" style={{ imageRendering: "pixelated" }} />
          </div>
          {result?.humanText && (
            <p className="text-center font-mono text-sm tracking-[0.3em] text-on-surface">{result.humanText}</p>
          )}
          <div className="flex justify-center gap-2">
            <button type="button" onClick={downloadPng} className="px-3 py-1.5 bg-primary text-primary-foreground rounded text-xs font-medium hover:opacity-90">
              Download PNG
            </button>
            <button type="button" onClick={downloadSvg} className="px-3 py-1.5 border rounded text-xs font-medium hover:bg-muted">
              Download SVG
            </button>
          </div>
          <p className="text-center font-body-sm text-xs text-on-surface-variant">
            {format === "code39"
              ? "Code 39 encodes A–Z, 0–9 and - . space $ / + %. Leave a blank quiet zone on both sides when printing."
              : "Check digit calculated automatically. Print at least 2 cm tall with a clear quiet zone on both sides."}
          </p>
        </div>
      )}
    </div>
  );
}

function QrCodePanel() {
  const [mode, setMode] = useState<"text" | "wifi" | "contact">("text");
  const [text, setText] = useState("https://tulyro.online");
  const [ssid, setSsid] = useState("");
  const [wifiPassword, setWifiPassword] = useState("");
  const [security, setSecurity] = useState<WifiSecurity>("WPA");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactOrg, setContactOrg] = useState("");
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const [logoName, setLogoName] = useState("");
  const payload = mode === "wifi"
    ? (ssid.trim() ? wifiPayload({ ssid: ssid.trim(), password: wifiPassword, security }) : "")
    : mode === "contact"
      ? (contactName.trim() ? vCardPayload({ name: contactName, phone: contactPhone, email: contactEmail, org: contactOrg }) : "")
      : text;
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [size, setSize] = useState(256);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const qrLibRef = useRef<unknown>(null);

  useEffect(() => {
    // Lazy-load qr-code-styling or fallback to simple canvas QR
    async function loadLib() {
      try {
        // Use the lightweight CDN qrcode generator
        const script = document.createElement("script");
        script.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
        script.onload = () => { qrLibRef.current = true; setReady(true); };
        document.head.appendChild(script);
      } catch {
        setErrorMsg("Failed to load QR library");
      }
    }
    loadLib();
  }, []);

  useEffect(() => {
    if (!ready || !payload.trim()) return;
    const container = document.getElementById("qr-render-target");
    if (!container) return;
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
    try {
      // @ts-expect-error QRCode from CDN
      new window.QRCode(container, {
        text: payload.trim(),
        width: size,
        height: size,
        colorDark: fgColor,
        colorLight: bgColor,
        correctLevel: 2, // H — highest level, required when a centre logo covers modules
      });
      if (logoImg) {
        const canvas = container.querySelector("canvas");
        const ctx = canvas?.getContext("2d");
        if (canvas && ctx) {
          const { logo, backing } = qrLogoBox(canvas.width);
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          if (typeof ctx.roundRect === "function") ctx.roundRect(backing.x, backing.y, backing.size, backing.size, backing.radius);
          else ctx.rect(backing.x, backing.y, backing.size, backing.size);
          ctx.fill();
          const scale = Math.min(logo.size / logoImg.naturalWidth, logo.size / logoImg.naturalHeight);
          const w = logoImg.naturalWidth * scale;
          const h = logoImg.naturalHeight * scale;
          ctx.drawImage(logoImg, logo.x + (logo.size - w) / 2, logo.y + (logo.size - h) / 2, w, h);
          const preview = container.querySelector("img");
          if (preview) preview.src = canvas.toDataURL("image/png");
        }
      }
      setErrorMsg("");
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  }, [ready, payload, fgColor, bgColor, size, logoImg]);

  function onLogoChange(file: File | undefined) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { setLogoImg(img); setLogoName(file.name); };
    img.onerror = () => { URL.revokeObjectURL(url); setErrorMsg("Could not load that logo image."); };
    img.src = url;
  }

  function downloadQr(fmt: "png" | "svg") {
    trackEvent("tool_download_file", { tool_id: "qr-code-generator", format: fmt });
    const container = document.getElementById("qr-render-target");
    const canvas = container?.querySelector("canvas");
    if (!canvas) return;
    if (fmt === "png") {
      const a = document.createElement("a");
      a.download = "qrcode.png";
      a.href = canvas.toDataURL("image/png");
      a.click();
    } else {
      // Simple SVG export from canvas pixel data
      const ctx = canvas.getContext("2d")!;
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixelSize = canvas.width;
      let svgParts = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pixelSize} ${pixelSize}" width="${size}" height="${size}">`;
      svgParts += `<rect width="${pixelSize}" height="${pixelSize}" fill="${bgColor}"/>`;
      for (let y = 0; y < pixelSize; y++) {
        for (let x = 0; x < pixelSize; x++) {
          const idx = (y * pixelSize + x) * 4;
          const r = imgData.data[idx], g = imgData.data[idx + 1], b = imgData.data[idx + 2];
          if (r < 128 && g < 128 && b < 128) {
            svgParts += `<rect x="${x}" y="${y}" width="1" height="1" fill="${fgColor}"/>`;
          }
        }
      }
      svgParts += "</svg>";
      const blob = new Blob([svgParts], { type: "image/svg+xml" });
      const a = document.createElement("a");
      a.download = "qrcode.svg";
      a.href = URL.createObjectURL(blob);
      a.click();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button type="button" aria-pressed={mode === "text"} onClick={() => setMode("text")} className={mode === "text" ? buttonClass : secondaryButtonClass}>Text / URL</button>
        <button type="button" aria-pressed={mode === "wifi"} onClick={() => setMode("wifi")} className={mode === "wifi" ? buttonClass : secondaryButtonClass}>WiFi</button>
        <button type="button" aria-pressed={mode === "contact"} onClick={() => setMode("contact")} className={mode === "contact" ? buttonClass : secondaryButtonClass}>Contact</button>
      </div>

      {mode === "text" ? (
        <div className="space-y-3">
          <label htmlFor="qr-content" className="text-sm font-medium">Content (URL, text, etc.)</label>
          <textarea id="qr-content" value={text} onChange={(e) => setText(e.target.value)}
            rows={3} className={inputClass} placeholder="https://example.com" />
        </div>
      ) : mode === "wifi" ? (
        <div className="space-y-3">
          <div>
            <label htmlFor="qr-ssid" className="text-sm font-medium">Network name (SSID)</label>
            <input id="qr-ssid" value={ssid} onChange={(e) => setSsid(e.target.value)} className={inputClass} placeholder="HomeNet" />
          </div>
          <div>
            <label htmlFor="qr-wifi-password" className="text-sm font-medium">Password</label>
            <input id="qr-wifi-password" value={wifiPassword} onChange={(e) => setWifiPassword(e.target.value)} disabled={security === "nopass"} className={inputClass} placeholder="WiFi password" />
          </div>
          <div>
            <label htmlFor="qr-wifi-security" className="text-sm font-medium">Security</label>
            <select id="qr-wifi-security" value={security} onChange={(e) => setSecurity(e.target.value as WifiSecurity)} className={inputClass}>
              <option value="WPA">WPA / WPA2</option>
              <option value="WEP">WEP</option>
              <option value="nopass">None (open network)</option>
            </select>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div>
            <label htmlFor="qr-contact-name" className="text-sm font-medium">Name</label>
            <input id="qr-contact-name" value={contactName} onChange={(e) => setContactName(e.target.value)} className={inputClass} placeholder="Full name" />
          </div>
          <div>
            <label htmlFor="qr-contact-phone" className="text-sm font-medium">Phone (optional)</label>
            <input id="qr-contact-phone" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className={inputClass} placeholder="+91 99999 99999" />
          </div>
          <div>
            <label htmlFor="qr-contact-email" className="text-sm font-medium">Email (optional)</label>
            <input id="qr-contact-email" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className={inputClass} placeholder="name@example.com" />
          </div>
          <div>
            <label htmlFor="qr-contact-org" className="text-sm font-medium">Organisation (optional)</label>
            <input id="qr-contact-org" value={contactOrg} onChange={(e) => setContactOrg(e.target.value)} className={inputClass} placeholder="Company" />
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label htmlFor="qr-fg" className="text-xs text-muted-foreground">Foreground</label>
          <input id="qr-fg" type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)}
            className="w-full h-10 cursor-pointer rounded" />
        </div>
        <div>
          <label htmlFor="qr-bg" className="text-xs text-muted-foreground">Background</label>
          <input id="qr-bg" type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)}
            className="w-full h-10 cursor-pointer rounded" />
        </div>
        <div>
          <label htmlFor="qr-size" className="text-xs text-muted-foreground">Size (px)</label>
          <input id="qr-size" type="number" value={size} onChange={(e) => setSize(Number(e.target.value))}
            min={64} max={1024} step={32} className={inputClass} />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="qr-logo" className="text-sm font-medium">Centre logo (optional)</label>
        <input key={logoImg ? "logo-set" : "logo-empty"} id="qr-logo" type="file" accept="image/*" className={inputClass}
          onChange={(e) => onLogoChange(e.target.files?.[0])} />
        {logoImg ? (
          <div className="flex items-center gap-2">
            <p className="text-sm text-muted-foreground">{logoName} — centred at 20% of the code width, error correction Level H. Logo applies to the PNG download; test-scan before printing.</p>
            <button type="button" onClick={() => { setLogoImg(null); setLogoName(""); }} className={secondaryButtonClass}>Remove logo</button>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Upload a logo to place it in the centre of the QR code (PNG download).</p>
        )}
      </div>

      {errorMsg && <p className="text-sm text-red-500">{errorMsg}</p>}

      <div className="flex flex-col items-center gap-4">
        <div id="qr-render-target" role="img" aria-label={`QR code for ${payload}`} className="border rounded p-4 bg-white" />
        <canvas ref={canvasRef} className="hidden" />
        <div className="flex gap-2">
          <button onClick={() => downloadQr("png")} className={buttonClass}>Download PNG</button>
          <button onClick={() => downloadQr("svg")} disabled={!!logoImg} className={secondaryButtonClass}>Download SVG</button>
        </div>
      </div>
    </div>
  );
}

function IncomeTaxPanel() {
  const [income, setIncome] = useState(1200000);
  const [ded80c, setDed80c] = useState(150000);
  const [ded80d, setDed80d] = useState(25000);
  const [hra, setHra] = useState(0);
  const [otherDed, setOtherDed] = useState(0);
  const [age, setAge] = useState<"below60" | "60to80" | "above80">("below60");

  // FY 2025-26 New Regime slabs (Budget 2025)
  function calcNewRegime(taxableIncome: number): number {
    // Standard deduction ₹75,000 under new regime
    const ti = Math.max(0, taxableIncome - 75000);
    // Full rebate if income <= 12,00,000 (after std deduction ≤ 12L → 0 tax)
    if (ti <= 1200000) return 0;
    const slabs = [
      { upto: 400000, rate: 0 },
      { upto: 800000, rate: 0.05 },
      { upto: 1200000, rate: 0.10 },
      { upto: 1600000, rate: 0.15 },
      { upto: 2000000, rate: 0.20 },
      { upto: 2400000, rate: 0.25 },
      { upto: Infinity, rate: 0.30 },
    ];
    let tax = 0;
    let prev = 0;
    for (const s of slabs) {
      if (ti <= prev) break;
      const chunk = Math.min(ti, s.upto) - prev;
      tax += chunk * s.rate;
      prev = s.upto;
    }
    return tax;
  }

  // Old Regime slabs
  function calcOldRegime(taxableIncome: number): number {
    const totalDed = ded80c + ded80d + hra + otherDed + 50000; // 50k std deduction
    const ti = Math.max(0, taxableIncome - totalDed);
    const exemptLimit = age === "above80" ? 500000 : age === "60to80" ? 300000 : 250000;
    if (ti <= exemptLimit) return 0;
    let tax = 0;
    const slabs = age === "above80"
      ? [
          { upto: 500000, rate: 0 },
          { upto: 1000000, rate: 0.20 },
          { upto: Infinity, rate: 0.30 },
        ]
      : age === "60to80"
        ? [
            { upto: 300000, rate: 0 },
            { upto: 500000, rate: 0.05 },
            { upto: 1000000, rate: 0.20 },
            { upto: Infinity, rate: 0.30 },
          ]
        : [
            { upto: 250000, rate: 0 },
            { upto: 500000, rate: 0.05 },
            { upto: 1000000, rate: 0.20 },
            { upto: Infinity, rate: 0.30 },
          ];
    let prev = 0;
    for (const s of slabs) {
      if (ti <= prev) break;
      const chunk = Math.min(ti, s.upto) - prev;
      tax += chunk * s.rate;
      prev = s.upto;
    }
    // 87A rebate for old regime (ti <= 5L for < 60)
    if (age === "below60" && ti <= 500000) tax = 0;
    if (age === "60to80" && ti <= 500000) tax = 0;
    return tax;
  }

  const oldTax = calcOldRegime(income);
  const newTax = calcNewRegime(income);
  const oldCess = oldTax * 0.04;
  const newCess = newTax * 0.04;
  const oldTotal = oldTax + oldCess;
  const newTotal = newTax + newCess;
  const better = newTotal <= oldTotal ? "New" : "Old";
  const savings = Math.abs(oldTotal - newTotal);

  const fmt = (n: number) => "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 0 });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="tax-income" className="text-sm font-medium">Gross Annual Income</label>
          <input id="tax-income" type="number" value={income} onChange={(e) => setIncome(Number(e.target.value))}
            min={0} step={10000} className={inputClass} />
        </div>
        <div>
          <label htmlFor="tax-age" className="text-sm font-medium">Age Group</label>
          <select id="tax-age" value={age} onChange={(e) => setAge(e.target.value as typeof age)} className={inputClass}>
            <option value="below60">Below 60</option>
            <option value="60to80">60 – 80 (Senior)</option>
            <option value="above80">Above 80 (Super Senior)</option>
          </select>
        </div>
      </div>

      <details className="border rounded p-3">
        <summary className="cursor-pointer text-sm font-medium">Old Regime Deductions</summary>
        <div className="grid grid-cols-2 gap-3 mt-3">
          <div>
            <label htmlFor="tax-80c" className="text-xs text-muted-foreground">80C (max ₹1.5L)</label>
            <input id="tax-80c" type="number" value={ded80c} onChange={(e) => setDed80c(Math.min(150000, Number(e.target.value)))}
              min={0} max={150000} className={inputClass} />
          </div>
          <div>
            <label htmlFor="tax-80d" className="text-xs text-muted-foreground">80D Health Insurance</label>
            <input id="tax-80d" type="number" value={ded80d} onChange={(e) => setDed80d(Number(e.target.value))}
              min={0} className={inputClass} />
          </div>
          <div>
            <label htmlFor="tax-hra" className="text-xs text-muted-foreground">HRA Exemption</label>
            <input id="tax-hra" type="number" value={hra} onChange={(e) => setHra(Number(e.target.value))}
              min={0} className={inputClass} />
          </div>
          <div>
            <label htmlFor="tax-other" className="text-xs text-muted-foreground">Other Deductions (80E, 80G, etc.)</label>
            <input id="tax-other" type="number" value={otherDed} onChange={(e) => setOtherDed(Number(e.target.value))}
              min={0} className={inputClass} />
          </div>
        </div>
      </details>

      <div className="grid grid-cols-2 gap-4">
        <div className={`border rounded p-4 ${better === "Old" ? "ring-2 ring-green-500" : ""}`}>
          <h2 className="font-semibold text-lg">Old Regime</h2>
          <p className="text-sm text-muted-foreground mt-1">Tax: {fmt(oldTax)}</p>
          <p className="text-sm text-muted-foreground">Cess (4%): {fmt(oldCess)}</p>
          <p className="text-xl font-bold mt-2">{fmt(oldTotal)}</p>
        </div>
        <div className={`border rounded p-4 ${better === "New" ? "ring-2 ring-green-500" : ""}`}>
          <h2 className="font-semibold text-lg">New Regime</h2>
          <p className="text-sm text-muted-foreground mt-1">Tax: {fmt(newTax)}</p>
          <p className="text-sm text-muted-foreground">Cess (4%): {fmt(newCess)}</p>
          <p className="text-xl font-bold mt-2">{fmt(newTotal)}</p>
        </div>
      </div>

      <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded p-4 text-center">
        <p className="text-lg font-semibold text-green-700 dark:text-green-300">
          {better} Regime saves you {fmt(savings)}
        </p>
      </div>
    </div>
  );
}

function PasswordGeneratorPanel() {
  const [mode, setMode] = useState<"password" | "passphrase">("password");
  const [wordCount, setWordCount] = useState(5);
  const [separator, setSeparator] = useState("-");
  const [capitalise, setCapitalise] = useState(false);
  const [addNumber, setAddNumber] = useState(false);
  const [entropyBits, setEntropyBits] = useState(0);
  const [length, setLength] = useState(16);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [excludeSimilar, setExcludeSimilar] = useState(false);
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = useCallback(async () => {
    const logic = await import("@/tools/password-generator/logic");
    if (mode === "passphrase") {
      setPassword(logic.generatePassphrase({ words: wordCount, separator, capitalise, addNumber }));
      setEntropyBits(logic.passphraseEntropyBits(wordCount, addNumber));
    } else {
      setPassword(logic.generatePassword({ length, uppercase, lowercase, numbers, symbols, excludeSimilar }));
    }
    setCopied(false);
  }, [mode, wordCount, separator, capitalise, addNumber, length, uppercase, lowercase, numbers, symbols, excludeSimilar]);

  useEffect(() => {
    void generate();
  }, [generate]);

  const copyToClipboard = () => {
    if (!password) return;
    navigator.clipboard.writeText(password);
    trackEvent("tool_copy_output", { tool_id: "password-generator" });
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const strength = calculateLocalStrength(password);

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button type="button" aria-pressed={mode === "password"} onClick={() => setMode("password")} className={mode === "password" ? buttonClass : secondaryButtonClass}>Password</button>
        <button type="button" aria-pressed={mode === "passphrase"} onClick={() => setMode("passphrase")} className={mode === "passphrase" ? buttonClass : secondaryButtonClass}>Passphrase</button>
      </div>
      <div className="relative">
        <input
          type="text"
          readOnly
          value={password}
          aria-label="Generated password"
          className="w-full font-mono text-lg p-4 pr-24 rounded border bg-card tracking-wider font-semibold"
          placeholder="Generating password..."
        />
        <div className="absolute right-2 top-2 bottom-2 flex items-center gap-1">
          <button
            type="button"
            className="p-2 rounded text-sm hover:bg-muted font-bold"
            onClick={() => void generate()}
            title="Regenerate"
          >
            ↻
          </button>
          <button
            type="button"
            className="px-3 py-1 bg-primary text-primary-foreground rounded text-sm font-medium hover:opacity-90"
            onClick={copyToClipboard}
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-xs">
          <span>Strength: <strong className={strength.color}>{strength.label}</strong></span>
          <span>{mode === "passphrase" ? `${wordCount} words · ~${Math.round(entropyBits)} bits` : `Length: ${length}`}</span>
        </div>
        <div className="w-full bg-muted h-2 rounded-full overflow-hidden flex">
          <div
            className={`h-full transition-all duration-300 ${strength.barColor}`}
            style={{ width: `${((strength.score + 1) / 5) * 100}%` }}
          />
        </div>
      </div>

      {mode === "passphrase" ? (
        <div className="space-y-4 pt-2">
          <div>
            <label htmlFor="pw-words" className="text-sm font-medium flex justify-between">
              <span>Words</span>
              <span className="font-mono font-bold">{wordCount}</span>
            </label>
            <input id="pw-words" type="range" min={3} max={8} value={wordCount} onChange={(e) => setWordCount(Number(e.target.value))} className="w-full mt-2 accent-primary" />
            <p className="text-xs text-muted-foreground mt-1">Each word adds 9 bits (512-word list). Use 7–8 words for important accounts.</p>
          </div>
          <div>
            <label htmlFor="pw-separator" className="text-sm font-medium">Separator</label>
            <select id="pw-separator" value={separator} onChange={(e) => setSeparator(e.target.value)} className={inputClass}>
              <option value="-">Hyphen (-)</option>
              <option value=".">Dot (.)</option>
              <option value="_">Underscore (_)</option>
              <option value=" ">Space</option>
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
              <input type="checkbox" checked={capitalise} onChange={(e) => setCapitalise(e.target.checked)} className="rounded" />
              Capitalise Each Word
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
              <input type="checkbox" checked={addNumber} onChange={(e) => setAddNumber(e.target.checked)} className="rounded" />
              Add a Number (00–99)
            </label>
          </div>
        </div>
      ) : (
      <div className="space-y-4 pt-2">
        <div>
          <label htmlFor="pw-length" className="text-sm font-medium flex justify-between">
            <span>Password Length</span>
            <span className="font-mono font-bold">{length}</span>
          </label>
          <input
            id="pw-length"
            type="range"
            min={6}
            max={64}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full mt-2 accent-primary"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
            <input
              type="checkbox"
              checked={uppercase}
              onChange={(e) => setUppercase(e.target.checked)}
              className="rounded"
            />
            Uppercase Letters (A-Z)
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
            <input
              type="checkbox"
              checked={lowercase}
              onChange={(e) => setLowercase(e.target.checked)}
              className="rounded"
            />
            Lowercase Letters (a-z)
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
            <input
              type="checkbox"
              checked={numbers}
              onChange={(e) => setNumbers(e.target.checked)}
              className="rounded"
            />
            Numbers (0-9)
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
            <input
              type="checkbox"
              checked={symbols}
              onChange={(e) => setSymbols(e.target.checked)}
              className="rounded"
            />
            Symbols (!@#$%^&*)
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer select-none sm:col-span-2">
            <input
              type="checkbox"
              checked={excludeSimilar}
              onChange={(e) => setExcludeSimilar(e.target.checked)}
              className="rounded"
            />
            Exclude Similar Characters (i, l, 1, L, o, 0, O)
          </label>
        </div>
      </div>
      )}
    </div>
  );
}

function calculateLocalStrength(pw: string) {
  if (!pw) return { score: 0, label: "Empty", color: "text-muted-foreground", barColor: "bg-muted" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 14) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^a-zA-Z0-9]/.test(pw)) score++;

  if (score <= 1) return { score: 0, label: "Very Weak", color: "text-red-500", barColor: "bg-red-500" };
  if (score === 2) return { score: 1, label: "Weak", color: "text-orange-500", barColor: "bg-orange-500" };
  if (score === 3) return { score: 2, label: "Fair", color: "text-yellow-500", barColor: "bg-yellow-500" };
  if (score === 4) return { score: 3, label: "Strong", color: "text-blue-500", barColor: "bg-blue-500" };
  return { score: 4, label: "Very Strong", color: "text-green-500", barColor: "bg-green-500" };
}

function EpochConverterPanel() {
  // NOTE: Date.now() must NOT run during render — server/client values differ
  // and cause React hydration #418. Init with stable values, fill in on mount.
  const [currentEpoch, setCurrentEpoch] = useState<number | null>(null);
  const [inputVal, setInputVal] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const now = Math.floor(Date.now() / 1000);
    setCurrentEpoch(now);
    setInputVal((v) => (v === "" ? String(now) : v));
    const timer = setInterval(() => {
      setCurrentEpoch(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const [res, setRes] = useState<{
    seconds: number;
    milliseconds: number;
    utcDate: string;
    localDate: string;
    iso8601: string;
    relative: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      const { parseToTimestamp } = await import("@/tools/epoch-converter/logic");
      const r = parseToTimestamp(inputVal);
      if (active) setRes(r);
    })();
    return () => {
      active = false;
    };
  }, [inputVal]);

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between p-4 bg-muted/40 rounded border">
        <div>
          <span className="text-xs uppercase text-muted-foreground font-semibold">Current Unix Epoch</span>
          <p className="text-2xl font-mono font-bold">{currentEpoch ?? "…"}</p>
        </div>
        <button
          type="button"
          className="px-3 py-1.5 border rounded text-xs font-medium hover:bg-muted"
          onClick={() => setInputVal(String(currentEpoch ?? Math.floor(Date.now() / 1000)))}
        >
          Use Current
        </button>
      </div>

      <div className="space-y-2">
        <label htmlFor="epoch-input" className="text-sm font-medium">Timestamp or Date String</label>
        <div className="flex gap-2">
          <input
            id="epoch-input"
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="e.g. 1700000000 or 2026-01-01"
            className="flex-1 p-2 font-mono rounded border bg-card text-sm"
          />
          <button
            type="button"
            className="px-3 py-1.5 bg-muted border rounded text-xs font-medium hover:bg-muted/80"
            onClick={() => setInputVal(String(Math.floor(Date.now() / 1000)))}
          >
            Now (sec)
          </button>
          <button
            type="button"
            className="px-3 py-1.5 bg-muted border rounded text-xs font-medium hover:bg-muted/80"
            onClick={() => setInputVal(String(Date.now()))}
          >
            Now (ms)
          </button>
        </div>
      </div>

      {res ? (
        <div className="border rounded overflow-hidden divide-y divide-border text-sm">
          <div className="p-3 flex items-center justify-between bg-card">
            <span className="text-muted-foreground">Epoch Seconds</span>
            <div className="flex items-center gap-2">
              <span className="font-mono font-semibold">{res.seconds}</span>
              <button
                type="button"
                className="px-2 py-1 text-xs hover:bg-muted rounded"
                onClick={() => copy(String(res.seconds), "sec")}
              >
                {copiedKey === "sec" ? "✓" : "Copy"}
              </button>
            </div>
          </div>
          <div className="p-3 flex items-center justify-between bg-card">
            <span className="text-muted-foreground">Epoch Milliseconds</span>
            <div className="flex items-center gap-2">
              <span className="font-mono font-semibold">{res.milliseconds}</span>
              <button
                type="button"
                className="px-2 py-1 text-xs hover:bg-muted rounded"
                onClick={() => copy(String(res.milliseconds), "ms")}
              >
                {copiedKey === "ms" ? "✓" : "Copy"}
              </button>
            </div>
          </div>
          <div className="p-3 flex items-center justify-between bg-card">
            <span className="text-muted-foreground">ISO 8601</span>
            <div className="flex items-center gap-2">
              <span className="font-mono">{res.iso8601}</span>
              <button
                type="button"
                className="px-2 py-1 text-xs hover:bg-muted rounded"
                onClick={() => copy(res.iso8601, "iso")}
              >
                {copiedKey === "iso" ? "✓" : "Copy"}
              </button>
            </div>
          </div>
          <div className="p-3 flex items-center justify-between bg-card">
            <span className="text-muted-foreground">UTC Date</span>
            <div className="flex items-center gap-2">
              <span className="font-mono">{res.utcDate}</span>
              <button
                type="button"
                className="px-2 py-1 text-xs hover:bg-muted rounded"
                onClick={() => copy(res.utcDate, "utc")}
              >
                {copiedKey === "utc" ? "✓" : "Copy"}
              </button>
            </div>
          </div>
          <div className="p-3 flex items-center justify-between bg-card">
            <span className="text-muted-foreground">Local Time</span>
            <div className="flex items-center gap-2">
              <span className="font-mono">{res.localDate}</span>
              <button
                type="button"
                className="px-2 py-1 text-xs hover:bg-muted rounded"
                onClick={() => copy(res.localDate, "local")}
              >
                {copiedKey === "local" ? "✓" : "Copy"}
              </button>
            </div>
          </div>
          <div className="p-3 flex items-center justify-between bg-card">
            <span className="text-muted-foreground">Relative</span>
            <span className="font-medium text-primary">{res.relative}</span>
          </div>
        </div>
      ) : (
        <div className="p-4 border rounded text-center text-sm text-muted-foreground bg-card">
          Invalid timestamp or date format. Enter an epoch number (e.g. 1700000000) or an ISO date.
        </div>
      )}
    </div>
  );
}

function JsonToCsvPanel() {
  const [input, setInput] = useState(
    '[\n  {\n    "name": "Asha",\n    "city": "Delhi",\n    "age": 28\n  },\n  {\n    "name": "Rohan",\n    "city": "Mumbai",\n    "age": 31\n  }\n]'
  );
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [delimiter, setDelimiter] = useState<"," | ";" | "\t">(",");
  const [includeHeader, setIncludeHeader] = useState(true);
  const [flatten, setFlatten] = useState(false);
  const [direction, setDirection] = useState<"json-to-csv" | "csv-to-json">("json-to-csv");
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState<{ rows?: number; columns?: string[] } | null>(null);

  const convert = useCallback(async () => {
    const { jsonToCsv, csvToJson } = await import("@/tools/json-to-csv-converter/logic");
    if (direction === "csv-to-json") {
      const r = csvToJson(input, { delimiter });
      if (r.valid) {
        setOutput(r.json ?? "");
        setError(null);
        setStats({ rows: r.rows, columns: r.columns });
      } else {
        setError(r.error ?? "Invalid CSV");
        setOutput("");
        setStats(null);
      }
      return;
    }
    const r = jsonToCsv(input, { delimiter, includeHeader, flatten });
    if (r.valid) {
      setOutput(r.csv ?? "");
      setError(null);
      setStats({ rows: r.rows, columns: r.columns });
    } else {
      setError(r.error ?? "Invalid JSON");
      setOutput("");
      setStats(null);
    }
  }, [input, delimiter, includeHeader, flatten, direction]);

  const switchDirection = (next: "json-to-csv" | "csv-to-json") => {
    if (next === direction) return;
    setDirection(next);
    if (output) setInput(output);
  };

  useEffect(() => {
    void convert();
  }, [convert]);

  const copy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    trackEvent("tool_copy_output", { tool_id: "json-to-csv-converter" });
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const download = () => {
    if (!output) return;
    const isJson = direction === "csv-to-json";
    trackEvent("tool_download_file", { tool_id: "json-to-csv-converter", format: isJson ? "json" : "csv" });
    const blob = new Blob([output], { type: isJson ? "application/json;charset=utf-8" : "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.download = isJson ? "data.json" : "data.csv";
    a.href = URL.createObjectURL(blob);
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={direction === "json-to-csv"}
            className={direction === "json-to-csv" ? buttonClass : secondaryButtonClass}
            onClick={() => switchDirection("json-to-csv")}
          >
            JSON → CSV
          </button>
          <button
            type="button"
            aria-pressed={direction === "csv-to-json"}
            className={direction === "csv-to-json" ? buttonClass : secondaryButtonClass}
            onClick={() => switchDirection("csv-to-json")}
          >
            CSV → JSON
          </button>
          <select
            value={delimiter}
            onChange={(e) => setDelimiter(e.target.value as "," | ";" | "\t")}
            className="text-xs p-1.5 rounded border bg-card"
            aria-label="CSV delimiter"
          >
            <option value=",">Comma (,)</option>
            <option value=";">Semicolon (;)</option>
            <option value={"\t"}>Tab</option>
          </select>
          {direction === "json-to-csv" && (
            <label className="flex items-center gap-1.5 text-xs font-medium">
              <input
                type="checkbox"
                checked={includeHeader}
                onChange={(e) => setIncludeHeader(e.target.checked)}
              />
              Header row
            </label>
          )}
          {direction === "json-to-csv" && (
            <label className="flex items-center gap-1.5 text-xs font-medium">
              <input
                type="checkbox"
                checked={flatten}
                onChange={(e) => setFlatten(e.target.checked)}
              />
              Flatten nested objects
            </label>
          )}
        </div>

        <div className="flex items-center gap-2">
          {stats && (
            <span className="text-xs text-muted-foreground">
              {stats.rows} rows × {stats.columns?.length ?? 0} columns
            </span>
          )}
          <button
            type="button"
            className="px-3 py-1.5 bg-muted rounded text-xs font-medium hover:bg-muted/80"
            onClick={() => setInput("")}
          >
            Clear
          </button>
          <button
            type="button"
            className="px-3 py-1.5 bg-primary text-primary-foreground rounded text-xs font-medium hover:opacity-90 disabled:opacity-50"
            onClick={copy}
            disabled={!output}
          >
            {copied ? "Copied!" : direction === "csv-to-json" ? "Copy JSON" : "Copy CSV"}
          </button>
          <button
            type="button"
            className="px-3 py-1.5 border rounded text-xs font-medium hover:bg-muted disabled:opacity-50"
            onClick={download}
            disabled={!output}
          >
            {direction === "csv-to-json" ? "Download .json" : "Download .csv"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="json-csv-input" className="text-xs font-semibold uppercase text-muted-foreground mb-1 block">{direction === "csv-to-json" ? "Input CSV" : "Input JSON"}</label>
          <textarea
            id="json-csv-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={14}
            className="w-full p-3 font-mono text-xs rounded border bg-card focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder={direction === "csv-to-json" ? "Paste CSV with a header row here..." : "Paste a JSON array of objects here..."}
          />
        </div>
        <div>
          <label htmlFor="json-csv-output" className="text-xs font-semibold uppercase text-muted-foreground mb-1 block">{direction === "csv-to-json" ? "Output JSON" : "Output CSV"}</label>
          {error ? (
            <div className="p-4 rounded border border-red-300 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 font-mono text-xs h-[230px] overflow-auto">
              <strong>Conversion Error:</strong>
              <p className="mt-2">{error}</p>
            </div>
          ) : (
            <textarea
              id="json-csv-output"
              readOnly
              value={output}
              rows={14}
              className="w-full p-3 font-mono text-xs rounded border bg-muted/40 focus:outline-none"
              placeholder={direction === "csv-to-json" ? "JSON output will appear here..." : "CSV output will appear here..."}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function JsonFormatterPanel() {
  const [input, setInput] = useState('{\n  "title": "Tulyro",\n  "status": "online",\n  "count": 42\n}');
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [indent, setIndent] = useState<number | "\t">(2);
  const [sortKeys, setSortKeys] = useState(false);
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState<{ charCount?: number; byteSize?: number } | null>(null);
  const [duplicateKeys, setDuplicateKeys] = useState<string[]>([]);

  const format = useCallback(async (min = false) => {
    const { processJson } = await import("@/tools/json-formatter/logic");
    const r = processJson(input, indent, { sortKeys });
    if (r.valid) {
      setOutput(min ? (r.minified ?? "") : (r.formatted ?? ""));
      setError(null);
      setStats({ charCount: r.charCount, byteSize: r.byteSize });
      setDuplicateKeys(r.duplicateKeys ?? []);
    } else {
      setError(r.error ?? "Invalid JSON");
      setOutput("");
      setStats(null);
      setDuplicateKeys([]);
    }
  }, [input, indent, sortKeys]);

  useEffect(() => {
    void format(false);
  }, [format]);

  const copy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    trackEvent("tool_copy_output", { tool_id: "json-formatter" });
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="px-3 py-1.5 bg-primary text-primary-foreground rounded text-xs font-medium hover:opacity-90"
            onClick={() => void format(false)}
          >
            Beautify
          </button>
          <button
            type="button"
            className="px-3 py-1.5 border rounded text-xs font-medium hover:bg-muted"
            onClick={() => void format(true)}
          >
            Minify
          </button>
          <select
            value={indent === "\t" ? "tab" : indent}
            onChange={(e) => setIndent(e.target.value === "tab" ? "\t" : Number(e.target.value))}
            aria-label="Indentation"
            className="text-xs p-1.5 rounded border bg-card"
          >
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
            <option value="tab">Tab</option>
          </select>
          <button
            type="button"
            aria-pressed={sortKeys}
            className={sortKeys ? "px-3 py-1.5 bg-primary text-primary-foreground rounded text-xs font-medium hover:opacity-90" : "px-3 py-1.5 border rounded text-xs font-medium hover:bg-muted"}
            onClick={() => setSortKeys((v) => !v)}
          >
            Sort keys
          </button>
        </div>

        <div className="flex items-center gap-2">
          {stats && (
            <span className="text-xs text-muted-foreground">
              {stats.charCount} chars | {stats.byteSize} bytes
            </span>
          )}
          <button
            type="button"
            className="px-3 py-1.5 bg-muted rounded text-xs font-medium hover:bg-muted/80"
            onClick={() => setInput("")}
          >
            Clear
          </button>
          <button
            type="button"
            className="px-3 py-1.5 bg-primary text-primary-foreground rounded text-xs font-medium hover:opacity-90 disabled:opacity-50"
            onClick={copy}
            disabled={!output}
          >
            {copied ? "Copied!" : "Copy Output"}
          </button>
        </div>
      </div>

      {duplicateKeys.length > 0 && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-xs">
          <span className="font-semibold text-amber-700">Duplicate keys found: {duplicateKeys.join(", ")}.</span>{" "}
          JSON keeps only the last value for a repeated key, so earlier values were dropped from the output.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="json-input" className="text-xs font-semibold uppercase text-muted-foreground mb-1 block">Input JSON</label>
          <textarea
            id="json-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={14}
            className="w-full p-3 font-mono text-xs rounded border bg-card focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Paste your JSON here..."
          />
        </div>
        <div>
          <label htmlFor="json-output" className="text-xs font-semibold uppercase text-muted-foreground mb-1 block">Output</label>
          {error ? (
            <div className="p-4 rounded border border-red-300 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 font-mono text-xs h-[230px] overflow-auto">
              <strong>JSON Syntax Error:</strong>
              <p className="mt-2">{error}</p>
            </div>
          ) : (
            <textarea
              id="json-output"
              readOnly
              value={output}
              rows={14}
              className="w-full p-3 font-mono text-xs rounded border bg-muted/40 focus:outline-none"
              placeholder="Formatted output will appear here..."
            />
          )}
        </div>
      </div>
    </div>
  );
}

function UuidGeneratorPanel() {
  const [count, setCount] = useState(1);
  const [uppercase, setUppercase] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [uuids, setUuids] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    const list: string[] = [];
    const targetCount = Math.min(Math.max(count, 1), 100);
    for (let i = 0; i < targetCount; i++) {
      let id = "";
      if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        id = crypto.randomUUID();
      } else {
        const b = new Uint8Array(16);
        crypto.getRandomValues(b);
        b[6] = (b[6] & 0x0f) | 0x40;
        b[8] = (b[8] & 0x3f) | 0x80;
        const hex = Array.from(b, (x) => x.toString(16).padStart(2, "0"));
        id = `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10, 16).join("")}`;
      }
      if (!hyphens) id = id.replace(/-/g, "");
      if (uppercase) id = id.toUpperCase();
      list.push(id);
    }
    setUuids(list);
  };

  useEffect(() => {
    handleGenerate();
  }, []);

  const handleCopyAll = () => {
    if (!uuids.length) return;
    navigator.clipboard.writeText(uuids.join("\n"));
    trackEvent("tool_copy_output", { tool_id: "uuid-generator" });
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-muted/40 rounded-xl border">
        <div className="flex items-center gap-4">
          <div>
            <label htmlFor="uuid-count" className="text-xs font-medium text-muted-foreground block mb-1">Batch Count (1-100):</label>
            <input
              id="uuid-count"
              type="number"
              min={1}
              max={100}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-20 px-2 py-1 text-sm rounded border bg-background"
            />
          </div>
          <div className="flex flex-col gap-1.5 pt-4">
            <label className="flex items-center gap-1.5 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={uppercase}
                onChange={(e) => setUppercase(e.target.checked)}
                className="rounded"
              />
              Uppercase
            </label>
            <label className="flex items-center gap-1.5 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={hyphens}
                onChange={(e) => setHyphens(e.target.checked)}
                className="rounded"
              />
              Hyphens (-)
            </label>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleGenerate}
            className="px-4 py-2 bg-primary text-primary-foreground hover:opacity-90 rounded-lg text-sm font-medium transition"
          >
            Generate New
          </button>
          <button
            type="button"
            onClick={handleCopyAll}
            className="px-4 py-2 border bg-card hover:bg-muted rounded-lg text-sm font-medium transition"
          >
            {copied ? "Copied!" : "Copy All"}
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Generated UUIDs ({uuids.length}):
        </p>
        <div className="max-h-80 overflow-y-auto space-y-1.5 p-3 bg-card rounded-lg border font-mono text-sm">
          {uuids.map((id, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-2 rounded hover:bg-muted/50 group transition"
            >
              <span className="select-all">{id}</span>
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(id)}
                className="text-xs text-primary opacity-0 group-hover:opacity-100 transition hover:underline"
              >
                Copy
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CaseConverterPanel() {
  const [input, setInput] = useState("convert this text to any case format");
  const [preserveAcronyms, setPreserveAcronyms] = useState(false);
  const isAcronym = (w: string) => /^[A-Z]{2,}$/.test(w);

  const camel = input
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ")
    .trim()
    .split(/\s+/)
    .map((w, i) => {
      if (i === 0) return w.toLowerCase();
      if (preserveAcronyms && isAcronym(w)) return w;
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    })
    .join("");

  const pascal = input
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ")
    .trim()
    .split(/\s+/)
    .map((w) =>
      preserveAcronyms && isAcronym(w)
        ? w
        : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(),
    )
    .join("");

  const snake = input
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase())
    .join("_");

  const kebab = input
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase())
    .join("-");

  const title = input
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  const constant = snake.toUpperCase();
  const lower = input.toLowerCase();
  const upper = input.toUpperCase();

  const cases = [
    { label: "camelCase", val: camel },
    { label: "PascalCase", val: pascal },
    { label: "snake_case", val: snake },
    { label: "kebab-case", val: kebab },
    { label: "CONSTANT_CASE", val: constant },
    { label: "Title Case", val: title },
    { label: "lowercase", val: lower },
    { label: "UPPERCASE", val: upper },
  ];

  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);

  const copyVal = (label: string, text: string) => {
    navigator.clipboard.writeText(text);
    trackEvent("tool_copy_output", { tool_id: "case-converter", format: label });
    setCopiedLabel(label);
    setTimeout(() => setCopiedLabel(null), 1500);
  };

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="case-input" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
          Input Text:
        </label>
        <textarea
          id="case-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type or paste text to convert..."
          className="w-full h-24 p-3 font-mono text-sm rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div>
        <button
          type="button"
          aria-pressed={preserveAcronyms}
          onClick={() => setPreserveAcronyms((v) => !v)}
          className={preserveAcronyms ? "px-3 py-1.5 bg-primary text-primary-foreground rounded text-xs font-medium hover:opacity-90" : "px-3 py-1.5 border rounded text-xs font-medium hover:bg-muted"}
        >
          Preserve acronyms
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {cases.map((c) => (
          <div
            key={c.label}
            className="p-3 bg-card border rounded-lg flex items-center justify-between"
          >
            <div className="min-w-0 pr-2">
              <span className="text-[11px] font-semibold text-primary block">
                {c.label}
              </span>
              <p className="font-mono text-sm truncate select-all">
                {c.val || <span className="text-muted-foreground italic">empty</span>}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyVal(c.label, c.val)}
              className="px-2.5 py-1 text-xs border bg-background hover:bg-muted rounded transition shrink-0"
            >
              {copiedLabel === c.label ? "Copied!" : "Copy"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function MarkdownEditorPanel() {
  const [markdown, setMarkdown] = useState(
    "# Welcome to Tulyro Markdown Editor\n\nWrite on the left, see the live preview on the right!\n\n## Features\n- **100% Client-Side** — Zero server uploads\n- *Fast & Responsive* real-time parsing\n- Formats: code, quotes, and links\n\n```ts\nconst greeting = 'Hello, Developer!';\nconsole.log(greeting);\n```\n\n> Simple, private, and instantaneous.\n"
  );
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [findText, setFindText] = useState("");
  const [replaceText, setReplaceText] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [replacedCount, setReplacedCount] = useState<number | null>(null);

  const compile = (md: string) => {
    // Escape all HTML special chars to neutralize script tags and arbitrary markup
    let esc = md.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    esc = esc.replace(/```([\s\S]*?)```/g, (_m, code) => `<pre class="bg-slate-900 text-slate-100 p-3 rounded my-2 overflow-x-auto text-xs font-mono"><code>${code.trim()}</code></pre>`);
    esc = esc.replace(/`([^`]+)`/g, '<code class="bg-muted text-pink-600 px-1 py-0.5 rounded text-xs font-mono">$1</code>');
    esc = esc.replace(/^### (.*$)/gim, '<h3 class="text-base font-bold mt-3 mb-1">$1</h3>');
    esc = esc.replace(/^## (.*$)/gim, '<h2 class="text-lg font-bold mt-4 mb-1">$1</h2>');
    esc = esc.replace(/^# (.*$)/gim, '<h1 class="text-xl font-bold mt-4 mb-2">$1</h1>');
    esc = esc.replace(/^\> (.*$)/gim, '<blockquote class="border-l-4 border-primary pl-3 py-1 italic my-2 text-muted-foreground">$1</blockquote>');
    esc = esc.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    esc = esc.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    esc = esc.replace(/^- (.*$)/gim, '<li class="ml-4 list-disc my-0.5">$1</li>');
    // Only allow http, https protocols in anchors
    esc = esc.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)"']+|\/[^\s)"']+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-primary underline">$1</a>');

    return esc
      .split(/\n\s*\n/)
      .map((p) => {
        const t = p.trim();
        if (!t) return "";
        if (t.startsWith("<h") || t.startsWith("<pre") || t.startsWith("<blockquote") || t.startsWith("<li")) return t;
        return `<p class="my-1.5 leading-relaxed">${t.replace(/\n/g, "<br />")}</p>`;
      })
      .join("\n");
  };

  const html = compile(markdown);
  const stats = countMarkdownWords(markdown);

  const handleReplaceAll = () => {
    const result = replaceAll(markdown, findText, replaceText, { caseSensitive });
    setMarkdown(result.text);
    setReplacedCount(result.count);
  };

  const handleCopyHtml = () => {
    navigator.clipboard.writeText(html);
    trackEvent("tool_copy_output", { tool_id: "markdown-editor", format: "html" });
    setCopiedHtml(true);
    setTimeout(() => setCopiedHtml(false), 2000);
  };

  const handleDownloadMd = () => {
    trackEvent("tool_download_file", { tool_id: "markdown-editor", format: "markdown" });
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "document.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMarkdown((prev) => prev + "\n## Heading 2\n")}
            className="px-2.5 py-1 text-xs border rounded bg-card hover:bg-muted font-semibold"
          >
            H2
          </button>
          <button
            type="button"
            onClick={() => setMarkdown((prev) => prev + "\n**bold text**")}
            className="px-2.5 py-1 text-xs border rounded bg-card hover:bg-muted font-bold"
          >
            B
          </button>
          <button
            type="button"
            onClick={() => setMarkdown((prev) => prev + "\n*italic text*")}
            className="px-2.5 py-1 text-xs border rounded bg-card hover:bg-muted italic"
          >
            I
          </button>
          <button
            type="button"
            onClick={() => setMarkdown((prev) => prev + "\n```ts\n// code here\n```\n")}
            className="px-2.5 py-1 text-xs border rounded bg-card hover:bg-muted font-mono"
          >
            Code
          </button>
          <button
            type="button"
            onClick={() => setMarkdown((prev) => prev + "\n> Quote here\n")}
            className="px-2.5 py-1 text-xs border rounded bg-card hover:bg-muted"
          >
            Quote
          </button>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleCopyHtml}
            className="px-3 py-1 bg-primary text-primary-foreground hover:opacity-90 rounded text-xs font-medium transition"
          >
            {copiedHtml ? "Copied!" : "Copy HTML"}
          </button>
          <button
            type="button"
            onClick={handleDownloadMd}
            className="px-3 py-1 border rounded bg-card hover:bg-muted text-xs font-medium transition"
          >
            Download .md
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="md-editor" className="block text-xs font-medium text-muted-foreground mb-1">Markdown Editor:</label>
          <textarea
            id="md-editor"
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            className="w-full h-96 p-3 font-mono text-xs rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            {stats.words} {stats.words === 1 ? "word" : "words"} · {stats.characters} characters · {stats.readingMinutes} min read
          </p>
          <div className="mt-3 space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label htmlFor="md-find" className={labelClass}>Find</label>
                <input id="md-find" value={findText} onChange={(e) => { setFindText(e.target.value); setReplacedCount(null); }} className={inputClass} placeholder="Text to find" />
              </div>
              <div>
                <label htmlFor="md-replace" className={labelClass}>Replace with</label>
                <input id="md-replace" value={replaceText} onChange={(e) => { setReplaceText(e.target.value); setReplacedCount(null); }} className={inputClass} placeholder="Replacement text" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button type="button" onClick={handleReplaceAll} disabled={!findText} className={secondaryButtonClass}>Replace all</button>
              <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} />
                Match case
              </label>
              {replacedCount !== null && (
                <span className="text-xs text-muted-foreground">{replacedCount} replaced</span>
              )}
            </div>
          </div>
        </div>
        <div>
          <p className="block text-xs font-medium text-muted-foreground mb-1">Live Preview:</p>
          <div
            dangerouslySetInnerHTML={{ __html: html }}
            className="w-full h-96 p-4 overflow-y-auto text-xs rounded-lg border bg-card text-foreground"
          />
        </div>
      </div>
    </div>
  );
}

import { trackEvent } from "@/lib/analytics";

export function ToolPanel({ kind }: { kind: string }) {
  switch (kind) {
    case "age-calculator":
      return <AgePanel />;
    case "attendance-calculator":
      return <AttendancePanel />;
    case "ppf-calculator":
      return <PpfPanel />;
    case "sgpa-to-cgpa":
      return <SgpaPanel />;
    case "sgpa-calculator":
      return <SgpaCalculatorPanel />;
    case "fuel-cost-calculator":
      return <FuelCostPanel />;
    case "gratuity-calculator":
      return <GratuityPanel />;
    case "hash-generator":
      return <HashGeneratorPanel />;
    case "sleep-calculator":
      return <SleepPanel />;
    case "sip-calculator":
      return <SipPanel />;
    case "swp-calculator":
      return <SwpPanel />;
    case "lumpsum-calculator":
      return <LumpsumPanel />;
    case "cagr-calculator":
      return <CagrPanel />;
    case "percentage-calculator":
      return <PercentagePanel />;
    case "emi-calculator":
      return <EmiPanel />;
    case "mortgage-calculator":
      return <EmiPanel mortgage />;
    case "bmi-calculator":
      return <BmiPanel />;
    case "cgpa-to-percentage":
      return <CgpaPanel />;
    case "word-counter":
      return <WordPanel />;
    case "text-to-speech":
      return <SpeechPanel />;
    case "fancy-text-generator":
      return <FancyPanel />;
    case "base64-encoder-decoder":
      return <Base64Panel />;
    case "invoice-generator":
      return <InvoicePanel />;
    case "fake-text-generator":
      return <FakePanel />;
    case "remove-background":
      return <RemoveBackgroundPanel />;
    case "image-compressor":
      return <ImageCompressorPanel />;
    case "image-converter":
      return <ImageConverterPanel />;
    case "heic-to-jpg":
      return <ImageConverterPanel initialMode="heic" />;
    case "jpg-to-png":
      return <ImageConverterPanel initialMode="jpg-to-png" />;
    case "png-to-jpg":
      return <ImageConverterPanel initialMode="png-to-jpg" />;
    case "pdf-to-word":
      return <PdfToWordPanel />;
    case "mp4-to-mp3":
      return <Mp4ToMp3Panel />;
    case "rotate-pdf":
      return <RotatePdfPanel />;
    case "image-resizer":
      return <ImageResizerPanel />;
    case "gst-calculator":
      return <GstPanel />;
    case "pdf-tools":
      return <PdfToolsPanel />;
    case "jpg-to-pdf":
    case "image-to-pdf":
      return <PdfToolsPanel initialMode="img-to-pdf" />;
    case "pdf-to-jpg":
    case "pdf-to-image":
      return <PdfToolsPanel initialMode="pdf-to-img" />;
    case "merge-pdf":
      return <PdfToolsPanel initialMode="merge-pdf" />;
    case "split-pdf":
      return <PdfToolsPanel initialMode="split-pdf" />;
    case "compress-pdf":
      return <PdfToolsPanel initialMode="compress-pdf" />;
    case "qr-code-generator":
      return <QrCodePanel />;
    case "barcode-generator":
      return <BarcodePanel />;
    case "income-tax-calculator":
      return <IncomeTaxPanel />;
    case "password-generator":
      return <PasswordGeneratorPanel />;
    case "epoch-converter":
      return <EpochConverterPanel />;
    case "json-formatter":
      return <JsonFormatterPanel />;
    case "json-to-csv-converter":
      return <JsonToCsvPanel />;
    case "uuid-generator":
      return <UuidGeneratorPanel />;
    case "case-converter":
      return <CaseConverterPanel />;
    case "markdown-editor":
      return <MarkdownEditorPanel />;
    default:
      return <p>Tool unavailable.</p>;
  }
}
