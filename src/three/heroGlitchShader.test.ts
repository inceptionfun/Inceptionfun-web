import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HERO_GLITCH_FRAGMENT_SHADER,
  HERO_GLITCH_VERTEX_SHADER,
  stepGlitchEnergy,
} from './heroGlitchShader';

test('stepGlitchEnergy boosts quickly on impulse and decays smoothly to baseline', () => {
  const spike = stepGlitchEnergy({
    current: 0.08,
    impulse: 0.9,
    dt: 0.05,
    scrollProgress: 0,
  });
  assert.ok(spike.energy > 0.4, `expected elevated glitch energy, got ${spike.energy}`);
  assert.ok(spike.nextImpulse < 0.9);

  let energy = spike.energy;
  let impulse = spike.nextImpulse;
  for (let i = 0; i < 60; i++) {
    const res = stepGlitchEnergy({ current: energy, impulse, dt: 0.05, scrollProgress: 0 });
    energy = res.energy;
    impulse = res.nextImpulse;
  }
  assert.ok(energy >= 0.07 && energy <= 0.11, `expected decay near baseline 0.08, got ${energy}`);
  assert.equal(impulse, 0);
});

test('stepGlitchEnergy elevates baseline when scrolled down', () => {
  const scrolled = stepGlitchEnergy({
    current: 0.44,
    impulse: 0,
    dt: 0.05,
    scrollProgress: 1,
  });
  assert.ok(scrolled.energy >= 0.42 && scrolled.energy <= 0.46);
});

test('custom GLSL shader strings define required uniforms and varyings', () => {
  assert.ok(HERO_GLITCH_VERTEX_SHADER.includes('varying vec2 vUv;'));
  assert.ok(HERO_GLITCH_FRAGMENT_SHADER.includes('uniform float uTime;'));
  assert.ok(HERO_GLITCH_FRAGMENT_SHADER.includes('uniform float uGlitch;'));
  assert.ok(HERO_GLITCH_FRAGMENT_SHADER.includes('uniform vec2 uMouse;'));
});
