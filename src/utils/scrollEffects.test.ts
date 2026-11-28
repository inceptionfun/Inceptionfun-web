import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeHeroMorphState,
  getHeroParcelParticles,
  getPixelMatrixWordmarkCells,
} from './scrollEffects';

test('computeHeroMorphState preserves crisp logo at top and morphs on scroll', () => {
  const atTop = computeHeroMorphState(0);
  assert.equal(atTop.progress, 0);
  assert.equal(atTop.logoOpacity, 1);
  assert.equal(atTop.parcelOpacity, 0);
  assert.equal(atTop.showTicker, false);
  assert.equal(atTop.assembledLettersCount, 0);

  const mid = computeHeroMorphState(174);
  assert.ok(mid.progress > 0.4 && mid.progress < 0.6);
  assert.ok(mid.parcelOpacity > 0.5);
  assert.equal(mid.showTicker, true);
  assert.ok(mid.assembledLettersCount >= 4 && mid.assembledLettersCount <= 5);

  const bottom = computeHeroMorphState(500);
  assert.equal(bottom.progress, 1);
  assert.equal(bottom.logoOpacity, 0);
  assert.equal(bottom.assembledLettersCount, 9);
  assert.equal(bottom.showTicker, true);
});

test('getHeroParcelParticles generates deterministic particles covering all 9 letters', () => {
  const particles = getHeroParcelParticles();
  assert.equal(particles.length, 54);
  const lettersCovered = new Set(particles.map((p) => p.letterIndex));
  assert.equal(lettersCovered.size, 9);
});

test('getPixelMatrixWordmarkCells builds 5x7 parcel cells for all 9 INCEPTION letters', () => {
  const cells = getPixelMatrixWordmarkCells();
  assert.ok(cells.length > 100);
  const lettersCovered = new Set(cells.map((c) => c.letterIndex));
  assert.equal(lettersCovered.size, 9);
});
