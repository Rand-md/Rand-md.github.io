import test from 'node:test';
import assert from 'node:assert/strict';
import { HERO_INTRO_TIMING, computeTypewriterState } from './heroIntro';

test('HERO_INTRO_TIMING finishes completely within 3 seconds', () => {
  const titleChars = Array.from('Привет :3').length;
  const finishTypingMs =
    HERO_INTRO_TIMING.typewriterStartMs + (titleChars - 1) * HERO_INTRO_TIMING.typewriterStepMs;
  const cursorUnmountMs = finishTypingMs + HERO_INTRO_TIMING.cursorHideAfterFinishMs;
  const subtitleDoneMs =
    HERO_INTRO_TIMING.subtitleDelayMs + HERO_INTRO_TIMING.subtitleDurationMs;

  assert.ok(finishTypingMs <= 1650, `typing should complete around ~1.2-1.6s, got ${finishTypingMs}ms`);
  assert.ok(cursorUnmountMs <= 2200, `cursor should disappear shortly after typing, got ${cursorUnmountMs}ms`);
  assert.ok(subtitleDoneMs <= 3000, `subtitle intro must complete by 3.0s, got ${subtitleDoneMs}ms`);
});

test('computeTypewriterState progresses character by character and hides cursor after completion', () => {
  const title = 'Привет :3';
  const charCount = Array.from(title).length;

  const initial = computeTypewriterState(0, title);
  assert.equal(initial.visibleCount, 0);
  assert.equal(initial.isTypingDone, false);
  assert.equal(initial.showCursor, true);

  const mid = computeTypewriterState(HERO_INTRO_TIMING.typewriterStartMs + HERO_INTRO_TIMING.typewriterStepMs * 3, title);
  assert.equal(mid.visibleCount, 4);
  assert.equal(mid.isTypingDone, false);
  assert.equal(mid.showCursor, true);
  assert.equal(mid.fadeCursorOut, false);

  const finishedMs =
    HERO_INTRO_TIMING.typewriterStartMs + (charCount - 1) * HERO_INTRO_TIMING.typewriterStepMs;
  const rightAfterFinish = computeTypewriterState(finishedMs + 50, title);
  assert.equal(rightAfterFinish.visibleCount, charCount);
  assert.equal(rightAfterFinish.isTypingDone, true);
  assert.equal(rightAfterFinish.showCursor, true);
  assert.equal(rightAfterFinish.fadeCursorOut, false);

  const fading = computeTypewriterState(finishedMs + HERO_INTRO_TIMING.cursorFadeAfterFinishMs + 10, title);
  assert.equal(fading.showCursor, true);
  assert.equal(fading.fadeCursorOut, true);

  const done = computeTypewriterState(finishedMs + HERO_INTRO_TIMING.cursorHideAfterFinishMs + 10, title);
  assert.equal(done.visibleCount, charCount);
  assert.equal(done.isTypingDone, true);
  assert.equal(done.showCursor, false);
});
