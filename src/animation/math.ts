export function clamp(value: number, minimum = 0, maximum = 1): number {
  return Math.min(maximum, Math.max(minimum, value));
}

export function lerp(start: number, end: number, progress: number): number {
  return start + (end - start) * progress;
}

export function smoothStep(start: number, end: number, value: number): number {
  if (end <= start) return value < start ? 0 : 1;
  const progress = clamp((value - start) / (end - start));
  return progress * progress * (3 - 2 * progress);
}

/** Deterministic noise keeps each dash stable between frames. */
export function gridNoise(position: number, seed: number): number {
  const value = 43758.5453 * Math.sin(12.9898 * position + 78.233 * seed);
  return value - Math.floor(value);
}

export function integratedDrift(
  startMs: number,
  endMs: number,
  boost: number,
  settleMs: number,
): number {
  const seconds = (endMs - startMs) / 1000;
  if (boost === 1 || settleMs <= 0) return seconds;
  const settleSeconds = settleMs / 1000;
  function accumulatedBoost(timeMs: number): number {
    const progress = clamp(timeMs / settleMs);
    return ((boost - 1) * settleSeconds * (1 - (1 - progress) ** 4)) / 4;
  }
  return seconds + accumulatedBoost(endMs) - accumulatedBoost(startMs);
}
