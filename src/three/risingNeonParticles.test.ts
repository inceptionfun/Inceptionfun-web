import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateRisingParticleState,
  generateRisingParticleSeeds,
} from './risingNeonParticles.ts';

test('generateRisingParticleSeeds distributes deterministic specks around the ground perimeter', () => {
  const seedsA = generateRisingParticleSeeds(120, 1.4, 7.4, 5.6);
  const seedsB = generateRisingParticleSeeds(120, 1.4, 7.4, 5.6);

  assert.equal(seedsA.length, 120);
  assert.deepEqual(seedsA, seedsB);

  for (const s of seedsA) {
    const r = Math.hypot(s.x, s.z);
    assert.ok(r >= 1.39 && r <= 7.41, `radius ${r} out of expected ground ring`);
    assert.ok(s.speed > 0.1 && s.speed < 1.0);
    assert.ok(s.initialY >= 0 && s.initialY <= 5.6);
  }
});

test('evaluateRisingParticleState rises smoothly from ground, fades in/out, and wraps cleanly', () => {
  const groundY = -0.35;
  const maxHeight = 5.6;
  const seed = { initialY: 0, speed: 0.5 };

  // At ground emergence (life = 0) alpha is 0
  const atSpawn = evaluateRisingParticleState(seed, 0, groundY, maxHeight);
  assert.equal(atSpawn.y, groundY);
  assert.equal(atSpawn.alpha, 0);

  // Mid-ascent (t = 5 -> offset 2.5 -> life ~0.446) alpha reaches full brightness (1.0)
  const midFlight = evaluateRisingParticleState(seed, 5, groundY, maxHeight);
  assert.ok(midFlight.y > 2.0 && midFlight.y < 2.3);
  assert.ok(midFlight.alpha > 0.99);

  // After wrapping past maxHeight (t = 11.2 -> offset = 0), wraps back to groundY cleanly
  const wrapped = evaluateRisingParticleState(seed, 11.2, groundY, maxHeight);
  assert.ok(Math.abs(wrapped.y - groundY) < 1e-6);
});
