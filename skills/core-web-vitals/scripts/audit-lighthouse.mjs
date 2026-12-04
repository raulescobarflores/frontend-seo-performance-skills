#!/usr/bin/env node
/**
 * Cross-platform Chrome Lighthouse CLI audit runner for the core-web-vitals skill.
 *
 * Usage:
 *   1. Build for production (e.g. `npm run build`).
 *   2. Start a production preview server (e.g. `npx vite preview --port 4173`,
 *      `npx next start -p 3000`, `npx astro preview`, etc.).
 *      NEVER audit a dev server (unminified JS/HMR falsifies Performance & TBT).
 *   3. Run:
 *        node audit-lighthouse.mjs http://localhost:4173/
 *        node audit-lighthouse.mjs https://example.com/ --desktop
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const rawArgs = process.argv.slice(2);
const isDesktop = rawArgs.includes('--desktop');
const targetUrl = rawArgs.find((arg) => !arg.startsWith('--')) || 'http://localhost:4173/';
const outJson = path.join(os.tmpdir(), `lh-report-${Date.now()}.json`);

const isWin = process.platform === 'win32';
const npxCmd = isWin ? 'npx.cmd' : 'npx';

const lhArgs = [
  '--yes',
  'lighthouse',
  targetUrl,
  '--output=json',
  `--output-path=${outJson}`,
  '--only-categories=performance,accessibility,best-practices,seo',
  '--chrome-flags=--headless=new --no-sandbox',
  '--quiet',
];

if (isDesktop) {
  lhArgs.push('--preset=desktop');
}

console.log(`[Lighthouse] Auditing ${targetUrl} (${isDesktop ? 'desktop' : 'mobile'})...`);

try {
  execFileSync(npxCmd, lhArgs, { stdio: 'inherit', shell: isWin });

  const report = JSON.parse(fs.readFileSync(outJson, 'utf8'));
  const pct = (score) => Math.round((score || 0) * 100);

  console.log('\n=== LIGHTHOUSE SCORES ===');
  console.log(`Performance:    ${pct(report.categories.performance?.score)}`);
  console.log(`Accessibility:  ${pct(report.categories.accessibility?.score)}`);
  console.log(`Best Practices: ${pct(report.categories['best-practices']?.score)}`);
  console.log(`SEO:            ${pct(report.categories.seo?.score)}`);

  console.log('\n=== CORE WEB VITALS & LAB METRICS ===');
  for (const key of [
    'first-contentful-paint',
    'largest-contentful-paint',
    'total-blocking-time',
    'cumulative-layout-shift',
    'speed-index',
  ]) {
    const audit = report.audits[key];
    if (audit) console.log(`${audit.title}: ${audit.displayValue || audit.numericValue}`);
  }

  console.log('\n=== OPPORTUNITIES / FAILING AUDITS (< 90) ===');
  Object.values(report.audits)
    .filter((a) => typeof a.score === 'number' && a.score < 0.9)
    .sort((a, b) => a.score - b.score)
    .slice(0, 12)
    .forEach((a) => {
      console.log(`- [${pct(a.score)}] ${a.id}: ${a.title}${a.displayValue ? ` (${a.displayValue})` : ''}`);
    });
} finally {
  if (fs.existsSync(outJson)) {
    fs.unlinkSync(outJson);
  }
}
