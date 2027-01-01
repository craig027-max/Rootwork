import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

describe('progress report, parent gate, and support unslop contracts', () => {
  it('drops redundant report stat cards and uses a full-width Back row', () => {
    const report = read('src/ui/ProgressReport.tsx');
    const css = read('src/styles/report.css');
    expect(report).not.toContain('ww-report-summary');
    expect(report).not.toContain('ReportStat');
    expect(report).not.toContain('Learning saved on this device.');
    expect(report).not.toContain('Repeat-miss count on this device.');
    expect(report).toContain('LinkRow');
    expect(report).toContain('data-label="Meaning"');
    expect(report).toContain('Print or save as PDF');
    expect(css).toMatch(/\.ww-report-controls\s*\{[^}]*grid-template-columns:\s*1fr 1fr/);
    expect(css).toMatch(/@media \(max-width: 640px\)[\s\S]*?\.ww-report-table thead\s*\{[^}]*display:\s*none/);
    expect(css).toMatch(/@media print[\s\S]*?\.ww-report-table thead\s*\{[^}]*display:\s*table-header-group/);
    expect(css).not.toMatch(/border-left:\s*\d/);
  });

  it('keeps the grown-up check and uses a 44px Back row', () => {
    const gate = read('src/ui/ParentGate.tsx');
    const css = read('src/styles/app.css');
    expect(gate).toContain('Grown-ups only');
    expect(gate).toContain('gateContinueLine');
    expect(gate).toContain('LinkRow');
    expect(gate).toContain('Back to learning');
    expect(gate).not.toMatch(/variant="ghost"/);
    expect(css).toMatch(/\.ww-gate h1[\s\S]*?hyphens:\s*none/);
    expect(css).toMatch(/\.ww-link-row\s*\{[^}]*min-height:\s*44px/);
    expect(css).toMatch(/\.ww-gate \.ww-input\s*\{[^}]*min-height:\s*44px/);
  });

  it('keeps support copy and uses a full-width Back row', () => {
    const support = read('src/ui/Support.tsx');
    expect(support).toContain('Need help?');
    expect(support).toContain('WW-XXXX-XXXX');
    expect(support).toContain('1–2 business days');
    expect(support).toContain('LinkRow');
    expect(support).toContain('Back to learning');
    expect(support).not.toContain('variant="ghost"');
  });

  it('does not enable checkout flags on these screens', () => {
    const touched = [
      read('src/ui/ProgressReport.tsx'),
      read('src/ui/ParentGate.tsx'),
      read('src/ui/Support.tsx'),
      read('src/styles/report.css'),
    ].join('\n');
    expect(touched).not.toMatch(/VITE_CHECKOUT_ENABLED|CHECKOUT_ENABLED/);
  });
});
