import { useEffect, useRef } from 'react';
import {
  STAR_BASE_SPEED,
  WarpStar,
  applyStarImpulse,
  createStar,
  dampStarSpeed,
  projectStar,
  stepStar,
} from '../utils/starfieldPhysics';

const STAR_COUNT = 280;

/**
 * Full-screen warp-speed starfield canvas.
 * - Stars continuously drift radially from screen center toward the edges.
 * - Wheel and touchmove deltas inject directional impulse (down = forward warp,
 *   up = backward warp even when scrollY === 0), smoothly damping back to base speed.
 */
export function WarpStarfield() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const reducedMotionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let prefersReducedMotion = reducedMotionQuery ? reducedMotionQuery.matches : false;

    const getViewportSize = () => ({
      width: Math.max(1, Math.floor(window.innerWidth || document.documentElement.clientWidth || 1)),
      height: Math.max(
        1,
        Math.floor(window.innerHeight || document.documentElement.clientHeight || 1),
      ),
    });

    let { width, height } = getViewportSize();
    let dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2);

    let speed = prefersReducedMotion ? 0 : STAR_BASE_SPEED;
    let lastTouchY: number | null = null;
    let rafId = 0;
    let lastFrameTime = performance.now();
    let isDisposed = false;

    const stars: WarpStar[] = [];

    const seedStars = () => {
      stars.length = 0;
      const spreadX = Math.max(width, 900) * 0.85;
      const spreadY = Math.max(height, 700) * 0.85;
      for (let i = 0; i < STAR_COUNT; i++) {
        stars.push(createStar(spreadX, spreadY, Math.random(), Math.random(), Math.random()));
      }
    };

    const resizeCanvas = () => {
      try {
        const next = getViewportSize();
        width = next.width;
        height = next.height;
        dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2);
        canvas.width = Math.max(1, Math.floor(width * dpr));
        canvas.height = Math.max(1, Math.floor(height * dpr));
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (stars.length === 0) {
          seedStars();
        }
      } catch {
        // Ignore canvas resize errors on constrained browsers
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (prefersReducedMotion) return;
      speed = applyStarImpulse(speed, event.deltaY, 0.042);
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
        // Swiping finger upward corresponds to positive downward scroll impulse
        const deltaY = (lastTouchY - currentY) * 2.2;
        speed = applyStarImpulse(speed, deltaY, 0.042);
      }
      lastTouchY = currentY;
    };

    const handleTouchEnd = () => {
      lastTouchY = null;
    };

    const handleReducedMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      speed = prefersReducedMotion ? 0 : STAR_BASE_SPEED;
    };

    const renderFrame = (now: number) => {
      if (isDisposed) return;

      try {
        const dtSec = Math.min(Math.max((now - lastFrameTime) / 1000, 0), 0.05);
        lastFrameTime = now;

        ctx.clearRect(0, 0, width, height);

        const centerX = width / 2;
        const centerY = height / 2;
        const spreadX = Math.max(width, 900) * 0.85;
        const spreadY = Math.max(height, 700) * 0.85;
        const fov = Math.max(260, Math.min(width, height) * 0.45);

        if (!prefersReducedMotion) {
          speed = dampStarSpeed(speed, STAR_BASE_SPEED, dtSec, 4.0);
        }

        const showStreaks = Math.abs(speed) > 0.75 && !prefersReducedMotion;

        for (let i = 0; i < stars.length; i++) {
          if (!prefersReducedMotion) {
            stars[i] = stepStar(
              stars[i],
              speed,
              dtSec,
              spreadX,
              spreadY,
              Math.random(),
              Math.random(),
            );
          }

          const projected = projectStar(stars[i], centerX, centerY, fov);
          if (
            !Number.isFinite(projected.x) ||
            !Number.isFinite(projected.y) ||
            projected.x < -30 ||
            projected.x > width + 30 ||
            projected.y < -30 ||
            projected.y > height + 30
          ) {
            continue;
          }

          if (showStreaks && Number.isFinite(projected.prevX) && Number.isFinite(projected.prevY)) {
            const streakAlpha = Math.min(projected.alpha * 0.72, 0.9);
            ctx.beginPath();
            ctx.moveTo(projected.prevX, projected.prevY);
            ctx.lineTo(projected.x, projected.y);
            ctx.strokeStyle = `rgba(228, 228, 231, ${streakAlpha})`;
            ctx.lineWidth = Math.max(0.75, projected.size * 0.82);
            ctx.lineCap = 'round';
            ctx.stroke();
          }

          const dotRadius = Math.max(0.25, projected.size * 0.58);
          ctx.beginPath();
          ctx.arc(projected.x, projected.y, dotRadius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(250, 250, 250, ${projected.alpha})`;
          ctx.fill();
        }
      } catch {
        // Gracefully halt canvas loop on unexpected mobile graphics context failure
        return;
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    resizeCanvas();
    rafId = window.requestAnimationFrame(renderFrame);

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('orientationchange', resizeCanvas);
    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    if (reducedMotionQuery) {
      if (typeof reducedMotionQuery.addEventListener === 'function') {
        reducedMotionQuery.addEventListener('change', handleReducedMotionChange);
      } else if (typeof reducedMotionQuery.addListener === 'function') {
        reducedMotionQuery.addListener(handleReducedMotionChange);
      }
    }

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('orientationchange', resizeCanvas);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);

      if (reducedMotionQuery) {
        if (typeof reducedMotionQuery.removeEventListener === 'function') {
          reducedMotionQuery.removeEventListener('change', handleReducedMotionChange);
        } else if (typeof reducedMotionQuery.removeListener === 'function') {
          reducedMotionQuery.removeListener(handleReducedMotionChange);
        }
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="warp-starfield"
      aria-hidden="true"
      style={{ transform: 'translateZ(0)' }}
      className="fixed inset-0 z-0 pointer-events-none will-change-transform"
    />
  );
}
