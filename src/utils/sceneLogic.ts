import type {
  MetaverseScene,
  SceneCategory,
  SceneDistinction,
  SceneStatus,
} from '../data/scenes';

export type SceneSortOption = 'rating-desc' | 'footfall-desc' | 'newest';

export interface SceneFilterState {
  category: 'All' | SceneCategory;
  status: 'All' | SceneStatus;
  distinction: 'All' | SceneDistinction;
  sortBy: SceneSortOption;
  search: string;
}

export interface IssueReportInput {
  sceneId: string;
  category: string;
  description: string;
  reporterHandle: string;
}

export interface JoinApplicationInput {
  name: string;
  email: string;
  roleId: 'architect' | 'tester' | 'creator';
  portfolioUrl: string;
  note: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

/**
 * Pure filter + sort function for the Explore Scenes directory.
 */
export function filterAndSortScenes(
  scenes: MetaverseScene[],
  filters: SceneFilterState,
): MetaverseScene[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = scenes.filter((scene) => {
    if (filters.category !== 'All' && scene.category !== filters.category) {
      return false;
    }
    if (filters.status !== 'All' && scene.status !== filters.status) {
      return false;
    }
    if (
      filters.distinction !== 'All' &&
      scene.distinction !== filters.distinction
    ) {
      return false;
    }
    if (query.length > 0) {
      const hay = `${scene.title} ${scene.shortDesc} ${scene.locationLabel} ${scene.keyMechanics.join(' ')}`.toLowerCase();
      if (!hay.includes(query)) {
        return false;
      }
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sortBy === 'footfall-desc') {
      return b.footfall24h - a.footfall24h;
    }
    if (filters.sortBy === 'newest') {
      return a.created === b.created ? b.rating - a.rating : b.created.localeCompare(a.created);
    }
    // default 'rating-desc'
    if (b.rating !== a.rating) return b.rating - a.rating;
    return b.footfall24h - a.footfall24h;
  });
}

/**
 * Selects a random scene from the pool, avoiding `excludeId` when multiple options exist.
 */
export function pickRandomScene(
  scenes: MetaverseScene[],
  excludeId?: string,
  rng: () => number = Math.random,
): MetaverseScene | null {
  if (scenes.length === 0) return null;
  const pool =
    excludeId && scenes.length > 1
      ? scenes.filter((s) => s.id !== excludeId)
      : scenes;
  const idx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
  return pool[idx];
}

/**
 * Toggles a scene ID inside a favorites array without duplicates.
 */
export function toggleFavoriteId(favorites: string[], sceneId: string): string[] {
  if (favorites.includes(sceneId)) {
    return favorites.filter((id) => id !== sceneId);
  }
  return [...favorites, sceneId];
}

/**
 * Formats Decentraland coordinates consistently as "x, y".
 */
export function formatCoords(coords: { x: number; y: number }): string {
  return `${coords.x}, ${coords.y}`;
}

/**
 * Computes Manhattan parcel distance from Genesis Plaza (0, 0).
 */
export function parcelDistanceFromPlaza(coords: { x: number; y: number }): number {
  return Math.abs(coords.x) + Math.abs(coords.y);
}

/**
 * Validates issue report submissions without silent fallback values.
 */
export function validateIssueReport(input: IssueReportInput): ValidationResult {
  const errors: Record<string, string> = {};
  if (!input.sceneId.trim()) {
    errors.sceneId = 'Select a valid scene.';
  }
  if (!input.category.trim()) {
    errors.category = 'Choose an issue type.';
  }
  if (input.description.trim().length < 10) {
    errors.description = 'Describe the issue in at least 10 characters.';
  }
  if (input.reporterHandle.trim().length < 2) {
    errors.reporterHandle = 'Enter your handle or contact email.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates Join R&D collective applications.
 */
export function validateJoinApplication(input: JoinApplicationInput): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.name.trim().length < 2) {
    errors.name = 'Enter your full name or alias (at least 2 characters).';
  }
  const emailTrimmed = input.email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!['architect', 'tester', 'creator'].includes(input.roleId)) {
    errors.roleId = 'Select a collective role.';
  }
  if (input.note.trim().length < 12) {
    errors.note = 'Share a short note on what you want to prototype (12+ chars).';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
