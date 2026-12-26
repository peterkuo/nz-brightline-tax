'use strict';

// New Zealand IRD 2-year Bright-line Property Rule (effective 1 July 2024)
// and FY2025-2026 Individual Income Tax Brackets (1 April 2025 - 31 March 2026).
const TWO_YEAR_EFFECTIVE_DATE = '2024-07-01';
const NZ_TAX_BRACKETS = Object.freeze([
  { upTo: 15600, rate: 0.105, label: '10.5%' },
  { upTo: 53500, rate: 0.175, label: '17.5%' },
  { upTo: 78100, rate: 0.30, label: '30.0%' },
  { upTo: 180000, rate: 0.33, label: '33.0%' },
  { upTo: Infinity, rate: 0.39, label: '39.0%' }
]);

const MS_PER_DAY = 86400000;

function parseIsoDate(str) {
  if (typeof str !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return { y, m: mo, d, utc: dt.getTime() };
}

function toIsoDate(y, m, d) {
  return String(y).padStart(4, '0') + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
}

function daysInMonth(y, m) {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

function addYearsIso(iso, years) {
  const p = parseIsoDate(iso);
  if (!p) return iso;
  const targetY = p.y + years;
  const clampedD = Math.min(p.d, daysInMonth(targetY, p.m));
  return toIsoDate(targetY, p.m, clampedD);
}

function addDaysIso(iso, days) {
  const p = parseIsoDate(iso);
  if (!p) return iso;
  const dt = new Date(p.utc + days * MS_PER_DAY);
  return toIsoDate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

function diffDaysIso(startIso, endIso) {
  const a = parseIsoDate(startIso);
  const b = parseIsoDate(endIso);
  if (!a || !b) return 0;
  return Math.round((b.utc - a.utc) / MS_PER_DAY);
}

function clampMoney(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.round(Math.min(max, Math.max(min, n)));
}

function normalizeConfig(input = {}) {
  const startDate = parseIsoDate(input.startDate) ? input.startDate.trim() : '2024-09-15';
  const endDate = parseIsoDate(input.endDate) ? input.endDate.trim() : '2026-03-10';
  const purchasePrice = clampMoney(input.purchasePrice, 0, 50000000, 850000);
  const salePrice = clampMoney(input.salePrice, 0, 50000000, 960000);
  const deductibleCosts = clampMoney(input.deductibleCosts, 0, 20000000, 28000);
  const otherIncome = clampMoney(input.otherIncome, 0, 10000000, 85000);
  const mainHomeArea = Boolean(input.mainHomeArea);
  const mainHomeTime = Boolean(input.mainHomeTime);
  const mainHomeLimit = input.mainHomeLimit === undefined ? true : Boolean(input.mainHomeLimit);
  const specialExemption = ['inherited', 'rollover'].includes(input.specialExemption)
    ? input.specialExemption
    : 'none';

  return {
    startDate,
    endDate,
    purchasePrice,
    salePrice,
    deductibleCosts,
    otherIncome,
    mainHomeArea,
    mainHomeTime,
    mainHomeLimit,
    specialExemption
  };
}

function computeIncomeTax(annualTaxableIncome) {
  const income = Math.max(0, Number(annualTaxableIncome) || 0);
  let prevCap = 0;
  let total = 0;
  for (const b of NZ_TAX_BRACKETS) {
    if (income <= prevCap) break;
    const slice = Math.min(income, b.upTo) - prevCap;
    total += slice * b.rate;
    prevCap = b.upTo;
  }
  return total;
}

function marginalRateAt(income) {
  const inc = Math.max(0, Number(income) || 0);
  for (const b of NZ_TAX_BRACKETS) {
    if (inc <= b.upTo) return b.rate;
  }
  return 0.39;
}

function computeProgressiveTaxSlice(otherIncome, taxableGain) {
  const base = Math.max(0, Number(otherIncome) || 0);
  const gain = Math.max(0, Number(taxableGain) || 0);
  if (gain <= 0) {
    return {
      baseTax: Math.round(computeIncomeTax(base)),
      totalTax: 0,
      effectiveRate: 0,
      topMarginalRate: marginalRateAt(base),
      slices: []
    };
  }

  const combined = base + gain;
  const baseTax = computeIncomeTax(base);
  const combinedTax = computeIncomeTax(combined);
  const incremental = Math.max(0, combinedTax - baseTax);

  let prevCap = 0;
  const slices = [];
  for (const b of NZ_TAX_BRACKETS) {
    const lo = Math.max(prevCap, base);
    const hi = Math.min(b.upTo, combined);
    if (hi > lo) {
      const amount = hi - lo;
      slices.push({
        rate: b.rate,
        label: b.label,
        amount: Math.round(amount),
        tax: Math.round(amount * b.rate)
      });
    }
    prevCap = b.upTo;
  }

  return {
    baseTax: Math.round(baseTax),
    totalTax: Math.round(incremental),
    effectiveRate: incremental / gain,
    topMarginalRate: marginalRateAt(combined),
    slices
  };
}

function evaluateBrightline(input = {}) {
  const cfg = normalizeConfig(input);
  const cutoffDate = addYearsIso(cfg.startDate, 2);
  const safeDate = addDaysIso(cutoffDate, 1);
  const daysHeld = diffDaysIso(cfg.startDate, cfg.endDate);
  const totalWindowDays = diffDaysIso(cfg.startDate, cutoffDate);
  const daysToSafe = Math.max(0, diffDaysIso(cfg.endDate, safeDate));

  const invalidDates = cfg.endDate < cfg.startDate;
  const preJuly2024 = !invalidDates && cfg.endDate < TWO_YEAR_EFFECTIVE_DATE;
  const withinBrightline = !invalidDates && !preJuly2024 && cfg.endDate <= cutoffDate;

  const mainHomeQualifies = cfg.mainHomeArea && cfg.mainHomeTime && cfg.mainHomeLimit;
  const hasSpecialExemption = cfg.specialExemption === 'inherited' || cfg.specialExemption === 'rollover';

  const grossGain = cfg.salePrice - cfg.purchasePrice;
  const netGain = grossGain - cfg.deductibleCosts;

  let status = 'taxable';
  if (invalidDates) {
    status = 'invalid';
  } else if (preJuly2024) {
    status = 'legacy';
  } else if (!withinBrightline) {
    status = 'exempt-time';
  } else if (hasSpecialExemption) {
    status = 'exempt-special';
  } else if (mainHomeQualifies) {
    status = 'exempt-main-home';
  } else if (netGain <= 0) {
    status = 'ringfenced-loss';
  } else {
    status = 'taxable';
  }

  const isTaxable = status === 'taxable';
  const taxableGain = isTaxable ? Math.max(0, netGain) : 0;
  const tax = computeProgressiveTaxSlice(cfg.otherIncome, taxableGain);
  const afterTaxGain = netGain - tax.totalTax;

  return {
    config: cfg,
    cutoffDate,
    safeDate,
    daysHeld,
    totalWindowDays,
    daysToSafe,
    invalidDates,
    preJuly2024,
    withinBrightline,
    mainHomeQualifies,
    hasSpecialExemption,
    grossGain,
    netGain,
    taxableGain,
    taxDue: tax.totalTax,
    effectiveRate: tax.effectiveRate,
    topMarginalRate: tax.topMarginalRate,
    baseIncomeTax: tax.baseTax,
    slices: tax.slices,
    afterTaxGain,
    status
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    TWO_YEAR_EFFECTIVE_DATE,
    NZ_TAX_BRACKETS,
    parseIsoDate,
    addYearsIso,
    addDaysIso,
    diffDaysIso,
    normalizeConfig,
    computeIncomeTax,
    computeProgressiveTaxSlice,
    evaluateBrightline
  };
}
