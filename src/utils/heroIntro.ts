/**
 * Pure timing helpers for the 3-second Hero intro sequence.
 * All durations are calibrated so the full intro finishes cleanly within 3000ms.
 */

export const HERO_INTRO_TIMING = {
  typewriterStartMs: 120,
  typewriterStepMs: 135,
  cursorFadeAfterFinishMs: 250,
  cursorHideAfterFinishMs: 550,
  subtitleDelayMs: 950,
  subtitleDurationMs: 1850,
  totalDurationMs: 2800,
} as const;

export interface TypewriterState {
  visibleCount: number;
  isTypingDone: boolean;
  showCursor: boolean;
  fadeCursorOut: boolean;
}

/**
 * Computes the deterministic typewriter character count and cursor visibility
 * for an elapsed intro timestamp in milliseconds.
 */
export function computeTypewriterState(elapsedMs: number, fullText: string): TypewriterState {
  const chars = Array.from(fullText);
  const totalChars = chars.length;

  if (totalChars === 0) {
    return {
      visibleCount: 0,
      isTypingDone: true,
      showCursor: false,
      fadeCursorOut: true,
    };
  }

  const safeElapsed = Math.max(0, elapsedMs);
  const {
    typewriterStartMs,
    typewriterStepMs,
    cursorFadeAfterFinishMs,
    cursorHideAfterFinishMs,
  } = HERO_INTRO_TIMING;

  if (safeElapsed < typewriterStartMs) {
    return {
      visibleCount: 0,
      isTypingDone: false,
      showCursor: true,
      fadeCursorOut: false,
    };
  }

  const rawTyped = Math.floor((safeElapsed - typewriterStartMs) / typewriterStepMs) + 1;
  const visibleCount = Math.min(totalChars, Math.max(0, rawTyped));
  const finishTimeMs = typewriterStartMs + (totalChars - 1) * typewriterStepMs;
  const isTypingDone = visibleCount >= totalChars && safeElapsed >= finishTimeMs;

  if (!isTypingDone) {
    return {
      visibleCount,
      isTypingDone: false,
      showCursor: true,
      fadeCursorOut: false,
    };
  }

  const postFinishMs = safeElapsed - finishTimeMs;
  return {
    visibleCount: totalChars,
    isTypingDone: true,
    showCursor: postFinishMs < cursorHideAfterFinishMs,
    fadeCursorOut: postFinishMs >= cursorFadeAfterFinishMs,
  };
}
