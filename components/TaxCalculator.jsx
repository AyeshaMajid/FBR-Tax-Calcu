"use client";

import { useMemo, useState } from "react";
import {
  calculateTax,
  TAX_YEARS,
  DEFAULT_YEAR,
  COMPARE_YEAR,
} from "@/lib/taxSlabs";

// ————————————————————————————————————————————————
// FBR Salary Tax Calculator — FY 2026-27
// Single client component. Drop into app/tax-calculator/page.jsx as:
//   import TaxCalculator from "@/components/TaxCalculator";
//   export default function Page() { return <TaxCalculator />; }
// Requires Tailwind. Rates live in ./taxSlabs.js — update yearly there.
// ————————————————————————————————————————————————

const fmt = (n) =>
  new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(n);

const pct = (n) => `${(n * 100).toFixed(1)}%`;

const QUICK_PICKS = [100_000, 200_000, 350_000, 500_000, 1_000_000];

export default function TaxCalculator() {
  const [salary, setSalary] = useState("");
  const [mode, setMode] = useState("monthly"); // "monthly" | "annual"

  const parsed = Number(String(salary).replace(/[^0-9]/g, "")) || 0;
  const annualIncome = mode === "monthly" ? parsed * 12 : parsed;

  const result = useMemo(
    () => calculateTax(annualIncome, DEFAULT_YEAR),
    [annualIncome]
  );
  const oldResult = useMemo(
    () => calculateTax(annualIncome, COMPARE_YEAR),
    [annualIncome]
  );

  const savings = oldResult.annualTax - result.annualTax;
  const hasInput = annualIncome > 0;
  const maxSlabTax = Math.max(...result.breakdown.map((b) => b.taxInSlab), 1);

  return (
    <div className="min-h-screen bg-[#F7FAF8] text-[#10241A] antialiased">
      <div className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
        {/* Header */}
        <header className="mb-8">
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#1B7A4B]">
            Tax Year 2027 · Finance Bill 2026
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Salary Tax Calculator
          </h1>
          <p className="mt-2 text-sm text-[#4A5D53]">
            FBR slabs for FY 2026-27 — enter your gross salary and see your
            monthly deduction, take-home pay, and what the new budget saves you.
          </p>
        </header>

        {/* Input card */}
        <section className="rounded-2xl border border-[#DCE8E1] bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <label
              htmlFor="salary-input"
              className="text-sm font-medium text-[#33463C]"
            >
              Gross salary (PKR)
            </label>
            <div
              role="tablist"
              aria-label="Salary period"
              className="flex rounded-lg bg-[#EDF4F0] p-0.5 text-xs font-semibold"
            >
              {["monthly", "annual"].map((m) => (
                <button
                  key={m}
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => setMode(m)}
                  className={`rounded-md px-3 py-1.5 capitalize transition-colors ${
                    mode === m
                      ? "bg-[#0E5A38] text-white"
                      : "text-[#4A5D53] hover:text-[#10241A]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <input
            id="salary-input"
            inputMode="numeric"
            placeholder={mode === "monthly" ? "e.g. 250,000" : "e.g. 3,000,000"}
            value={salary ? fmt(parsed) : ""}
            onChange={(e) => setSalary(e.target.value)}
            className="w-full rounded-xl border border-[#C9DAD1] bg-[#FBFDFC] px-4 py-3 font-mono text-2xl font-semibold tabular-nums tracking-tight outline-none transition-colors placeholder:font-sans placeholder:text-base placeholder:font-normal placeholder:text-[#9DB3A8] focus:border-[#1B7A4B] focus:ring-2 focus:ring-[#1B7A4B]/20"
          />

          <div className="mt-3 flex flex-wrap gap-2">
            {QUICK_PICKS.map((v) => (
              <button
                key={v}
                onClick={() => {
                  setMode("monthly");
                  setSalary(String(v));
                }}
                className="rounded-full border border-[#DCE8E1] bg-white px-3 py-1 font-mono text-xs tabular-nums text-[#4A5D53] transition-colors hover:border-[#1B7A4B] hover:text-[#0E5A38]"
              >
                {fmt(v)}/mo
              </button>
            ))}
          </div>
        </section>

        {hasInput && (
          <>
            {/* Results */}
            <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat
                label="Monthly tax"
                value={`Rs ${fmt(result.monthlyTax)}`}
                accent
              />
              <Stat
                label="Monthly take-home"
                value={`Rs ${fmt(result.takeHomeMonthly)}`}
              />
              <Stat label="Annual tax" value={`Rs ${fmt(result.annualTax)}`} />
              <Stat
                label="Effective rate"
                value={pct(result.effectiveRate)}
                sub={`marginal ${pct(result.marginalRate)}`}
              />
            </section>

            {/* Savings vs outgoing year */}
            {savings > 0 && (
              <section
                aria-live="polite"
                className="mt-4 flex items-center justify-between gap-4 rounded-2xl bg-[#0E5A38] px-5 py-4 text-white"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9FD9BC]">
                    New budget saves you
                  </p>
                  <p className="font-mono text-2xl font-bold tabular-nums">
                    Rs {fmt(savings)}
                    <span className="ml-1 text-sm font-normal text-[#C4E8D4]">
                      / year
                    </span>
                  </p>
                </div>
                <p className="text-right font-mono text-sm tabular-nums text-[#C4E8D4]">
                  Rs {fmt(Math.round(savings / 12))}/mo
                  <span className="block text-xs">vs {COMPARE_YEAR}</span>
                </p>
              </section>
            )}

            {/* Slab ladder — how the tax is built up */}
            <section className="mt-6 rounded-2xl border border-[#DCE8E1] bg-white p-5 shadow-sm">
              <h2 className="text-sm font-semibold text-[#33463C]">
                How your tax is calculated
              </h2>
              <p className="mb-4 mt-0.5 text-xs text-[#7A8F84]">
                Each rate applies only to income inside that slab — not your
                whole salary.
              </p>

              <ol className="space-y-2.5">
                {result.breakdown.map((b, i) => {
                  const width = Math.max(
                    (b.taxInSlab / maxSlabTax) * 100,
                    b.taxInSlab > 0 ? 4 : 0
                  );
                  return (
                    <li key={i} className="text-xs">
                      <div className="mb-1 flex items-baseline justify-between gap-2 font-mono tabular-nums">
                        <span className="text-[#4A5D53]">
                          {b.to === Infinity
                            ? `Above ${fmt(b.from)}`
                            : `${fmt(b.from)} – ${fmt(b.to)}`}
                          <span className="ml-2 font-semibold text-[#0E5A38]">
                            {b.rate * 100}%
                          </span>
                        </span>
                        <span className="font-semibold text-[#10241A]">
                          {b.taxInSlab > 0 ? `Rs ${fmt(b.taxInSlab)}` : "—"}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[#EDF4F0]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#1B7A4B] to-[#0E5A38] transition-all duration-500"
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ol>

              {oldResult.surchargeAmount > 0 && (
                <p className="mt-4 rounded-lg bg-[#F0F7F3] px-3 py-2 text-xs text-[#4A5D53]">
                  Under {COMPARE_YEAR} you would have also paid Rs{" "}
                  <span className="font-mono font-semibold tabular-nums">
                    {fmt(oldResult.surchargeAmount)}
                  </span>{" "}
                  surcharge — abolished in the new budget.
                </p>
              )}
            </section>
          </>
        )}

        {/* Footer note */}
        <footer className="mt-8 text-[11px] leading-relaxed text-[#8CA096]">
          <p>
            {TAX_YEARS[DEFAULT_YEAR].note} Rates remain proposals under the
            Finance Bill 2026 until passed by the National Assembly. Assumes
            full gross salary is taxable; excludes allowances, deductions,
            Zakat, and tax credits. For information only — not tax advice.
          </p>
        </footer>
      </div>
    </div>
  );
}

function Stat({ label, value, sub, accent = false }) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        accent
          ? "border-[#0E5A38]/20 bg-[#F0F7F3]"
          : "border-[#DCE8E1] bg-white"
      }`}
    >
      <p className="text-[11px] font-medium uppercase tracking-wider text-[#7A8F84]">
        {label}
      </p>
      <p className="mt-1 font-mono text-lg font-bold tabular-nums tracking-tight text-[#10241A]">
        {value}
      </p>
      {sub && <p className="mt-0.5 text-[11px] text-[#7A8F84]">{sub}</p>}
    </div>
  );
}
