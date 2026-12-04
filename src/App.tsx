/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Component, ReactNode } from 'react';
import { ParticleHero } from './components/ParticleHero';
import { SocialFooter } from './components/SocialFooter';
import { WarpStarfield } from './components/WarpStarfield';
import { ZigzagContent } from './components/ZigzagContent';

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Isolates non-essential background canvas crashes so content never disappears.
 */
class CanvasErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <div className="min-h-dvh-safe relative bg-[#050507] text-zinc-100 font-sans touch-pan-y selection:bg-white/20 selection:text-white">
      {/* Full-screen background warp-speed starfield */}
      <CanvasErrorBoundary>
        <WarpStarfield />
      </CanvasErrorBoundary>

      {/* Main vertical page flow */}
      <main className="relative z-10">
        {/* 1. Centered Hero with scroll-scrubbed particle explosion */}
        <ParticleHero />

        {/* 2. Liquid Glass container with 2-row zigzag content */}
        <ZigzagContent />
      </main>

      {/* 3. Minimalist animated social links footer */}
      <SocialFooter />
    </div>
  );
}
