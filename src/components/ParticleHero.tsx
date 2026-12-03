import { useEffect, useRef, useState } from 'react';
import { HERO_CONTENT } from '../config/siteContent';
import {
  HERO_SCROLL_END_PX,
  HERO_SCROLL_START_PX,
  TextParticle,
  clamp,
  computeHeroTextOpacity,
  computeParticleFrame,
  computeScrollProgress,
  createParticle,
} from '../utils/particlePhysics';
import { dampVelocityImpulse } from '../utils/starfieldPhysics';

/**
 * Hero Section with scroll-scrubbed particle explosion.
 * - Dispersion progress is strictly tied to absolute window.scrollY (starting past 50px)
 *   so the text reliably reassembles when scrolling back up.
 * - Wheel / touchmove deltas supply a secondary velocity impulse (micro-shake,
 *   subtle radial speed boost, and motion streak) while actively scrolling.
 */
export function ParticleHero() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const subtitleRef = useRef<HTMLParagraphElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [heroState, setHeroState] = useState<'idle' | 'dispersing' | 'dispersed'>('idle');

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const titleEl = titleRef.current;
    const subtitleEl = subtitleRef.current;

    if (!canvas || !stage || !titleEl || !subtitleEl) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = reducedMotionQuery.matches;

    let width = stage.clientWidth;
    let height = stage.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let particles: TextParticle[] = [];
    let velocityImpulse = 0;
    let lastTouchY: number | null = null;
    let rafId = 0;
    let lastTime = performance.now();
    let currentState: 'idle' | 'dispersing' | 'dispersed' = 'idle';

    const syncStageSize = () => {
      width = stage.clientWidth;
      height = stage.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const sampleTextParticles = () => {
      if (width === 0 || height === 0) return;

      const offscreen = document.createElement('canvas');
      offscreen.width = width;
      offscreen.height = height;
      const offCtx = offscreen.getContext('2d');
      if (!offCtx) return;

      const stageRect = stage.getBoundingClientRect();
      const titleRect = titleEl.getBoundingClientRect();
      const subtitleRect = subtitleEl.getBoundingClientRect();

      const titleStyle = window.getComputedStyle(titleEl);
      const subtitleStyle = window.getComputedStyle(subtitleEl);

      offCtx.clearRect(0, 0, width, height);
      offCtx.fillStyle = '#ffffff';
      offCtx.textAlign = 'center';
      offCtx.textBaseline = 'middle';

      const titleCenterX = titleRect.left - stageRect.left + titleRect.width / 2;
      const titleCenterY = titleRect.top - stageRect.top + titleRect.height / 2;

      const subtitleCenterX = subtitleRect.left - stageRect.left + subtitleRect.width / 2;
      const subtitleCenterY = subtitleRect.top - stageRect.top + subtitleRect.height / 2;

      offCtx.font = `${titleStyle.fontWeight} ${titleStyle.fontSize} ${titleStyle.fontFamily}`;
      offCtx.fillText(HERO_CONTENT.title, titleCenterX, titleCenterY);

      offCtx.font = `${subtitleStyle.fontWeight} ${subtitleStyle.fontSize} ${subtitleStyle.fontFamily}`;
      offCtx.fillText(HERO_CONTENT.subtitle, subtitleCenterX, subtitleCenterY);

      const imageData = offCtx.getImageData(0, 0, width, height).data;
      const step = width < 640 ? 3 : 4;
      const nextParticles: TextParticle[] = [];

      const centerX = width / 2;
      const centerY = (titleCenterY + subtitleCenterY) / 2;

      let seed = 1;
      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const alpha = imageData[(y * width + x) * 4 + 3];
          if (alpha > 90) {
            nextParticles.push(createParticle(x, y, centerX, centerY, seed++));
          }
        }
      }

      particles = nextParticles;
    };

    const handleResize = () => {
      syncStageSize();
      sampleTextParticles();
    };

    const handleWheel = (event: WheelEvent) => {
      if (prefersReducedMotion) return;
      velocityImpulse = clamp(velocityImpulse + event.deltaY * 0.0045, -1.4, 1.4);
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length > 0) {
        lastTouchY = event.touches[0].clientY;
      }
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (prefersReducedMotion || event.touches.length === 0) return;
      const currentY = event.touches[0].clientY;
      if (lastTouchY !== null) {
        const deltaY = (lastTouchY - currentY) * 2.0;
        velocityImpulse = clamp(velocityImpulse + deltaY * 0.0045, -1.4, 1.4);
      }
      lastTouchY = currentY;
    };

    const handleTouchEnd = () => {
      lastTouchY = null;
    };

    const handleReducedMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      if (prefersReducedMotion) {
        velocityImpulse = 0;
      }
    };

    const renderFrame = (now: number) => {
      const dtSec = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const scrollY = window.scrollY;
      const progress = computeScrollProgress(scrollY, HERO_SCROLL_START_PX, HERO_SCROLL_END_PX);
      const nextState: 'idle' | 'dispersing' | 'dispersed' =
        progress <= 0 ? 'idle' : progress >= 0.98 ? 'dispersed' : 'dispersing';

      if (nextState !== currentState) {
        currentState = nextState;
        setHeroState(nextState);
      }

      if (!prefersReducedMotion) {
        velocityImpulse = dampVelocityImpulse(velocityImpulse, dtSec, 7.5);
      } else {
        velocityImpulse = 0;
      }

      // Smoothly fade the solid DOM text out as particle dispersion takes over
      const domOpacity = prefersReducedMotion
        ? clamp(1 - progress, 0, 1)
        : computeHeroTextOpacity(progress);

      const opacityStr = domOpacity.toFixed(4);
      titleEl.style.opacity = opacityStr;
      subtitleEl.style.opacity = opacityStr;

      ctx.clearRect(0, 0, width, height);

      if (!prefersReducedMotion && progress > 0 && progress < 1) {
        const elapsedSec = now * 0.001;
        const drawBlur = Math.abs(velocityImpulse) > 0.12;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const frame = computeParticleFrame(p, progress, velocityImpulse, elapsedSec);

          if (frame.alpha <= 0.01) {
            continue;
          }

          if (drawBlur && (Math.abs(frame.streakX) > 0.4 || Math.abs(frame.streakY) > 0.4)) {
            ctx.beginPath();
            ctx.moveTo(frame.x - frame.streakX, frame.y - frame.streakY);
            ctx.lineTo(frame.x, frame.y);
            ctx.strokeStyle = `rgba(255, 255, 255, ${(frame.alpha * 0.42).toFixed(3)})`;
            ctx.lineWidth = Math.max(1, p.size * frame.scale);
            ctx.lineCap = 'round';
            ctx.stroke();
          }

          ctx.fillStyle = `rgba(250, 250, 250, ${frame.alpha.toFixed(3)})`;
          ctx.fillRect(
            frame.x - (p.size * frame.scale) / 2,
            frame.y - (p.size * frame.scale) / 2,
            p.size * frame.scale,
            p.size * frame.scale,
          );
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    syncStageSize();

    // Sample once immediately, then re-sample cleanly once Roboto finishes loading
    sampleTextParticles();
    let isMounted = true;
    document.fonts?.ready.then(() => {
      if (isMounted) {
        syncStageSize();
        sampleTextParticles();
      }
    });

    rafId = window.requestAnimationFrame(renderFrame);

    window.addEventListener('resize', handleResize);
    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    reducedMotionQuery.addEventListener('change', handleReducedMotionChange);

    return () => {
      isMounted = false;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      reducedMotionQuery.removeEventListener('change', handleReducedMotionChange);
    };
  }, []);

  return (
    <section
      aria-label="Hero"
      data-testid="hero-section"
      data-hero-state={heroState}
      className="relative z-10 h-[150vh] w-full"
    >
      <div
        ref={stageRef}
        className="sticky top-0 flex h-screen w-full flex-col items-center justify-center overflow-hidden px-6 select-none"
      >
        <canvas
          ref={canvasRef}
          data-testid="hero-particle-canvas"
          aria-hidden="true"
          style={{ transform: 'translateZ(0)' }}
          className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
        />

        <div className="relative z-10 flex flex-col items-center text-center">
          <h1
            ref={titleRef}
            className="text-balance font-bold tracking-[-0.03em] text-white transition-opacity duration-200 ease-out will-change-[opacity]"
            style={{ fontSize: 'clamp(3.75rem, 11vw, 8.25rem)', lineHeight: 1 }}
          >
            {HERO_CONTENT.title}
          </h1>
          <p
            ref={subtitleRef}
            className="mt-4 text-base font-normal tracking-[0.22em] text-zinc-400 transition-opacity duration-200 ease-out sm:text-lg will-change-[opacity]"
          >
            {HERO_CONTENT.subtitle}
          </p>
        </div>
      </div>
    </section>
  );
}
