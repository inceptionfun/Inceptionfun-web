import React from 'react';
import { Heart } from 'lucide-react';

export type AppRoute = 'home' | 'rd' | 'explore' | 'creator-tools' | 'scene-detail';

interface HeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onOpenJoinModal: () => void;
  activeSceneTitle?: string;
  favoritesCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentRoute,
  onNavigate,
  onOpenJoinModal,
  activeSceneTitle,
  favoritesCount,
}) => {
  const navItems: Array<{ id: AppRoute; label: string }> = [
    { id: 'home', label: 'Home' },
    { id: 'rd', label: 'R&D' },
    { id: 'explore', label: 'Explore Scenes' },
    { id: 'creator-tools', label: 'Creator Tools' },
  ];

  return (
    <header className="relative z-20 border-b border-cyan-400/20 bg-[#060918]/92">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:gap-8 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="group flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
          aria-label="INCEPTION Home"
        >
          {/* Spinning top emblem matching screenshot logo */}
          <svg
            viewBox="0 0 32 32"
            className="h-7 w-7 shrink-0 text-cyan-300 transition-transform duration-300 group-hover:rotate-12"
            aria-hidden="true"
          >
            <ellipse
              cx="16"
              cy="14"
              rx="11"
              ry="4.5"
              fill="none"
              stroke="url(#topGrad)"
              strokeWidth="2.2"
            />
            <path
              d="M16 4 L16 26 M8 14 L16 25 L24 14"
              fill="none"
              stroke="url(#topGrad)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <defs>
              <linearGradient id="topGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
            </defs>
          </svg>
          <span className="font-display inception-wordmark text-xl font-extrabold tracking-[0.14em] sm:text-2xl">
            INCEPTION
          </span>
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 md:flex"
        >
          {navItems.map((item) => {
            const isActive =
              currentRoute === item.id ||
              (item.id === 'explore' && currentRoute === 'scene-detail');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`whitespace-nowrap shrink-0 border-b-2 pb-0.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-cyan-400 text-cyan-200'
                    : 'border-transparent text-slate-300 hover:border-pink-400/50 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {favoritesCount > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              aria-label={`View ${favoritesCount} saved favorite scenes`}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2 text-xs font-medium text-pink-300 transition-colors hover:text-pink-200 whitespace-nowrap shrink-0"
            >
              <Heart className="h-3.5 w-3.5 fill-pink-400 text-pink-400" />
              <span className="font-mono-tabular">{favoritesCount}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenJoinModal}
            className="cyber-cta min-h-[38px] whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-xs font-semibold tracking-wider text-white uppercase transition-all sm:px-4"
          >
            Join R&amp;D
          </button>
        </div>
      </div>

      {/* Mobile Nav Row */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-between gap-2 overflow-x-auto border-t border-cyan-400/15 px-4 py-1.5 md:hidden"
      >
        {navItems.map((item) => {
          const isActive =
            currentRoute === item.id ||
            (item.id === 'explore' && currentRoute === 'scene-detail');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`min-h-[36px] whitespace-nowrap shrink-0 px-1.5 text-xs font-medium ${
                isActive ? 'text-cyan-300 underline underline-offset-4' : 'text-slate-300'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Brand Subheader & Breadcrumb (hidden duplicate tagline on Home/R&D where hero shows it) */}
      {currentRoute !== 'home' && currentRoute !== 'rd' && (
        <div className="border-t border-white/5 bg-[#050816]/85 px-4 py-1.5 sm:px-6 sm:py-2">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
            <p className="hidden italic text-slate-300 sm:block">Fun birth of creative products</p>
          <div className="flex items-center gap-1.5 text-slate-400">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-cyan-300"
            >
              Home
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => onNavigate('rd')}
              className="hover:text-cyan-300"
            >
              R&amp;D
            </button>
            {(currentRoute === 'explore' || currentRoute === 'scene-detail') && (
              <>
                <span aria-hidden="true">/</span>
                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className={
                    currentRoute === 'explore' ? 'font-medium text-cyan-300' : 'hover:text-cyan-300'
                  }
                >
                  Explore Scenes
                </button>
              </>
            )}
            {currentRoute === 'creator-tools' && (
              <>
                <span aria-hidden="true">/</span>
                <span className="font-medium text-cyan-300">Creator Tools</span>
              </>
            )}
            {currentRoute === 'scene-detail' && activeSceneTitle && (
              <>
                <span aria-hidden="true">/</span>
                <span className="truncate max-w-[140px] sm:max-w-none font-medium text-pink-300">
                  {activeSceneTitle}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
      )}
    </header>
  );
};
