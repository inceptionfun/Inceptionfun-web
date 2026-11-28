import test from 'node:test';
import assert from 'node:assert/strict';
import { cardGlitchCssVars, computeCardGlitchVars } from './glitchStyle';

test('computeCardGlitchVars is deterministic for identical inputs', () => {
  const first = computeCardGlitchVars(2, 'neon-voxel-plaza');
  const second = computeCardGlitchVars(2, 'neon-voxel-plaza');
  assert.deepEqual(first, second);
});

test('computeCardGlitchVars keeps displacement subtle and slice bands ordered', () => {
  const ids = [
    'neo-arcade-revival',
    'cyber-botanica',
    'voxel-sound-stage',
    'skyline-parkour',
    'wearable-atelier',
  ];

  ids.forEach((id, idx) => {
    const v = computeCardGlitchVars(idx, id);
    assert.ok(Math.abs(v.offsetA) >= 2 && Math.abs(v.offsetA) <= 5);
    assert.ok(Math.abs(v.offsetB) >= 2 && Math.abs(v.offsetB) <= 5);
    assert.ok(Math.abs(v.skewDeg) > 0 && Math.abs(v.skewDeg) <= 1.1);
    assert.ok(v.sliceTopStart < v.sliceTopEnd);
    assert.ok(v.sliceMidStart < v.sliceMidEnd);
    assert.ok(v.sliceTopEnd < v.sliceMidStart);
    assert.ok(v.delayMs >= 0 && v.delayMs <= 60);
  });
});

test('cardGlitchCssVars emits valid CSS custom property strings', () => {
  const style = cardGlitchCssVars(0, 'neo-arcade-revival') as Record<string, string>;
  assert.match(style['--glitch-offset-a'], /^-?\d+(\.\d+)?px$/);
  assert.match(style['--glitch-offset-b'], /^-?\d+(\.\d+)?px$/);
  assert.match(style['--glitch-skew'], /^-?\d+(\.\d+)?deg$/);
  assert.match(style['--glitch-slice-top-start'], /^\d+%$/);
  assert.match(style['--glitch-slice-mid-end'], /^\d+%$/);
  assert.match(style['--glitch-delay'], /^\d+ms$/);
});
