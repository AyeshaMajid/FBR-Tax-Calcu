// FBR Salaried Individual Tax Slabs
// Source: Finance Bill 2026 (Budget speech 12 June 2026) — proposed rates for Tax Year 2027
// Update this file each year after the Finance Act passes. Component code never changes.
//
// Each slab: { upTo, base, rate, over }
//   upTo : upper bound of the slab (Infinity for the top slab)
//   base : fixed tax on all income below `over`
//   rate : marginal rate applied to income exceeding `over`
//   over : lower bound of the slab

export const TAX_YEARS = {
  "FY 2026-27": {
    label: "FY 2026-27 (New Budget)",
    note: "Finance Bill 2026 — proposed, effective 1 July 2026. Surcharge abolished.",
    surcharge: null,
    slabs: [
      { upTo: 600_000, base: 0, rate: 0, over: 0 },
      { upTo: 1_200_000, base: 0, rate: 0.01, over: 600_000 },
      { upTo: 2_200_000, base: 6_000, rate: 0.11, over: 1_200_000 },
      { upTo: 3_200_000, base: 116_000, rate: 0.2, over: 2_200_000 },
      { upTo: 4_100_000, base: 316_000, rate: 0.25, over: 3_200_000 },
      { upTo: 5_600_000, base: 541_000, rate: 0.29, over: 4_100_000 },
      { upTo: 7_000_000, base: 976_000, rate: 0.32, over: 5_600_000 },
      { upTo: Infinity, base: 1_424_000, rate: 0.35, over: 7_000_000 },
    ],
  },
  "FY 2025-26": {
    label: "FY 2025-26 (Outgoing)",
    note: "Finance Act 2025. 9% surcharge applied above Rs 10M annual income.",
    surcharge: { threshold: 10_000_000, rate: 0.09 },
    slabs: [
      { upTo: 600_000, base: 0, rate: 0, over: 0 },
      { upTo: 1_200_000, base: 0, rate: 0.01, over: 600_000 },
      { upTo: 2_200_000, base: 6_000, rate: 0.11, over: 1_200_000 },
      { upTo: 3_200_000, base: 116_000, rate: 0.23, over: 2_200_000 },
      { upTo: 4_100_000, base: 346_000, rate: 0.3, over: 3_200_000 },
      { upTo: Infinity, base: 616_000, rate: 0.35, over: 4_100_000 },
    ],
  },
};

export const DEFAULT_YEAR = "FY 2026-27";
export const COMPARE_YEAR = "FY 2025-26";

// Core calculation — progressive slab tax on annual taxable income
export function calculateTax(annualIncome, yearKey = DEFAULT_YEAR) {
  const { slabs, surcharge } = TAX_YEARS[yearKey];
  const income = Math.max(0, annualIncome);

  const slab =
    slabs.find((s) => income <= s.upTo) ?? slabs[slabs.length - 1];
  let tax = slab.base + (income - slab.over) * slab.rate;

  let surchargeAmount = 0;
  if (surcharge && income > surcharge.threshold) {
    surchargeAmount = tax * surcharge.rate;
  }

  const total = tax + surchargeAmount;

  // Per-slab breakdown for the ladder visualization
  const breakdown = slabs
    .map((s) => {
      const upper = Math.min(income, s.upTo);
      const portion = Math.max(0, upper - s.over);
      return {
        from: s.over,
        to: s.upTo,
        rate: s.rate,
        incomeInSlab: portion,
        taxInSlab: portion * s.rate,
      };
    })
    .filter((s) => s.incomeInSlab > 0);

  return {
    annualIncome: income,
    annualTax: Math.round(total),
    monthlyTax: Math.round(total / 12),
    takeHomeAnnual: Math.round(income - total),
    takeHomeMonthly: Math.round((income - total) / 12),
    effectiveRate: income > 0 ? total / income : 0,
    marginalRate: slab.rate,
    surchargeAmount: Math.round(surchargeAmount),
    breakdown,
  };
}
