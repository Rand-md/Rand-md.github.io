export interface TextParticle {
  originX: number;
  originY: number;
  angle: number;
  speed: number;
  radialBias: number;
  swirl: number;
  size: number;
  phase: number;
  baseAlpha: number;
}

export interface ParticleFrameState {
  x: number;
  y: number;
  alpha: number;
  scale: number;
  streakX: number;
  streakY: number;
}

export const HERO_SCROLL_START_PX = 50;
export const HERO_SCROLL_END_PX = 420;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export function easeOutCubic(t: number): number {
  const clamped = clamp(t, 0, 1);
  return 1 - Math.pow(1 - clamped, 3);
}

/**
 * Computes normalized [0, 1] dispersion progress strictly from scrollY.
 * Keeps hero reassembly deterministic when scrolling back up.
 */
export function computeScrollProgress(
  scrollY: number,
  startThreshold: number = HERO_SCROLL_START_PX,
  endThreshold: number = HERO_SCROLL_END_PX,
): number {
  if (endThreshold <= startThreshold) {
    return scrollY >= endThreshold ? 1 : 0;
  }
  const raw = (scrollY - startThreshold) / (endThreshold - startThreshold);
  return clamp(raw, 0, 1);
}

/**
 * Smoothly fades the solid DOM heading opacity between 0% and 5% of dispersion progress
 * so it vanishes almost immediately once particle dispersion begins past 50px.
 */
export function computeHeroTextOpacity(progress: number): number {
  if (progress <= 0) {
    return 1;
  }
  const fade = clamp(progress / 0.05, 0, 1);
  return clamp(1 - easeOutCubic(fade), 0, 1);
}

/**
 * Creates a deterministic particle metadata record from a sampled text pixel.
 */
export function createParticle(
  originX: number,
  originY: number,
  centerX: number,
  centerY: number,
  seed: number,
): TextParticle {
  const dx = originX - centerX;
  const dy = originY - centerY;
  const baseAngle = Math.atan2(dy, dx);
  const hashA = Math.sin(seed * 12.9898 + originX * 0.07) * 43758.5453;
  const randA = hashA - Math.floor(hashA);
  const hashB = Math.sin(seed * 78.233 + originY * 0.11) * 24634.6345;
  const randB = hashB - Math.floor(hashB);

  return {
    originX,
    originY,
    angle: baseAngle + (randA - 0.5) * 1.15,
    speed: 150 + randB * 360,
    radialBias: 0.78 + randA * 0.92,
    swirl: (randB - 0.5) * 1.4,
    size: 1.45 + randA * 1.5,
    phase: randB * Math.PI * 2,
    baseAlpha: 0.82 + randA * 0.18,
  };
}

/**
 * Computes the rendered position, alpha, scale, and motion streak of a single particle.
 * - `progress` (from absolute scrollY) controls reversible dispersion and fade-out.
 * - `velocityImpulse` (from wheel/touch delta) adds secondary kinetic boost, micro-shake, and streak.
 */
export function computeParticleFrame(
  particle: TextParticle,
  progress: number,
  velocityImpulse: number,
  elapsedSec: number = 0,
): ParticleFrameState {
  const p = clamp(progress, 0, 1);
  const eased = Math.pow(p, 1.05);

  // Secondary kinetic boost from active scroll impulse while moving
  const absImpulse = clamp(Math.abs(velocityImpulse), 0, 1.5);
  const activeImpulseFactor = absImpulse * (0.18 + 0.82 * p);

  const radialDistance =
    eased * particle.speed * particle.radialBias * (1 + activeImpulseFactor * 0.35);

  const rotatedAngle = particle.angle + eased * particle.swirl * 0.45;
  const dirX = Math.cos(rotatedAngle);
  const dirY = Math.sin(rotatedAngle);

  // Micro-shake during active scroll velocity, keeping symmetric outward dispersion
  const liftY = -eased * 8;
  const shakeAmplitude = absImpulse * (1.2 + p * 4.5);
  const shakeX = Math.sin(elapsedSec * 42 + particle.phase) * shakeAmplitude;
  const shakeY = Math.cos(elapsedSec * 37 + particle.phase * 1.3) * shakeAmplitude;

  const x = particle.originX + dirX * radialDistance + shakeX;
  const y = particle.originY + dirY * radialDistance + liftY + shakeY;

  // Fade particles out smoothly toward full scroll dispersion
  const fadeCurve = clamp(1 - Math.pow(p, 1.55), 0, 1);
  const alpha = particle.baseAlpha * fadeCurve;

  // Subtle motion streak proportional to scroll velocity impulse
  const streakLen = absImpulse * (2.5 + p * 14);
  const sign = velocityImpulse >= 0 ? 1 : -1;

  return {
    x,
    y,
    alpha,
    scale: 1 - p * 0.32,
    streakX: dirX * streakLen * sign,
    streakY: dirY * streakLen * sign,
  };
}

/**
 * Generates deterministic geometric burst particles inside a title bounding box.
 * Used as a guaranteed fallback if mobile canvas font readback (`getImageData`) fails or returns 0 pixels.
 */
export function generateFallbackBurstParticles(
  centerX: number,
  centerY: number,
  boxWidth: number,
  boxHeight: number,
  count: number = 140,
): TextParticle[] {
  const safeW = Math.max(40, boxWidth);
  const safeH = Math.max(24, boxHeight);
  const particles: TextParticle[] = [];

  for (let i = 0; i < count; i++) {
    const hashX = Math.sin((i + 1) * 19.193) * 43758.5453;
    const randX = hashX - Math.floor(hashX);
    const hashY = Math.sin((i + 1) * 47.713) * 24634.6345;
    const randY = hashY - Math.floor(hashY);

    const originX = centerX + (randX - 0.5) * safeW;
    const originY = centerY + (randY - 0.5) * safeH;
    particles.push(createParticle(originX, originY, centerX, centerY, i + 1));
  }

  return particles;
}
