'use strict';

// (A)-class New Zealand-specific app: UI supports English (en) only.
// Unsupported primary browser languages fall back to English per webapp-kit/languages.md.
const messages = {
  "en": {
    "name": "English",
    "appTitle": "NZ Bright-line Tax Check",
    "regionBadge": "NZ Only",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help & NZ Rules",
    "close": "Close",
    "share": "Share",
    "shareCopied": "Link copied.",
    "shareFailed": "Unable to share or copy the link.",
    "heroLabel": "Estimated bright-line income tax",
    "statusTaxable": "Taxable under 2-yr rule",
    "statusExemptTime": "Exempt — held > 2 years",
    "statusExemptMainHome": "Exempt — Main Home",
    "statusExemptSpecial": "Exempt — Rollover / Inherited",
    "statusRingfenced": "No tax — Ring-fenced loss",
    "statusLegacy": "Pre-1 Jul 2024 sale date",
    "statusInvalid": "Check dates",
    "subTaxable": "Effective {eff}% on gain · Top NZ bracket {top}%",
    "subExemptTime": "Outside 2-year window (safe from {safe})",
    "subExemptMainHome": "Main home exclusion applies within 2-yr period",
    "subExemptSpecial": "Transfer falls outside standard bright-line tax",
    "subRingfenced": "Bright-line losses can only offset bright-line gains",
    "subLegacy": "Sales agreed before 1 Jul 2024 used 5/10-yr rules",
    "subInvalid": "Sale agreement date is before title start date",
    "afterTaxLabel": "Net gain after bright-line tax",
    "safeDateLabel": "First tax-free sale date (2 yrs + 1d)",
    "timelineHeading": "2-year bright-line timeline",
    "daysHeld": "{n} days held",
    "daysRemaining": "{n} days until 2-yr safe date",
    "pastCutoff": "{n} days past 2-yr cutoff",
    "timelineTitle": "2-Year Bright-line & Exclusion Check",
    "startDateLabel": "Bright-line start date (LINZ title / settlement)",
    "endDateLabel": "Bright-line end date (sale agreement signed)",
    "jumpSafeDate": "Test safe date",
    "mainHomeHeading": "Main Home Exclusion Check",
    "chkAreaLabel": ">50% of property area used as your main home",
    "chkTimeLabel": "Lived there as main home >50% of the period",
    "chkLimitLabel": "Not used twice in past 2 yrs & no regular pattern",
    "specialHeading": "Special transfer exemption",
    "exNone": "Standard sale",
    "exInherited": "Inherited",
    "exRollover": "Rollover / Relationship",
    "gainHeading": "Capital Gain & Marginal Tax (NZD)",
    "purchaseLabel": "Purchase price (NZD)",
    "saleLabel": "Sale price (NZD)",
    "costsLabel": "Deductible costs & improvements",
    "otherIncomeLabel": "Other annual taxable income (NZD)",
    "bdGain": "Net capital gain",
    "bdTaxableGain": "Taxable bright-line gain",
    "bdBracket": "Top NZ tax bracket",
    "bdEffective": "Effective rate on gain",
    "bracketBarLabel": "NZ 2025–2026 progressive tax slices on gain",
    "copySummary": "Copy summary",
    "reset": "Reset",
    "copied": "Summary copied to clipboard.",
    "copyFallback": "Copy failed. Please select and copy from screen.",
    "resetDone": "Inputs reset.",
    "undo": "Undo",
    "disclaimerShort": "Local estimate only (NZ IRD 2-year rule from 1 Jul 2024 & 2025–2026 tax brackets). Not official legal, tax, or financial advice.",
    "regionHeading": "New Zealand (NZ) Rules & Disclaimer",
    "regionNotice": "Built strictly for New Zealand residential property under IRD's 2-year bright-line rule (disposals on or after 1 July 2024) and 2025–2026 individual tax rates (10.5% to $15,600 · 17.5% to $53,500 · 30% to $78,100 · 33% to $180,000 · 39% over $180,000). Bright-line start is normally LINZ title registration; end is normally the binding sale agreement date (off-the-plan and subdivided land may start at contract date). Local estimate only — not official legal, tax, or financial advice; confirm your position with IRD or a NZ tax advisor.",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "moreApps": "More apps by TaiOne ↗",
    "moreAppsAria": "More apps by TaiOne (opens in a new tab)",
    "feedback": "Report issue / suggestion / wish",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online.",
    "summaryTemplate": "NZ Bright-line Tax Check (IRD 2-yr rule)\nStart: {start} · Sale agreement: {end} (Safe from {safe})\nStatus: {status}\nNet gain: {gain} · Est. NZ tax: {tax} · After-tax gain: {afterTax}"
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const [base] = String(tag).toLowerCase().replaceAll('_', '-').split('-');
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}

if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
