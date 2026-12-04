import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HERO_SCROLL_END_PX,
  HERO_SCROLL_START_PX,
  computeHeroTextOpacity,
  computeParticleFrame,
  computeScrollProgress,
  createParticle,
  generateFallbackBurstParticles,
} from './particlePhysics';

test('computeScrollProgress stays 0 at or below 50px and reaches 1 at end threshold', () => {
  assert.equal(computeScrollProgress(0), 0);
  assert.equal(computeScrollProgress(HERO_SCROLL_START_PX), 0);
  assert.equal(computeScrollProgress(HERO_SCROLL_END_PX), 1);
  assert.equal(computeScrollProgress(9999), 1);

  const mid = computeScrollProgress((HERO_SCROLL_START_PX + HERO_SCROLL_END_PX) / 2);
  assert.ok(Math.abs(mid - 0.5) < 1e-6);
});

test('computeHeroTextOpacity transitions rapidly from 1 to 0', () => {
  assert.equal(computeHeroTextOpacity(0), 1);
  const early = computeHeroTextOpacity(0.025);
  assert.ok(early > 0 && early < 1);
  assert.equal(computeHeroTextOpacity(0.05), 0);
  assert.equal(computeHeroTextOpacity(1), 0);
});

test('computeParticleFrame reassembles cleanly at origin when progress=0 and impulse=0', () => {
  const particle = createParticle(240, 180, 200, 150, 7);
  const atRest = computeParticleFrame(particle, 0, 0, 1.2);

  assert.equal(atRest.x, 240);
  assert.equal(atRest.y, 180);
  assert.ok(atRest.alpha > 0.7);
  assert.equal(atRest.streakX, 0);
  assert.equal(atRest.streakY, 0);
});

test('computeParticleFrame disperses outward with progress and adds velocity streak when scrolling', () => {
  const particle = createParticle(250, 150, 200, 150, 3);
  const staticMid = computeParticleFrame(particle, 0.5, 0, 0);
  const boostedMid = computeParticleFrame(particle, 0.5, 1.0, 0.5);
  const endState = computeParticleFrame(particle, 1.0, 0, 0);

  const distStatic = Math.hypot(staticMid.x - particle.originX, staticMid.y - particle.originY);
  const distBoosted = Math.hypot(boostedMid.x - particle.originX, boostedMid.y - particle.originY);

  assert.ok(distStatic > 20, 'particle should disperse outward at progress 0.5');
  assert.ok(distBoosted > distStatic * 0.9, 'impulse should keep/boost active dispersion');
  assert.ok(Math.hypot(boostedMid.streakX, boostedMid.streakY) > 0, 'active scroll velocity adds motion streak');
  assert.equal(endState.alpha, 0, 'particle fades completely at progress 1');
});

test('generateFallbackBurstParticles produces valid bounded burst particles', () => {
  const burst = generateFallbackBurstParticles(195, 422, 140, 60, 100);
  assert.equal(burst.length, 100);
  for (const p of burst) {
    assert.ok(p.originX >= 125 && p.originX <= 265);
    assert.ok(p.originY >= 392 && p.originY <= 452);
  }
});
