import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

describe('secondary screens visual polish contracts', () => {
  it('loads secondary polish via report.css after app chrome', () => {
    const app = read('src/app/App.tsx');
    expect(app).toMatch(/styles\/app\.css/);
    for (const file of ['src/ui/Celebration.tsx', 'src/ui/HowRootsWork.tsx', 'src/ui/Redeem.tsx', 'src/ui/ProgressReport.tsx']) {
      expect(read(file)).toMatch(/styles\/report\.css/);
    }
    const reportCss = read('src/styles/report.css');
    expect(reportCss).toMatch(/ww-celebrate-pop-calm/);
  });

  it('report surfaces use full borders, concentric radii, and tabular counts', () => {
    const reportCss = read('src/styles/report.css');
    expect(reportCss).not.toMatch(/border-left:\s*\d/);
    expect(reportCss).toMatch(/ww-report-panel/);
    expect(reportCss).toMatch(/--ww-report-inner:\s*calc/);
    expect(reportCss).toMatch(/min-height:\s*44px/);
    expect(reportCss).toMatch(/@media print/);

    const reportTsx = read('src/ui/ProgressReport.tsx');
    expect(reportTsx).toMatch(/ww-tabular/);
    expect(reportTsx).not.toMatch(/ww-report-summary/);
    expect(reportTsx).toContain('LinkRow');
    expect(reportTsx).not.toContain('Learning saved on this device.');
    expect(reportTsx).not.toMatch(/border-left/);

    const tactile = read('src/styles/tactile.css');
    expect(tactile).toMatch(/ww-report \.ww-tabular/);
  });

  it('celebration uses calm transform entrances and tabular XP', () => {
    const reportCss = read('src/styles/report.css');
    expect(reportCss).toMatch(/ww-celebrate-pop-calm/);
    expect(reportCss).not.toMatch(/scale\(1\.04\)/);
    const celebration = read('src/ui/Celebration.tsx');
    expect(celebration).toMatch(/ww-tabular/);
  });

  it('how roots work row is full-width with a chevron affordance', () => {
    const how = read('src/ui/HowRootsWork.tsx');
    expect(how).toMatch(/ww-how-chevron/);
    expect(how).toMatch(/›/);
    const reportCss = read('src/styles/report.css');
    expect(reportCss).toMatch(/\.ww-how-toggle[\s\S]*width:\s*100%/);
    expect(reportCss).toMatch(/\.ww-how-toggle[\s\S]*min-height:\s*44px/);
  });

  it('redeem code field shakes on error and uses tabular numerals', () => {
    const redeem = read('src/ui/Redeem.tsx');
    expect(redeem).toMatch(/ww-tactile-shake/);
    expect(redeem).toMatch(/ww-redeem-code/);
    expect(redeem).toMatch(/ww-tabular/);
  });

  it('does not enable checkout flags in secondary-screen files', () => {
    const touched = [
      read('src/ui/ProgressReport.tsx'),
      read('src/ui/Redeem.tsx'),
      read('src/ui/Celebration.tsx'),
      read('src/ui/ParentGate.tsx'),
      read('src/ui/Support.tsx'),
      read('src/styles/report.css'),
      read('src/styles/tactile.css'),
      read('src/main.tsx'),
    ].join('\n');
    expect(touched).not.toMatch(/VITE_CHECKOUT_ENABLED|CHECKOUT_ENABLED/);
    expect(touched).not.toMatch(/src\/styles\/app\.css/);
  });
});