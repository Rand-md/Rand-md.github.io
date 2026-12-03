import { clamp, lerp } from './particlePhysics';

export interface WarpStar {
  x: number;
  y: number;
  z: number;
  prevZ: number;
  brightness: number;
  radius: number;
}

export interface ProjectedStar {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  size: number;
  alpha: number;
}

export const STAR_BASE_SPEED = 0.22;
export const STAR_MIN_DEPTH = 4;
export const STAR_MAX_DEPTH = 1000;
export const STAR_MAX_SPEED = 24;
export const STAR_MIN_SPEED = -22;

/**
 * Applies wheel or touch scroll delta to current starfield speed.
 * Positive deltaY (scrolling down) accelerates forward; negative deltaY (scrolling up)
 * triggers backward warp—even when window.scrollY === 0.
 */
export function applyStarImpulse(
  currentSpeed: number,
  deltaY: number,
  sensitivity: number = 0.045,
): number {
  const impulse = clamp(deltaY * sensitivity, -12, 12);
  return clamp(currentSpeed + impulse, STAR_MIN_SPEED, STAR_MAX_SPEED);
}

/**
 * Smoothly damps star speed back toward base cruise speed using frame-rate-independent lerp.
 */
export function dampStarSpeed(
  currentSpeed: number,
  baseSpeed: number = STAR_BASE_SPEED,
  dtSec: number = 1 / 60,
  dampingRate: number = 4.2,
): number {
  const alpha = clamp(1 - Math.exp(-dampingRate * Math.max(dtSec, 0)), 0, 1);
  return lerp(currentSpeed, baseSpeed, alpha);
}

/**
 * Damps signed scroll velocity impulse back toward 0 for secondary hero particle effects.
 */
export function dampVelocityImpulse(
  currentImpulse: number,
  dtSec: number = 1 / 60,
  dampingRate: number = 7.5,
): number {
  const alpha = clamp(1 - Math.exp(-dampingRate * Math.max(dtSec, 0)), 0, 1);
  const next = lerp(currentImpulse, 0, alpha);
  return Math.abs(next) < 0.002 ? 0 : next;
}

/**
 * Creates a deterministic or randomly seeded star in 3D perspective space.
 */
export function createStar(
  spreadX: number,
  spreadY: number,
  randA: number,
  randB: number,
  randC: number,
): WarpStar {
  const z = STAR_MIN_DEPTH + randC * (STAR_MAX_DEPTH - STAR_MIN_DEPTH);
  return {
    x: (randA * 2 - 1) * spreadX,
    y: (randB * 2 - 1) * spreadY,
    z,
    prevZ: z,
    brightness: 0.45 + randA * 0.55,
    radius: 0.7 + randB * 1.35,
  };
}

/**
 * Advances a star along Z by `speed` and wraps cleanly in both forward and reverse directions.
 */
export function stepStar(
  star: WarpStar,
  speed: number,
  dtSec: number,
  spreadX: number,
  spreadY: number,
  randA: number,
  randB: number,
): WarpStar {
  const stepZ = speed * dtSec * 60 * 4.5;
  const prevZ = star.z;
  let nextZ = star.z - stepZ;

  // Moving forward: star passed camera -> respawn at far plane
  if (nextZ <= STAR_MIN_DEPTH) {
    nextZ = STAR_MAX_DEPTH - ((STAR_MIN_DEPTH - nextZ) % (STAR_MAX_DEPTH - STAR_MIN_DEPTH));
    return {
      ...star,
      x: (randA * 2 - 1) * spreadX,
      y: (randB * 2 - 1) * spreadY,
      z: nextZ,
      prevZ: nextZ,
    };
  }

  // Moving backward: star receded past far plane -> respawn near camera
  if (nextZ > STAR_MAX_DEPTH) {
    nextZ = STAR_MIN_DEPTH + ((nextZ - STAR_MAX_DEPTH) % (STAR_MAX_DEPTH - STAR_MIN_DEPTH));
    return {
      ...star,
      x: (randA * 2 - 1) * spreadX,
      y: (randB * 2 - 1) * spreadY,
      z: nextZ,
      prevZ: nextZ,
    };
  }

  return {
    ...star,
    z: nextZ,
    prevZ,
  };
}

/**
 * Projects a 3D star and its previous Z frame into 2D screen coordinates.
 */
export function projectStar(
  star: WarpStar,
  centerX: number,
  centerY: number,
  fov: number = 320,
): ProjectedStar {
  const safeZ = Math.max(star.z, STAR_MIN_DEPTH);
  const safePrevZ = Math.max(star.prevZ, STAR_MIN_DEPTH);

  const scale = fov / safeZ;
  const prevScale = fov / safePrevZ;

  const depthFactor = clamp(1 - safeZ / STAR_MAX_DEPTH, 0.05, 1);

  return {
    x: centerX + star.x * scale,
    y: centerY + star.y * scale,
    prevX: centerX + star.x * prevScale,
    prevY: centerY + star.y * prevScale,
    size: clamp(star.radius * (0.45 + depthFactor * 1.55), 0.5, 3.2),
    alpha: clamp(star.brightness * (0.2 + depthFactor * 0.8), 0.08, 1),
  };
}
