/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Component, ReactNode } from 'react';
import { ParticleHero } from './components/ParticleHero';
import { SocialFooter } from './components/SocialFooter';
import { WarpStarfield } from './components/WarpStarfield';
import { ZigzagContent } from './components/ZigzagContent';
import { HERO_CONTENT } from './config/siteContent';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Isolates canvas or component crashes so the rest of the page always renders cleanly.
 */
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}

function StaticHeroFallback() {
  return (
    <section aria-label="Hero" className="hero-stage-height relative z-10 flex w-full flex-col items-center justify-center px-6">
      <div className="flex max-w-full flex-col items-center text-center">
        <h1
          className="max-w-full text-balance font-bold tracking-[-0.03em] text-white"
          style={{ fontSize: 'clamp(2.5rem, 9.5vw, 7.25rem)', lineHeight: 1.05 }}
        >
          {HERO_CONTENT.title}
        </h1>
        <p className="mt-4 text-sm font-normal tracking-[0.12em] text-zinc-400 sm:text-lg sm:tracking-[0.18em]">
          {HERO_CONTENT.subtitle}
        </p>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <div className="min-h-dvh-safe relative bg-[#050507] text-zinc-100 font-sans touch-pan-y selection:bg-white/20 selection:text-white">
      {/* Full-screen background warp-speed starfield */}
      <ErrorBoundary fallback={null}>
        <WarpStarfield />
      </ErrorBoundary>

      {/* Main vertical page flow */}
      <main className="relative z-10">
        {/* 1. Centered Hero with scroll-scrubbed particle explosion */}
        <ErrorBoundary fallback={<StaticHeroFallback />}>
          <ParticleHero />
        </ErrorBoundary>

        {/* 2. Liquid Glass container with 2-row zigzag content */}
        <ZigzagContent />
      </main>

      {/* 3. Minimalist animated social links footer */}
      <SocialFooter />
    </div>
  );
}
