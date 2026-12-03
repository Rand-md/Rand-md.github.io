import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STAR_BASE_SPEED,
  STAR_MAX_DEPTH,
  STAR_MIN_DEPTH,
  applyStarImpulse,
  createStar,
  dampStarSpeed,
  dampVelocityImpulse,
  projectStar,
  stepStar,
} from './starfieldPhysics';

test('applyStarImpulse accelerates forward on wheel down and backward on wheel up', () => {
  const forward = applyStarImpulse(STAR_BASE_SPEED, 120);
  const backward = applyStarImpulse(STAR_BASE_SPEED, -120);

  assert.ok(forward > STAR_BASE_SPEED);
  assert.ok(backward < 0, 'negative wheel delta reverses star speed even from base cruise');
});

test('dampStarSpeed and dampVelocityImpulse smoothly settle back to resting states', () => {
  let speed = 14;
  for (let i = 0; i < 120; i++) {
    speed = dampStarSpeed(speed, STAR_BASE_SPEED, 1 / 60);
  }
  assert.ok(Math.abs(speed - STAR_BASE_SPEED) < 0.05);

  let impulse = 1.2;
  for (let i = 0; i < 120; i++) {
    impulse = dampVelocityImpulse(impulse, 1 / 60);
  }
  assert.equal(impulse, 0);
});

test('stepStar moves radially forward/backward and wraps cleanly at depth bounds', () => {
  const nearStar = createStar(600, 400, 0.75, 0.25, 0.01);
  const forwardWrap = stepStar(nearStar, 10, 1 / 60, 600, 400, 0.4, 0.6);
  assert.ok(forwardWrap.z > STAR_MIN_DEPTH && forwardWrap.z <= STAR_MAX_DEPTH);

  const farStar = createStar(600, 400, 0.75, 0.25, 0.999);
  const backwardWrap = stepStar(farStar, -10, 1 / 60, 600, 400, 0.4, 0.6);
  assert.ok(backwardWrap.z >= STAR_MIN_DEPTH && backwardWrap.z < STAR_MAX_DEPTH);
});

test('projectStar maps positive coordinates away from center as z decreases', () => {
  const starFar = { x: 100, y: 50, z: 600, prevZ: 620, brightness: 0.9, radius: 1.5 };
  const starNear = { x: 100, y: 50, z: 300, prevZ: 320, brightness: 0.9, radius: 1.5 };

  const pFar = projectStar(starFar, 720, 450);
  const pNear = projectStar(starNear, 720, 450);

  assert.ok(pNear.x > pFar.x);
  assert.ok(pNear.y > pFar.y);
  assert.ok(pNear.alpha >= pFar.alpha);
});
