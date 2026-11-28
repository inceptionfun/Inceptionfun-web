import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENES_DATA } from '../data/scenes';
import {
  filterAndSortScenes,
  pickRandomScene,
  toggleFavoriteId,
  formatCoords,
  parcelDistanceFromPlaza,
  validateIssueReport,
  validateJoinApplication,
} from './sceneLogic';

test('filterAndSortScenes filters by category, status, distinction, and search', () => {
  const games = filterAndSortScenes(SCENES_DATA, {
    category: 'Games',
    status: 'All',
    distinction: 'All',
    sortBy: 'rating-desc',
    search: '',
  });
  assert.equal(games.length, 2);
  assert.ok(games.every((s) => s.category === 'Games'));

  const underDev = filterAndSortScenes(SCENES_DATA, {
    category: 'All',
    status: 'Under Dev',
    distinction: 'R&D Prototype',
    sortBy: 'footfall-desc',
    search: '',
  });
  assert.equal(underDev.length, 2);
  assert.equal(underDev[0].id, 'quantum-maze-run');

  const searchHit = filterAndSortScenes(SCENES_DATA, {
    category: 'All',
    status: 'All',
    distinction: 'All',
    sortBy: 'rating-desc',
    search: 'saxophone',
  });
  assert.equal(searchHit.length, 0);

  const mechSearch = filterAndSortScenes(SCENES_DATA, {
    category: 'All',
    status: 'All',
    distinction: 'All',
    sortBy: 'rating-desc',
    search: 'DJ Booth',
  });
  assert.equal(mechSearch.length, 1);
  assert.equal(mechSearch[0].id, 'neo-arcade-revival');
});

test('pickRandomScene avoids current scene when alternatives exist', () => {
  const picked = pickRandomScene(SCENES_DATA, 'neo-arcade-revival', () => 0);
  assert.ok(picked !== null);
  assert.notEqual(picked?.id, 'neo-arcade-revival');
});

test('toggleFavoriteId adds and removes cleanly without duplicates', () => {
  const added = toggleFavoriteId([], 'neo-arcade-revival');
  assert.deepEqual(added, ['neo-arcade-revival']);
  const removed = toggleFavoriteId(added, 'neo-arcade-revival');
  assert.deepEqual(removed, []);
});

test('coordinate helpers format and compute Manhattan distance', () => {
  assert.equal(formatCoords({ x: -72, y: 14 }), '-72, 14');
  assert.equal(parcelDistanceFromPlaza({ x: -72, y: 14 }), 86);
});

test('validateIssueReport rejects empty fields and accepts valid input', () => {
  const bad = validateIssueReport({
    sceneId: 'neo-arcade-revival',
    category: '',
    description: 'short',
    reporterHandle: '',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.category);
  assert.ok(bad.errors.description);
  assert.ok(bad.errors.reporterHandle);

  const ok = validateIssueReport({
    sceneId: 'neo-arcade-revival',
    category: 'Audio Sync',
    description: 'Spatial DJ booth volume drops when stepping onto the east tile.',
    reporterHandle: '@neoplayer',
  });
  assert.equal(ok.valid, true);
});

test('validateJoinApplication validates name, email, role, and note', () => {
  const bad = validateJoinApplication({
    name: 'A',
    email: 'invalid-email',
    roleId: 'architect',
    portfolioUrl: '',
    note: 'too short',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.note);

  const ok = validateJoinApplication({
    name: 'Elena Vance',
    email: 'elena@inceptionfun.io',
    roleId: 'architect',
    portfolioUrl: 'https://inceptionfun.io/elena',
    note: 'Building procedural Three.js spatial puzzles in Decentraland.',
  });
  assert.equal(ok.valid, true);
});
