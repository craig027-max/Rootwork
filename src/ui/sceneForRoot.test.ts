import { describe, expect, it } from 'vitest';
import { ROOTS } from '../data/roots.data';
import { SCENES, SCENE_EMOJI } from './scenes';
import { SCENE_OVERRIDE, sceneForRoot } from './sceneForRoot';

describe('sceneForRoot', () => {
  it('gives Port and Trans their own meaning-true scenes', () => {
    expect(sceneForRoot({ root: 'Port', scene: 'motion' })).toBe('carry');
    expect(sceneForRoot({ root: 'Trans', scene: 'motion' })).toBe('across');
    expect(SCENES.carry).toBeTypeOf('function');
    expect(SCENES.across).toBeTypeOf('function');
  });

  it('splits free-set Anim off Bio’s dna scene', () => {
    expect(sceneForRoot({ root: 'Anim', scene: 'dna' })).toBe('alive');
    expect(sceneForRoot({ root: 'Bio', scene: 'dna' })).toBe('bio');
  });

  it('splits Phobia, Mania, and Soph off the shared mind scene', () => {
    expect(sceneForRoot({ root: 'Phobia', scene: 'mind' })).toBe('fear');
    expect(sceneForRoot({ root: 'Mania', scene: 'mind' })).toBe('craze');
    expect(sceneForRoot({ root: 'Soph', scene: 'mind' })).toBe('wisdom');
  });

  it('splits Not & Toward affixes that share catalog scenes', () => {
    expect(sceneForRoot({ root: 'An-', scene: 'not' })).toBe('not');
    expect(sceneForRoot({ root: 'In-', scene: 'not' })).toBe('negate');
    expect(sceneForRoot({ root: 'Un', scene: 'not' })).toBe('undo');
    expect(sceneForRoot({ root: 'Non', scene: 'not' })).toBe('deny');
    expect(sceneForRoot({ root: 'Ante', scene: 'before' })).toBe('prior');
    expect(sceneForRoot({ root: 'Fore', scene: 'before' })).toBe('ahead');
    expect(sceneForRoot({ root: 'Over', scene: 'lift' })).toBe('excess');
    expect(sceneForRoot({ root: 'Under', scene: 'under' })).toBe('beneath');
    expect(sceneForRoot({ root: 'Mid', scene: 'middle' })).toBe('halfway');
    expect(sceneForRoot({ root: 'Ous', scene: 'full' })).toBe('laden');
  });

  it('resolves every override to a registered scene with an emoji', () => {
    for (const [root, key] of Object.entries(SCENE_OVERRIDE)) {
      expect(typeof SCENES[key], `${root} → ${key}`).toBe('function');
      expect(SCENE_EMOJI[key], `${key} emoji`).toBeTruthy();
    }
  });

  it('leaves catalog scene keys intact when no override applies', () => {
    const geo = ROOTS.find((r) => r.root === 'Astro');
    expect(geo).toBeTruthy();
    expect(sceneForRoot(geo!)).toBe(geo!.scene);
  });
});
