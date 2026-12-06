import { useEffect, useMemo, useRef, useState } from 'react';
import { HERO_CONTENT } from '../config/siteContent';
import {
  HERO_INTRO_TIMING,
  TypewriterState,
  computeTypewriterState,
} from '../utils/heroIntro';
import {
  HERO_SCROLL_END_PX,
  HERO_SCROLL_START_PX,
  TextParticle,
  clamp,
  computeHeroTextOpacity,
  computeParticleFrame,
  computeScrollProgress,
  createParticle,
  generateFallbackBurstParticles,
} from '../utils/particlePhysics';
import { dampVelocityImpulse } from '../utils/starfieldPhysics';

/**
 * Hero Section with a 3-second intro sequence and scroll-scrubbed particle explosion.
 * - Line 1 ("Привет :3") reveals via a crisp typewriter effect with a blinking cursor
 *   that fades out upon completion while reserving the settled box from frame 0.
 * - Line 2 ("Рад встрече! А ты?") fades in while smoothly expanding letter-spacing from
 *   -0.08em to 0.02em, finishing within 3.0s total.
 * - Particle canvas sampling uses the settled layout bounds so scroll dispersion aligns
 *   seamlessly with the settled DOM text without layout shifts.
 */
export function ParticleHero() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const subtitleRef = useRef<HTMLParagraphElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const titleChars = useMemo(() => Array.from(HERO_CONTENT.title), []);
  const [heroState, setHeroState] = useState<'idle' | 'dispersing' | 'dispersed'>('idle');
  const [typewriter, setTypewriter] = useState<TypewriterState>(() =>
    computeTypewriterState(0, HERO_CONTENT.title),
  );

  // 3-second intro typewriter timeline for Line 1 (completes ~1.4s, cursor fades by ~1.9s)
  useEffect(() => {
    const startScrollY = window.scrollY || window.pageYOffset || 0;
    if (startScrollY > HERO_SCROLL_START_PX) {
      setTypewriter({
        visibleCount: titleChars.length,
        isTypingDone: true,
        showCursor: false,
        fadeCursorOut: true,
      });
      return;
    }

    const startTime = performance.now();
    let rafId = 0;
    let isActive = true;

    const tickIntro = (now: number) => {
      if (!isActive) return;

      const elapsed = now - startTime;
      const next = computeTypewriterState(elapsed, HERO_CONTENT.title);

      setTypewriter((prev) =>
        prev.visibleCount === next.visibleCount &&
        prev.isTypingDone === next.isTypingDone &&
        prev.showCursor === next.showCursor &&
        prev.fadeCursorOut === next.fadeCursorOut
          ? prev
          : next,
      );

      if (!next.isTypingDone || next.showCursor) {
        rafId = window.requestAnimationFrame(tickIntro);
      }
    };

    rafId = window.requestAnimationFrame(tickIntro);

    return () => {
      isActive = false;
      window.cancelAnimationFrame(rafId);
    };
  }, [titleChars]);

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

    let width = Math.max(1, Math.floor(stage.clientWidth || window.innerWidth || 1));
    let height = Math.max(1, Math.floor(stage.clientHeight || window.innerHeight || 1));
    let dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2);

    let particles: TextParticle[] = [];
    let velocityImpulse = 0;
    let lastTouchY: number | null = null;
    let rafId = 0;
    let lastTime = performance.now();
    let currentState: 'idle' | 'dispersing' | 'dispersed' = 'idle';
    let isMounted = true;

    const syncStageSize = () => {
      try {
        const measuredW =
          stage.clientWidth || window.innerWidth || document.documentElement.clientWidth || 1;
        const measuredH =
          stage.clientHeight || window.innerHeight || document.documentElement.clientHeight || 1;

        width = Math.max(1, Math.floor(measuredW));
        height = Math.max(1, Math.floor(measuredH));
        dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2);

        canvas.width = Math.max(1, Math.floor(width * dpr));
        canvas.height = Math.max(1, Math.floor(height * dpr));
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      } catch {
        // Keep DOM hero visible if canvas sizing throws
      }
    };

    const sampleWithFont = (
      sampleW: number,
      sampleH: number,
      titleFont: string,
      subtitleFont: string,
      titleCenterX: number,
      titleCenterY: number,
      subtitleCenterX: number,
      subtitleCenterY: number,
    ): TextParticle[] => {
      // Strictly 1x logical CSS resolution so mobile high-DPR never overflows getImageData memory
      const offscreen = document.createElement('canvas');
      offscreen.width = sampleW;
      offscreen.height = sampleH;
      const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!offCtx) {
        return [];
      }

      const letterCtx = offCtx as CanvasRenderingContext2D & { letterSpacing?: string };

      offCtx.setTransform(1, 0, 0, 1, 0, 0);
      offCtx.clearRect(0, 0, sampleW, sampleH);
      offCtx.fillStyle = '#ffffff';
      offCtx.textAlign = 'center';
      offCtx.textBaseline = 'middle';

      offCtx.font = titleFont;
      if ('letterSpacing' in letterCtx) {
        letterCtx.letterSpacing = '-0.03em';
      }
      offCtx.fillText(HERO_CONTENT.title, titleCenterX, titleCenterY);

      offCtx.font = subtitleFont;
      if ('letterSpacing' in letterCtx) {
        letterCtx.letterSpacing = '0.02em';
      }
      offCtx.fillText(HERO_CONTENT.subtitle, subtitleCenterX, subtitleCenterY);

      const imageData = offCtx.getImageData(0, 0, sampleW, sampleH).data;
      // Optimize particle density on narrow mobile viewports for smooth 60 FPS
      const step = sampleW < 768 ? 4 : 3;
      const sampled: TextParticle[] = [];

      const centerX = sampleW / 2;
      const centerY = (titleCenterY + subtitleCenterY) / 2;

      let seed = 1;
      for (let y = 0; y < sampleH; y += step) {
        for (let x = 0; x < sampleW; x += step) {
          const alpha = imageData[(y * sampleW + x) * 4 + 3];
          if (alpha > 80) {
            sampled.push(createParticle(x, y, centerX, centerY, seed++));
          }
        }
      }

      return sampled;
    };

    const sampleTextParticles = () => {
      const stageW = stage.clientWidth || window.innerWidth || 0;
      const stageH = stage.clientHeight || window.innerHeight || 0;
      if (stageW < 1 || stageH < 1) {
        return;
      }

      const sampleW = Math.max(1, Math.min(Math.floor(stageW), 2048));
      const sampleH = Math.max(1, Math.min(Math.floor(stageH), 2048));

      const stageRect = stage.getBoundingClientRect();
      const titleRect = titleEl.getBoundingClientRect();
      const subtitleRect = subtitleEl.getBoundingClientRect();

      const hasDomRect = titleRect.width >= 1 && titleRect.height >= 1;
      const titleCenterX = hasDomRect
        ? titleRect.left - stageRect.left + titleRect.width / 2
        : sampleW / 2;
      const titleCenterY = hasDomRect
        ? titleRect.top - stageRect.top + titleRect.height / 2
        : sampleH / 2 - 14;
      const subtitleCenterX =
        subtitleRect.width >= 1
          ? subtitleRect.left - stageRect.left + subtitleRect.width / 2
          : sampleW / 2;
      const subtitleCenterY =
        subtitleRect.height >= 1
          ? subtitleRect.top - stageRect.top + subtitleRect.height / 2
          : titleCenterY + 46;

      const titleStyle = window.getComputedStyle(titleEl);
      const subtitleStyle = window.getComputedStyle(subtitleEl);
      const titleSize = titleStyle.fontSize || '60px';
      const subtitleSize = subtitleStyle.fontSize || '16px';

      try {
        // 1. Primary attempt with computed Roboto font at settled spacing
        let nextParticles = sampleWithFont(
          sampleW,
          sampleH,
          `${titleStyle.fontWeight || '700'} ${titleSize} ${
            titleStyle.fontFamily || 'Roboto, sans-serif'
          }`,
          `${subtitleStyle.fontWeight || '400'} ${subtitleSize} ${
            subtitleStyle.fontFamily || 'Roboto, sans-serif'
          }`,
          titleCenterX,
          titleCenterY,
          subtitleCenterX,
          subtitleCenterY,
        );

        // 2. Fallback attempt with built-in system sans-serif if mobile font metrics yielded 0 pixels
        if (nextParticles.length === 0) {
          nextParticles = sampleWithFont(
            sampleW,
            sampleH,
            `700 ${titleSize} sans-serif`,
            `400 ${subtitleSize} sans-serif`,
            titleCenterX,
            titleCenterY,
            subtitleCenterX,
            subtitleCenterY,
          );
        }

        // 3. Guaranteed geometric burst fallback if pixel sampling returned 0 pixels
        if (nextParticles.length === 0) {
          const boxW = Math.max(140, titleRect.width || sampleW * 0.42);
          const boxH = Math.max(56, titleRect.height || 64);
          const burstCount = sampleW < 768 ? 140 : 200;
          nextParticles = generateFallbackBurstParticles(
            titleCenterX,
            titleCenterY,
            boxW,
            boxH,
            burstCount,
          );
        }

        particles = nextParticles;
      } catch {
        // Guaranteed geometric burst fallback if mobile canvas readback throws
        const boxW = Math.max(140, titleRect.width || sampleW * 0.42);
        const boxH = Math.max(56, titleRect.height || 64);
        const burstCount = sampleW < 768 ? 140 : 200;
        particles = generateFallbackBurstParticles(
          titleCenterX,
          titleCenterY,
          boxW,
          boxH,
          burstCount,
        );
      }
    };

    const handleResize = () => {
      syncStageSize();
      sampleTextParticles();
    };

    const handleWheel = (event: WheelEvent) => {
      velocityImpulse = clamp(velocityImpulse + event.deltaY * 0.0045, -1.4, 1.4);
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length > 0) {
        lastTouchY = event.touches[0].clientY;
      }
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (event.touches.length === 0) return;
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

    const renderFrame = (now: number) => {
      if (!isMounted) return;

      try {
        if (particles.length === 0 && stage.clientWidth > 0 && stage.clientHeight > 0) {
          syncStageSize();
          sampleTextParticles();
        }

        const dtSec = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
        lastTime = now;

        const scrollY = window.scrollY || window.pageYOffset || 0;
        const progress = computeScrollProgress(scrollY, HERO_SCROLL_START_PX, HERO_SCROLL_END_PX);
        const nextState: 'idle' | 'dispersing' | 'dispersed' =
          progress <= 0 ? 'idle' : progress >= 0.98 ? 'dispersed' : 'dispersing';

        if (nextState !== currentState) {
          currentState = nextState;
          setHeroState(nextState);
        }

        velocityImpulse = dampVelocityImpulse(velocityImpulse, dtSec, 7.5);

        const domOpacity = computeHeroTextOpacity(progress);
        const opacityStr = domOpacity.toFixed(4);
        titleEl.style.opacity = opacityStr;
        subtitleEl.style.opacity = opacityStr;

        ctx.clearRect(0, 0, width, height);

        if (particles.length > 0 && progress > 0 && progress < 1) {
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

            const size = Math.max(0.5, p.size * frame.scale);
            ctx.fillStyle = `rgba(250, 250, 250, ${frame.alpha.toFixed(3)})`;
            ctx.fillRect(frame.x - size / 2, frame.y - size / 2, size, size);
          }
        }
      } catch {
        titleEl.style.opacity = '1';
        subtitleEl.style.opacity = '1';
        return;
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    syncStageSize();
    sampleTextParticles();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready
        .then(() => {
          if (isMounted) {
            syncStageSize();
            sampleTextParticles();
          }
        })
        .catch(() => {
          if (isMounted && particles.length === 0) {
            sampleTextParticles();
          }
        });
    }

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        if (isMounted) {
          handleResize();
        }
      });
      resizeObserver.observe(stage);
    }

    rafId = window.requestAnimationFrame(renderFrame);

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      isMounted = false;
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  const typedPrefix = titleChars.slice(0, typewriter.visibleCount).join('');
  const untypedSuffix = titleChars.slice(typewriter.visibleCount).join('');

  return (
    <section
      aria-label="Hero"
      data-testid="hero-section"
      data-hero-state={heroState}
      data-intro-typing-done={typewriter.isTypingDone ? 'true' : 'false'}
      className="hero-runway-height relative z-10 w-full touch-pan-y"
    >
      <div
        ref={stageRef}
        className="hero-stage-height sticky top-0 flex w-full flex-col items-center justify-center overflow-hidden px-6 select-none"
      >
        <canvas
          ref={canvasRef}
          data-testid="hero-particle-canvas"
          aria-hidden="true"
          style={{ transform: 'translateZ(0)' }}
          className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
        />

        <div className="relative z-10 flex max-w-full flex-col items-center text-center">
          <h1
            ref={titleRef}
            className="max-w-full whitespace-nowrap font-bold tracking-[-0.03em] text-white transition-opacity duration-200 ease-out will-change-[opacity]"
            style={{ fontSize: 'clamp(2.5rem, 9.5vw, 7.25rem)', lineHeight: 1.05 }}
          >
            <span>{typedPrefix}</span>
            {typewriter.showCursor && (
              <span aria-hidden="true" className="relative inline-block w-0 align-baseline">
                <span
                  data-testid="hero-typing-cursor"
                  className={`pointer-events-none absolute bottom-[0.06em] left-[0.05em] transition-opacity duration-300 ease-out ${
                    typewriter.fadeCursorOut ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  <span className="hero-typing-cursor block h-[0.82em] w-[0.055em] rounded-full bg-white" />
                </span>
              </span>
            )}
            {untypedSuffix && (
              <span aria-hidden="true" className="opacity-0">
                {untypedSuffix}
              </span>
            )}
          </h1>

          <p
            ref={subtitleRef}
            className="mt-4 whitespace-nowrap text-sm font-normal tracking-[0.02em] text-zinc-400 transition-opacity duration-200 ease-out sm:text-lg will-change-[opacity]"
          >
            <span
              data-testid="hero-subtitle-intro"
              className="hero-subtitle-reveal inline-block"
              style={{
                animationDelay: `${HERO_INTRO_TIMING.subtitleDelayMs}ms`,
                animationDuration: `${HERO_INTRO_TIMING.subtitleDurationMs}ms`,
              }}
            >
              {HERO_CONTENT.subtitle}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
