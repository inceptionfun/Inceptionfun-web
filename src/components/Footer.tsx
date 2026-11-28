import React from 'react';
import { AppRoute } from './Header';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="relative z-10 mt-10 border-t border-cyan-400/20 bg-[#050816]/88">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 py-5 sm:flex-row sm:px-6">
        <div className="flex flex-col items-center gap-2.5 sm:items-start">
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="rounded-md border border-cyan-400/45 bg-cyan-500/10 px-4 py-1.5 font-display text-xs font-semibold tracking-wider text-cyan-200 uppercase transition-colors hover:bg-cyan-500/25 hover:text-white"
          >
            Explore Scenes
          </button>
          <p className="text-[11px] tracking-wide text-slate-300 uppercase">
            © 2026 INCEPTIONFUN. ALL RIGHTS RESERVED.
          </p>
        </div>

        {/* Neon outline Social Icons matching reference screenshot */}
        <div className="flex items-center gap-3">
          {/* X */}
          <button
            type="button"
            onClick={() => onNavigate('rd')}
            aria-label="InceptionFun on X"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-400/35 bg-[#080d22] text-cyan-300 transition-colors hover:border-pink-400/60 hover:text-pink-300"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M4 4l16 16M20 4L4 20" strokeLinecap="round" />
            </svg>
          </button>

          {/* Instagram */}
          <button
            type="button"
            onClick={() => onNavigate('rd')}
            aria-label="InceptionFun on Instagram"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-pink-400/35 bg-[#080d22] text-pink-300 transition-colors hover:border-cyan-400/60 hover:text-cyan-300"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
          </button>

          {/* Facebook */}
          <button
            type="button"
            onClick={() => onNavigate('rd')}
            aria-label="InceptionFun on Facebook"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-400/35 bg-[#080d22] text-cyan-300 transition-colors hover:border-pink-400/60 hover:text-pink-300"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="4" />
              <path d="M14 21v-7h2.5l.5-3H14V9.5c0-.9.3-1.5 1.5-1.5H17V5.2C16.6 5.1 15.6 5 14.5 5 12 5 10.5 6.5 10.5 9v2H8v3h2.5v7" />
            </svg>
          </button>

          {/* Medium */}
          <button
            type="button"
            onClick={() => onNavigate('rd')}
            aria-label="InceptionFun on Medium"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-400/35 bg-[#080d22] text-cyan-300 transition-colors hover:border-pink-400/60 hover:text-pink-300"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M4 17V7l4.5 6L13 7v10M17 7l3 10" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {/* GitHub */}
          <button
            type="button"
            onClick={() => onNavigate('rd')}
            aria-label="InceptionFun on GitHub"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-pink-400/35 bg-[#080d22] text-pink-300 transition-colors hover:border-cyan-400/60 hover:text-cyan-300"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M9 19c-3 1-3-1.5-4-2m8 4v-3.2c0-.9.3-1.6.9-2-2.8-.3-5.4-1.4-5.4-5.8 0-1.2.4-2.2 1.2-3-.1-.3-.5-1.5.1-3 0 0 1-.3 3.2 1.2a11 11 0 0 1 6 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.5.2 2.7.1 3 .8.8 1.2 1.8 1.2 3 0 4.4-2.6 5.5-5.4 5.8.6.5.9 1.3.9 2.3V21" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </footer>
  );
};
