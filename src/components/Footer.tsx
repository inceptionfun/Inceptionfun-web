import React from 'react';
import { AppRoute } from './Header';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

interface SocialItem {
  label: string;
  href?: string;
  icon?: string;
  kind: 'img' | 'youtube';
}

const SOCIAL_LINKS: SocialItem[] = [
  {
    label: 'InceptionFun on X',
    href: 'https://x.com/inceptionfun',
    icon: '/assets/sliced/social-x.png',
    kind: 'img',
  },
  {
    label: 'InceptionFun on YouTube',
    href: 'https://www.youtube.com/@inceptionfun',
    kind: 'youtube',
  },
  {
    label: 'InceptionFun on Instagram',
    icon: '/assets/sliced/social-instagram.png',
    kind: 'img',
  },
  {
    label: 'InceptionFun on Facebook',
    icon: '/assets/sliced/social-facebook.png',
    kind: 'img',
  },
  {
    label: 'InceptionFun on Medium',
    href: 'https://inceptionfun.medium.com/',
    icon: '/assets/sliced/social-medium.png',
    kind: 'img',
  },
  {
    label: 'InceptionFun on GitHub',
    href: 'https://inceptionfun.github.io/',
    icon: '/assets/sliced/social-github.png',
    kind: 'img',
  },
];

const YouTubeNeonIcon: React.FC = () => (
  <svg
    viewBox="0 0 44 44"
    className="h-11 w-11 drop-shadow-[0_0_8px_rgba(236,72,153,0.42)]"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="yt-neon-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="55%" stopColor="#a855f7" />
        <stop offset="100%" stopColor="#ec4899" />
      </linearGradient>
    </defs>
    <rect
      x="5"
      y="9.5"
      width="34"
      height="25"
      rx="7.5"
      fill="rgba(12, 18, 46, 0.72)"
      stroke="url(#yt-neon-grad)"
      strokeWidth="2.4"
    />
    <path
      d="M18.5 16.5 L29 22 L18.5 27.5 Z"
      fill="none"
      stroke="url(#yt-neon-grad)"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
  </svg>
);

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="relative z-10 mt-6 bg-transparent">
      <div className="mx-auto flex max-w-[960px] flex-col items-center justify-between gap-4 px-4 py-5 sm:flex-row sm:px-6">
        <div className="flex flex-col items-center gap-2.5 sm:items-start">
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="rounded-xl border border-cyan-300/50 bg-[#0c1433]/85 px-4 py-1.5 font-display text-xs font-semibold tracking-wider text-cyan-100 uppercase shadow-[0_0_16px_rgba(56,189,248,0.22)] transition-colors hover:border-pink-400/60 hover:text-white"
          >
            Explore Scenes
          </button>
          <p className="text-[11px] tracking-wide text-slate-200 uppercase">
            © 2026 INCEPTIONFUN. ALL RIGHTS RESERVED.
          </p>
        </div>

        {/* Neon Social Icons matching the reference artwork */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          {SOCIAL_LINKS.map((item) => {
            const content =
              item.kind === 'youtube' ? (
                <YouTubeNeonIcon />
              ) : (
                <img
                  src={item.icon}
                  alt=""
                  aria-hidden="true"
                  className="h-11 w-11 object-contain drop-shadow-[0_0_8px_rgba(56,189,248,0.28)]"
                />
              );

            if (item.href) {
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  title={item.label}
                  className="group flex h-12 w-12 items-center justify-center rounded-lg transition-transform duration-200 hover:scale-110"
                >
                  {content}
                </a>
              );
            }

            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate('rd')}
                aria-label={item.label}
                title={item.label}
                className="group flex h-12 w-12 items-center justify-center rounded-lg transition-transform duration-200 hover:scale-110"
              >
                {content}
              </button>
            );
          })}
        </div>
      </div>
    </footer>
  );
};
