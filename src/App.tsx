import { useEffect, useState } from 'react';
import {
  SCENES_DATA,
  type CollectiveRole,
  type DioramaThemeId,
  type SceneCategory,
} from './data/scenes';
import { renderAllDioramaThumbnails } from './three/thumbnailRenderer';
import { pickRandomScene, toggleFavoriteId } from './utils/sceneLogic';
import { Header, type AppRoute } from './components/Header';
import { HomeView } from './components/HomeView';
import { ExploreScenesView } from './components/ExploreScenesView';
import { SceneDetailView } from './components/SceneDetailView';
import { CreatorToolsView } from './components/CreatorToolsView';
import { Footer } from './components/Footer';
import { JoinRnDModal, ReportIssueModal, TeleportModal } from './components/Modals';

const FAVORITES_STORAGE_KEY = 'inceptionfun_favorites_v1';

function loadInitialFavorites(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return ['neo-arcade-revival'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return ['neo-arcade-revival'];
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' || params.get('view') === 'scene') {
      return 'scene-detail';
    }
    if (params.get('view') === 'explore') {
      return 'explore';
    }
    return 'home';
  });

  const [activeSceneId, setActiveSceneId] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('scene');
    if (requested && SCENES_DATA.some((s) => s.id === requested)) {
      return requested;
    }
    return SCENES_DATA[0].id;
  });

  const [exploreCategory, setExploreCategory] = useState<'All' | SceneCategory>('All');
  const [favorites, setFavorites] = useState<string[]>(loadInitialFavorites);
  const [thumbnails, setThumbnails] = useState<Partial<Record<DioramaThemeId, string>>>({});

  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [joinInitialRole, setJoinInitialRole] = useState<CollectiveRole['id']>('architect');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [teleportModalOpen, setTeleportModalOpen] = useState(false);

  // Render crisp Three.js thumbnails once on mount using a single shared offscreen renderer
  useEffect(() => {
    let active = true;
    renderAllDioramaThumbnails().then((map) => {
      if (active) setThumbnails(map);
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist favorites
  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites]);

  const activeScene =
    SCENES_DATA.find((s) => s.id === activeSceneId) ?? SCENES_DATA[0];

  const handleNavigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreScenes = (initialCategory?: string) => {
    if (
      initialCategory === 'Games' ||
      initialCategory === 'Events' ||
      initialCategory === 'Art' ||
      initialCategory === 'Wearables' ||
      initialCategory === 'All'
    ) {
      setExploreCategory(initialCategory);
    } else {
      setExploreCategory('All');
    }
    handleNavigate('explore');
  };

  const handleSelectScene = (sceneId: string) => {
    setActiveSceneId(sceneId);
    handleNavigate('scene-detail');
  };

  const handleRandomTeleport = () => {
    const next = pickRandomScene(SCENES_DATA, activeSceneId);
    if (next) {
      setActiveSceneId(next.id);
      handleNavigate('scene-detail');
    }
  };

  const handleToggleFavorite = (sceneId: string) => {
    setFavorites((prev) => toggleFavoriteId(prev, sceneId));
  };

  const handleOpenJoinModal = (roleId: CollectiveRole['id'] = 'architect') => {
    setJoinInitialRole(roleId);
    setJoinModalOpen(true);
  };

  return (
    <div
      className="synthwave-bg relative flex min-h-screen flex-col overflow-x-hidden text-slate-100"
      data-route={route}
    >
      <Header
        currentRoute={route}
        onNavigate={handleNavigate}
        onOpenJoinModal={() => handleOpenJoinModal('architect')}
        activeSceneTitle={route === 'scene-detail' ? activeScene.title : undefined}
        favoritesCount={favorites.length}
      />

      <div className="relative flex-1">
        {(route === 'home' || route === 'rd') && (
          <HomeView
            onExploreScenes={handleExploreScenes}
            onSelectScene={handleSelectScene}
            onOpenJoinModal={handleOpenJoinModal}
            focusMode={route === 'rd'}
          />
        )}

        {route === 'explore' && (
          <ExploreScenesView
            scenes={SCENES_DATA}
            thumbnails={thumbnails}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectScene={handleSelectScene}
            onRandomTeleport={handleRandomTeleport}
            initialCategory={exploreCategory}
          />
        )}

        {route === 'scene-detail' && (
          <SceneDetailView
            scene={activeScene}
            allScenes={SCENES_DATA}
            thumbnails={thumbnails}
            isFavorite={favorites.includes(activeScene.id)}
            onToggleFavorite={handleToggleFavorite}
            onBackToExplore={() => handleNavigate('explore')}
            onSelectScene={handleSelectScene}
            onOpenReportModal={() => setReportModalOpen(true)}
            onOpenTeleportModal={() => setTeleportModalOpen(true)}
          />
        )}

        {route === 'creator-tools' && (
          <CreatorToolsView onOpenSceneDetail={handleSelectScene} />
        )}
      </div>

      {/* Perspective Synthwave Horizon Floor Grid behind footer */}
      <div
        aria-hidden="true"
        className="synthwave-floor pointer-events-none fixed inset-x-0 bottom-0 z-0 h-44 opacity-80"
      />

      <Footer onNavigate={handleNavigate} />

      <JoinRnDModal
        open={joinModalOpen}
        initialRoleId={joinInitialRole}
        onClose={() => setJoinModalOpen(false)}
      />

      <ReportIssueModal
        open={reportModalOpen}
        scene={activeScene}
        onClose={() => setReportModalOpen(false)}
      />

      <TeleportModal
        open={teleportModalOpen}
        scene={activeScene}
        onClose={() => setTeleportModalOpen(false)}
      />
    </div>
  );
}
