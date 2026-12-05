import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(join(root, 'css/roeia-ui.css'), 'utf8');

// ------------------------------------------------------- physical-property scan
const PHYSICAL_PATTERNS = [
  { name: 'margin-left/right', re: /margin-(left|right)\s*:/g },
  { name: 'padding-left/right', re: /padding-(left|right)\s*:/g },
  { name: 'border-left/right', re: /border-(left|right)\s*:/g },
  { name: 'left:/right: positioning', re: /(^|[\s{;])(left|right)\s*:/gm },
  { name: 'text-align left/right', re: /text-align\s*:\s*(left|right)\b/g },
  { name: 'float left/right', re: /float\s*:\s*(left|right)\b/g },
  { name: 'border-*-left/right radius', re: /border-(top|bottom)-(left|right)-radius\s*:/g },
];

test('CSS contains ZERO physical direction properties', () => {
  const hits = [];
  for (const { name, re } of PHYSICAL_PATTERNS) {
    for (const m of css.matchAll(re)) hits.push(`${name}: "${m[0].trim()}"`);
  }
  assert.deepEqual(hits, [], `physical properties found:\n${hits.join('\n')}`);
});

test('CSS uses logical properties throughout', () => {
  for (const prop of ['margin-inline', 'padding-inline', 'inset-inline', 'border-inline', 'text-align: start']) {
    assert.ok(css.includes(prop), `expected ${prop}`);
  }
});

test('CSS defines all contract tokens', () => {
  const tokens = [
    '--rk-navy:#0B1F4A', '--rk-navy-2:#12306E', '--rk-ink:#101828', '--rk-magenta:#B4003A',
    '--rk-pink:#FF6DB5', '--rk-bg:#F7F8FC', '--rk-surface:#FFFFFF', '--rk-muted:#5B6472',
    '--rk-border:#E3E7EF', '--rk-success:#0E7C4A', '--rk-warning:#B54708', '--rk-danger:#B42318',
    '--rk-info:#175CD3',
  ];
  const flat = css.replace(/\s+/g, '');
  for (const t of tokens) assert.ok(flat.includes(t), `missing token ${t}`);
  assert.ok(css.includes('[data-theme="dark"]'), 'dark theme block');
  for (const t of ['--rk-bg:#05070D', '--rk-surface:#0D1220', '--rk-ink:#F2F4F7', '--rk-muted:#98A2B3', '--rk-border:#1D2939']) {
    assert.ok(flat.includes(t), `missing dark token ${t}`);
  }
});

test('CSS defines spacing, radius and type scales', () => {
  for (const t of ['--rk-space-1:4px', '--rk-space-2:8px', '--rk-space-3:12px', '--rk-space-4:16px',
    '--rk-space-5:20px', '--rk-space-6:24px', '--rk-space-8:32px', '--rk-space-10:40px', '--rk-space-12:48px',
    '--rk-radius-sm:8px', '--rk-radius:12px', '--rk-radius-lg:16px', '--rk-radius-pill:999px',
    '--rk-text-xs:12px', '--rk-text-sm:13px', '--rk-text-base:16px', '--rk-text-lg:18px',
    '--rk-text-xl:20px', '--rk-text-2xl:24px', '--rk-text-3xl:32px', '--rk-text-hero:40px']) {
    assert.ok(css.replace(/\s+/g, '').includes(t), `missing ${t}`);
  }
});

test('CSS styles every contract component class', () => {
  const classes = [
    '.rk-btn', '.rk-btn--primary', '.rk-btn--secondary', '.rk-btn--ghost', '.rk-btn--danger',
    '.rk-btn--sm', '.rk-btn--lg', '.rk-input', '.rk-select', '.rk-textarea', '.rk-field',
    '.rk-card', '.rk-badge', '.rk-badge--success', '.rk-badge--warning', '.rk-badge--danger',
    '.rk-badge--info', '.rk-badge--neutral', '.rk-alert', '.rk-table', '.rk-pagination',
    '.rk-tabs', '.rk-modal', '.rk-toast', '.rk-skeleton', '.rk-empty', '.rk-progress',
    '.rk-avatar', '.rk-chip', '.rk-breadcrumb', '.rk-stepper', '.rk-phone-input',
    '.rk-currency-input', '.rk-datepicker', '.rk-search', '.rk-toggle', '.rk-checkbox',
    '.rk-radio', '.rk-rating',
  ];
  for (const c of classes) assert.ok(css.includes(c), `missing class ${c}`);
});

test('CSS: sticky table header, focus-visible rings, reduced motion', () => {
  assert.ok(/position:\s*sticky/.test(css), 'sticky header');
  assert.ok(css.includes(':focus-visible'), 'focus-visible');
  assert.ok(css.includes('prefers-reduced-motion: reduce'), 'reduced motion');
  assert.ok(css.includes('--rk-leading: 1.7'), 'Arabic line-height ≥1.7');
});

test('CSS transitions animate transform/opacity only (plus color/border)', () => {
  const transitions = [...css.matchAll(/transition:\s*([^;]+);/g)].map((m) => m[1]);
  assert.ok(transitions.length > 5);
  for (const t of transitions) {
    assert.ok(!/\b(width|height|margin|padding|top|bottom|inset)\b/.test(t) || t.includes('width var(--rk-motion)') && t.trim().startsWith('width'),
      `suspicious transition: ${t}`);
  }
  // the one width transition is the progress bar fill, explicitly allowed
  const widthTransitions = transitions.filter((t) => t.includes('width'));
  assert.equal(widthTransitions.length, 1);
});

// ------------------------------------------------------------------ contrast
function parseTokens(block) {
  const out = {};
  for (const m of block.matchAll(/(--rk-[a-z0-9-]+)\s*:\s*(#[0-9A-Fa-f]{6})/g)) out[m[1]] = m[2];
  return out;
}
const rootBlock = css.match(/:root\s*\{([\s\S]*?)\n\}/)[1];
const darkBlock = css.match(/\[data-theme="dark"\]\s*\{([\s\S]*?)\n\}/)[1];
const light = parseTokens(rootBlock);
const dark = { ...light, ...parseTokens(darkBlock) };

function luminance(hex) {
  const c = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(c.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const TEXT_PAIRS = [
  ['ink on bg', '--rk-ink', '--rk-bg'],
  ['ink on surface', '--rk-ink', '--rk-surface'],
  ['ink on surface-2', '--rk-ink', '--rk-surface-2'],
  ['muted on bg', '--rk-muted', '--rk-bg'],
  ['muted on surface', '--rk-muted', '--rk-surface'],
  ['muted on surface-2', '--rk-muted', '--rk-surface-2'],
  ['success badge', '--rk-success', '--rk-success-bg'],
  ['warning badge', '--rk-warning', '--rk-warning-bg'],
  ['danger badge', '--rk-danger', '--rk-danger-bg'],
  ['info badge', '--rk-info', '--rk-info-bg'],
  ['accent on surface', '--rk-accent', '--rk-surface'],
];

test('WCAG contrast: light theme text pairs ≥ 4.5', () => {
  for (const [name, fg, bg] of TEXT_PAIRS) {
    const ratio = contrast(light[fg], light[bg]);
    assert.ok(ratio >= 4.5, `light ${name}: ${ratio.toFixed(2)} < 4.5`);
  }
});

test('WCAG contrast: dark theme text pairs ≥ 4.5', () => {
  for (const [name, fg, bg] of TEXT_PAIRS) {
    const ratio = contrast(dark[fg], dark[bg]);
    assert.ok(ratio >= 4.5, `dark ${name}: ${ratio.toFixed(2)} < 4.5`);
  }
});

test('WCAG contrast: button and brand pairs', () => {
  assert.ok(contrast('#FFFFFF', light['--rk-magenta']) >= 4.5, 'white on magenta');
  assert.ok(contrast('#FFFFFF', light['--rk-navy']) >= 4.5, 'white on navy');
  assert.ok(contrast('#FFFFFF', light['--rk-navy-2']) >= 4.5, 'white on navy-2 (avatar)');
  assert.ok(contrast(light['--rk-on-primary'], light['--rk-primary']) >= 4.5, 'light primary button');
  assert.ok(contrast(dark['--rk-on-primary'], dark['--rk-primary']) >= 4.5, 'dark primary button');
  assert.ok(contrast('#1A0505', dark['--rk-danger']) >= 4.5, 'dark danger button text');
  assert.ok(contrast(light['--rk-pink'], light['--rk-navy']) >= 3, 'pink accent on navy (UI ≥3)');
  assert.ok(contrast(dark['--rk-focus'], dark['--rk-bg']) >= 3, 'dark focus ring on bg (UI ≥3)');
  assert.ok(contrast(light['--rk-focus'], light['--rk-bg']) >= 3, 'light focus ring on bg (UI ≥3)');
});
