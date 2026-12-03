/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ParticleHero } from './components/ParticleHero';
import { SocialFooter } from './components/SocialFooter';
import { WarpStarfield } from './components/WarpStarfield';
import { ZigzagContent } from './components/ZigzagContent';

export default function App() {
  return (
    <div className="relative min-h-screen bg-[#050507] text-zinc-100 font-sans selection:bg-white/20 selection:text-white">
      {/* Full-screen background warp-speed starfield */}
      <WarpStarfield />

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
