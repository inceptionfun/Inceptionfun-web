import test from 'node:test';
import assert from 'node:assert/strict';
import { computeFilmGrainUniforms, FilmGrainShader } from './filmGrainShader.ts';

test('computeFilmGrainUniforms returns zero intensity when disabled', () => {
  assert.deepEqual(
    computeFilmGrainUniforms({ enabled: false, mood: 'synthwave' }),
    { intensity: 0, scanlineIntensity: 0 },
  );
  assert.deepEqual(
    computeFilmGrainUniforms({ enabled: false, mood: 'cyberpunk' }),
    { intensity: 0, scanlineIntensity: 0 },
  );
});

test('computeFilmGrainUniforms scales subtlety per lighting mood', () => {
  const synth = computeFilmGrainUniforms({ enabled: true, mood: 'synthwave' });
  const cyber = computeFilmGrainUniforms({ enabled: true, mood: 'cyberpunk' });
  const studio = computeFilmGrainUniforms({ enabled: true, mood: 'studio' });

  assert.ok(synth.intensity > studio.intensity, 'synthwave grain should exceed clean studio grain');
  assert.ok(cyber.intensity > synth.intensity, 'cyberpunk grain should be slightly stronger');
  assert.ok(cyber.intensity <= 0.05, 'grain intensity must stay subtle');
  assert.ok(synth.scanlineIntensity > 0 && synth.scanlineIntensity < 0.04);
});

test('computeFilmGrainUniforms clamps invalid subtleScale safely', () => {
  const clampedHigh = computeFilmGrainUniforms({
    enabled: true,
    mood: 'synthwave',
    subtleScale: 99,
  });
  const clampedLow = computeFilmGrainUniforms({
    enabled: true,
    mood: 'synthwave',
    subtleScale: -5,
  });
  const nanHandled = computeFilmGrainUniforms({
    enabled: true,
    mood: 'synthwave',
    subtleScale: Number.NaN,
  });

  assert.equal(clampedHigh.intensity, 0.06);
  assert.equal(clampedLow.intensity, 0);
  assert.equal(nanHandled.intensity, 0.03);
});

test('FilmGrainShader exposes EffectComposer-compatible uniforms and GLSL sources', () => {
  assert.equal(FilmGrainShader.name, 'FilmGrainShader');
  assert.ok('tDiffuse' in FilmGrainShader.uniforms);
  assert.ok('uTime' in FilmGrainShader.uniforms);
  assert.ok('uIntensity' in FilmGrainShader.uniforms);
  assert.ok('uScanlineIntensity' in FilmGrainShader.uniforms);
  assert.match(FilmGrainShader.fragmentShader, /texture2D\(tDiffuse,\s*vUv\)/);
});
