# Pakistan Salary Tax Calculator — FY 2026-27

Free FBR income tax calculator for salaried individuals, built for Pakistan's July–September filing season using the new **FY 2026-27 slabs from Finance Bill 2026** (announced 12 June 2026).

**Live demo:** _add your Vercel link here after deploy_

## What it does

- Enter monthly or annual gross salary → instant monthly tax, annual tax, and take-home pay
- **Slab-by-slab breakdown** — shows exactly how progressive taxation builds your total, so users understand that the top rate never applies to their whole salary
- **Budget savings banner** — compares FY 2026-27 against the outgoing FY 2025-26 slabs (including the abolished 9% surcharge) and shows the yearly saving
- Effective vs marginal rate, so users see their real tax burden

## Tech

- **Next.js 14** (App Router) + **Tailwind CSS**
- Zero dependencies beyond the framework — no database, no API calls
- All tax rates live in one config file: [`lib/taxSlabs.js`](lib/taxSlabs.js). When next year's Finance Act passes, only that file changes.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Tax data

Slabs follow the Finance Bill 2026 rates for salaried individuals (Tax Year 2027), verified against published budget analyses. Calculation logic is tested against official worked examples (e.g. Rs 3M annual → Rs 276,000 tax).

**Disclaimer:** Assumes full gross salary is taxable; excludes allowances, deductions, Zakat, and tax credits. For information only — not tax advice.

---

Built by Ash · [AI Seekho](https://linkedin.com) — AI tools for Pakistani audiences
