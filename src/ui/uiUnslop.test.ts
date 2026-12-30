import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const appCss = readFileSync(join(process.cwd(), 'src/styles/app.css'), 'utf8');
const tierMenu = readFileSync(join(process.cwd(), 'src/ui/home/TierMenu.tsx'), 'utf8');
const scene = readFileSync(join(process.cwd(), 'src/ui/Scene.tsx'), 'utf8');
const dashboard = readFileSync(join(process.cwd(), 'src/ui/ParentDashboard.tsx'), 'utf8');
const paywall = readFileSync(join(process.cwd(), 'src/ui/Paywall.tsx'), 'utf8');

describe('UI unslop — scene slots and skeletons', () => {
  it('reserves scene canvas space and drops decorative deck border-left', () => {
    expect(scene).toContain('ww-scene-canvas');
    expect(appCss).toMatch(/\.ww-scene-canvas\s*\{[^}]*min-height:\s*0/);
    expect(appCss).toMatch(/\.ww-detail-scene\s*\{[^}]*aspect-ratio:\s*16\s*\/\s*9/);
    expect(appCss).toMatch(/\.ww-gallery-stage\s*\{[^}]*aspect-ratio:\s*16\s*\/\s*9/);
    const scene2 = appCss.slice(appCss.indexOf('.ww-scene2 {'));
    const scene2Block = scene2.slice(0, scene2.indexOf('}') + 1);
    expect(scene2Block).not.toMatch(/border-left:/);
  });

  it('uses layout-matching skeletons with reduced-motion static fallback', () => {
    expect(appCss).toMatch(/@keyframes ww-skel-shimmer/);
    expect(appCss).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.ww-skel::after\s*\{[^}]*animation:\s*none/,
    );
    expect(dashboard).toContain('ParentDashboardSkeleton');
    expect(dashboard).toContain('ReceiptSkeleton');
  });

  it('keeps exception-only home badges — no FREE / HERE / PLAY pills', () => {
    expect(tierMenu).toMatch(/it\.badge \? <span className="ww-tag">/);
    expect(tierMenu).not.toMatch(/FREE</);
    expect(tierMenu).not.toMatch(/ww-tag here/);
  });

  it('uses full-width paywall link rows with chevrons at 44px', () => {
    expect(paywall).toContain('LinkRow');
    expect(appCss).toMatch(/\.ww-link-row\s*\{[^}]*min-height:\s*44px/);
    expect(appCss).toMatch(/\.ww-link-row__chev/);
  });

  it('uses full-width parent-account rows and drops repeated helper copy', () => {
    const grownups = readFileSync(join(process.cwd(), 'src/ui/Grownups.tsx'), 'utf8');
    const redeem = readFileSync(join(process.cwd(), 'src/ui/Redeem.tsx'), 'utf8');
    expect(grownups).toContain('LinkRow');
    expect(grownups).toContain('ww-grownups-actions');
    expect(grownups).not.toContain('Plan is next');
    expect(grownups).not.toContain('Sign in or create account');
    expect(grownups).not.toContain('Learners and receipt live on the dashboard');
    expect(grownups).toContain('{TESTED_LEGEND}');
    expect(redeem).toContain('LinkRow');
    expect(redeem).toContain('redeem-exits');
    expect(appCss).toMatch(/\.ww-grownups-actions\s*\{[^}]*display:\s*grid/);
    expect(appCss).toMatch(/\.ww-link-row\s*\{[^}]*min-height:\s*44px/);
  });

  it('uses labeled parent sign-in fields and chevron exits', () => {
    const auth = readFileSync(join(process.cwd(), 'src/ui/AuthScreen.tsx'), 'utf8');
    expect(auth).toContain('ww-gate-label');
    expect(auth).toContain('LinkRow');
    expect(auth).toContain('Forgot password?');
    expect(auth).not.toContain('Sign in or create account');
    expect(appCss).toMatch(/\.ww-auth-exits\s*\{[^}]*display:\s*grid/);
  });
});