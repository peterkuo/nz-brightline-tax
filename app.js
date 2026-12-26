'use strict';

const el = id => document.getElementById(id);
const storageKey = 'nz-brightline-tax.language';
const stateKey = 'nz-brightline-tax.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  startDate: '2024-09-15',
  endDate: '2026-03-10',
  purchasePrice: 850000,
  salePrice: 960000,
  deductibleCosts: 28000,
  otherIncome: 85000,
  mainHomeArea: false,
  mainHomeTime: false,
  mainHomeLimit: true,
  specialExemption: 'none'
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatNzd(amount) {
  const n = Math.round(Number(amount) || 0);
  const abs = Math.abs(n).toLocaleString('en-NZ');
  return (n < 0 ? '−$' : '$') + abs;
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'nz-brightline-tax', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderTimeline(res) {
  const svg = el('timelineSvg');
  if (!svg) return;
  const W = 600;
  const padL = 36;
  const padR = 36;
  const trackW = W - padL - padR;
  const yBar = 38;

  // Map timeline so 2-year cutoff sits at 78% of track width, leaving room past 2 yrs.
  const cutoffFrac = 0.78;
  const totalDays = Math.max(1, res.totalWindowDays);
  const ratio = res.invalidDates ? 0 : Math.max(0, Math.min(1.25, res.daysHeld / totalDays));
  const xStart = padL;
  const xCutoff = padL + trackW * cutoffFrac;
  const xEnd = padL + trackW * Math.min(1.0, ratio * cutoffFrac);

  const nodes = [];
  // Safe zone past 2-year cutoff
  nodes.push(svgEl('rect', {
    x: xCutoff, y: yBar - 6, width: padL + trackW - xCutoff, height: 12, rx: 6,
    fill: '#e6eee9'
  }));
  // 2-year taxable window track
  nodes.push(svgEl('rect', {
    x: xStart, y: yBar - 6, width: xCutoff - xStart, height: 12, rx: 6,
    fill: '#e2e0d5'
  }));

  // Active held bar
  const barColor = res.status === 'taxable' ? '#a63429'
    : res.withinBrightline ? '#9a5b13' : '#2f5746';
  if (!res.invalidDates) {
    nodes.push(svgEl('rect', {
      x: xStart, y: yBar - 6, width: Math.max(6, xEnd - xStart), height: 12, rx: 6,
      fill: barColor
    }));
  }

  // 2-yr cutoff vertical tick
  nodes.push(svgEl('line', {
    x1: xCutoff, y1: yBar - 16, x2: xCutoff, y2: yBar + 16,
    stroke: '#2f5746', 'stroke-width': 2, 'stroke-dasharray': '3 3'
  }));
  nodes.push(svgEl('text', {
    x: xCutoff, y: 16, 'text-anchor': 'middle', fill: '#2f5746', 'font-size': 11, 'font-weight': 700
  }, '2-yr safe: ' + res.safeDate));

  // Start marker
  nodes.push(svgEl('circle', {
    cx: xStart, cy: yBar, r: 5.5, fill: '#252f28', stroke: '#fffef9', 'stroke-width': 2
  }));
  nodes.push(svgEl('text', {
    x: xStart, y: yBar + 28, 'text-anchor': 'start', fill: '#5b665e', 'font-size': 11
  }, res.config.startDate));

  // End (sale agreement) marker
  if (!res.invalidDates) {
    nodes.push(svgEl('circle', {
      cx: xEnd, cy: yBar, r: 6.5, fill: barColor, stroke: '#fffef9', 'stroke-width': 2
    }));
    const anchor = xEnd > W - 90 ? 'end' : xEnd < 90 ? 'start' : 'middle';
    nodes.push(svgEl('text', {
      x: xEnd, y: yBar + 28, 'text-anchor': anchor, fill: '#252f28', 'font-size': 11, 'font-weight': 700
    }, res.config.endDate));
  }

  svg.replaceChildren(...nodes);
}

const SLICE_COLORS = {
  0.105: '#7c9a87',
  0.175: '#527962',
  0.30: '#2f5746',
  0.33: '#9a5b13',
  0.39: '#a63429'
};

function renderBracketBar(res) {
  const wrap = el('bracketWrap');
  const bar = el('bracketBar');
  const legend = el('bracketLegend');
  if (!wrap || !bar || !legend) return;

  if (!res.slices.length || res.taxableGain <= 0) {
    wrap.hidden = true;
    bar.replaceChildren();
    legend.replaceChildren();
    return;
  }
  wrap.hidden = false;
  const segs = [];
  const items = [];
  for (const s of res.slices) {
    const pct = Math.max(2, (s.amount / res.taxableGain) * 100);
    const color = SLICE_COLORS[s.rate] || '#2f5746';
    const seg = document.createElement('div');
    seg.className = 'bracket-seg';
    seg.style.width = pct.toFixed(2) + '%';
    seg.style.background = color;
    seg.title = `${s.label}: ${formatNzd(s.amount)} -> ${formatNzd(s.tax)}`;
    segs.push(seg);

    const item = document.createElement('span');
    item.className = 'bleg-item';
    const dot = document.createElement('i');
    dot.className = 'bleg-dot';
    dot.style.background = color;
    const label = document.createTextNode(`${s.label} (${formatNzd(s.amount)})`);
    item.append(dot, label);
    items.push(item);
  }
  bar.replaceChildren(...segs);
  legend.replaceChildren(...items);
}

function render() {
  const t = messages[currentLang()];
  const res = evaluateBrightline(state);
  state = res.config;

  const statusLabels = {
    'taxable': t.statusTaxable,
    'exempt-time': t.statusExemptTime,
    'exempt-main-home': t.statusExemptMainHome,
    'exempt-special': t.statusExemptSpecial,
    'ringfenced-loss': t.statusRingfenced,
    'legacy': t.statusLegacy,
    'invalid': t.statusInvalid
  };

  const pill = el('statusPill');
  pill.dataset.status = res.status;
  pill.textContent = statusLabels[res.status] || t.statusTaxable;

  el('taxDueValue').textContent = formatNzd(res.taxDue);

  let subText = '';
  if (res.status === 'taxable') {
    subText = t.subTaxable
      .replace('{eff}', (res.effectiveRate * 100).toFixed(1))
      .replace('{top}', (res.topMarginalRate * 100).toFixed(1));
  } else if (res.status === 'exempt-time') {
    subText = t.subExemptTime.replace('{safe}', res.safeDate);
  } else if (res.status === 'exempt-main-home') {
    subText = t.subExemptMainHome;
  } else if (res.status === 'exempt-special') {
    subText = t.subExemptSpecial;
  } else if (res.status === 'ringfenced-loss') {
    subText = t.subRingfenced;
  } else if (res.status === 'legacy') {
    subText = t.subLegacy;
  } else {
    subText = t.subInvalid;
  }
  el('heroSub').textContent = subText;

  el('afterTaxValue').textContent = formatNzd(res.afterTaxGain);
  el('safeDateValue').textContent = res.safeDate;

  if (res.invalidDates) {
    el('timelineCounter').textContent = t.statusInvalid;
  } else if (res.withinBrightline) {
    el('timelineCounter').textContent =
      t.daysHeld.replace('{n}', String(res.daysHeld)) + ' · ' +
      t.daysRemaining.replace('{n}', String(res.daysToSafe));
  } else {
    const past = Math.max(0, res.daysHeld - res.totalWindowDays);
    el('timelineCounter').textContent =
      t.daysHeld.replace('{n}', String(res.daysHeld)) + ' · ' +
      t.pastCutoff.replace('{n}', String(past));
  }

  // Sync switches & segmented buttons
  el('chkArea').setAttribute('aria-checked', String(state.mainHomeArea));
  el('chkTime').setAttribute('aria-checked', String(state.mainHomeTime));
  el('chkLimit').setAttribute('aria-checked', String(state.mainHomeLimit));
  for (const btn of document.querySelectorAll('[data-exemption]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.exemption === state.specialExemption));
  }

  // Sync inputs without disrupting active typing
  const inputMap = {
    startDate: state.startDate,
    endDate: state.endDate,
    purchasePrice: String(state.purchasePrice),
    salePrice: String(state.salePrice),
    deductibleCosts: String(state.deductibleCosts),
    otherIncome: String(state.otherIncome)
  };
  for (const [id, val] of Object.entries(inputMap)) {
    const node = el(id);
    if (node && document.activeElement !== node) node.value = val;
  }

  // Breakdown cells
  el('bdGain').textContent = formatNzd(res.netGain);
  el('bdTaxableGain').textContent = formatNzd(res.taxableGain);
  el('bdBracket').textContent = (res.topMarginalRate * 100).toFixed(1) + '%';
  el('bdEffective').textContent = (res.effectiveRate * 100).toFixed(1) + '%';

  renderTimeline(res);
  renderBracketBar(res);
}

// Event wiring
for (const [id, field] of [
  ['startDate', 'startDate'],
  ['endDate', 'endDate']
]) {
  el(id).onchange = () => {
    state = normalizeConfig({ ...state, [field]: el(id).value });
    saveState();
    render();
  };
}

el('jumpSafeDate').onclick = () => {
  const res = evaluateBrightline(state);
  state = normalizeConfig({ ...state, endDate: res.safeDate });
  saveState();
  render();
};

for (const [id, field] of [
  ['chkArea', 'mainHomeArea'],
  ['chkTime', 'mainHomeTime'],
  ['chkLimit', 'mainHomeLimit']
]) {
  el(id).onclick = () => {
    state = normalizeConfig({ ...state, [field]: !state[field] });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-exemption]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, specialExemption: btn.dataset.exemption });
    saveState();
    render();
  };
}

for (const [id, field] of [
  ['purchasePrice', 'purchasePrice'],
  ['salePrice', 'salePrice'],
  ['deductibleCosts', 'deductibleCosts'],
  ['otherIncome', 'otherIncome']
]) {
  el(id).oninput = () => {
    const n = Number(el(id).value);
    if (Number.isFinite(n) && n >= 0) {
      state = normalizeConfig({ ...state, [field]: n });
      saveState();
      render();
    }
  };
  el(id).onblur = () => {
    el(id).value = String(state[field]);
  };
}

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = evaluateBrightline(state);
  const statusMap = {
    'taxable': t.statusTaxable,
    'exempt-time': t.statusExemptTime,
    'exempt-main-home': t.statusExemptMainHome,
    'exempt-special': t.statusExemptSpecial,
    'ringfenced-loss': t.statusRingfenced,
    'legacy': t.statusLegacy,
    'invalid': t.statusInvalid
  };
  const text = t.summaryTemplate
    .replace('{start}', res.config.startDate)
    .replace('{end}', res.config.endDate)
    .replace('{safe}', res.safeDate)
    .replace('{status}', statusMap[res.status] || t.statusTaxable)
    .replace('{gain}', formatNzd(res.netGain))
    .replace('{tax}', formatNzd(res.taxDue))
    .replace('{afterTax}', formatNzd(res.afterTaxGain));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
