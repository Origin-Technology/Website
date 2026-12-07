import { gridNoise, integratedDrift, smoothStep } from "./math.ts";

type GridInk = "blue" | "red";
export interface GridSpan {
  ink: GridInk;
  x: Float32Array;
  y: Float32Array;
  distance: Float32Array;
  alpha: Float32Array;
  presence: Float32Array;
  dashScale: Float32Array;
  seed: number;
  phase: number;
}

export const gridSettings = {
  horizon: 0.2,
  vanishingPoint: 1,
  near: 2,
  depth: 18,
  lens: -3,
  camera: 0.1,
  fade: 0.43,
  tighten: 0.5,
  rows: 60,
  columns: 90,
  spread: 2.8,
  pulse: 0.18,
  pulseWidth: 3,
  blue: { dash: 2, gap: 4, drift: 30, phase: 1 },
  red: { dash: 3, gap: 7, drift: 45, phase: 1 },
} as const;

export class GridTimeline {
  elapsed = 0;
  drift = 0;
  private firstFrame = -1;
  private lastFrame = 0;

  step(deltaMs: number, now: number): void {
    if (this.firstFrame < 0) this.firstFrame = now;
    this.lastFrame = now;
    this.drift += integratedDrift(
      this.elapsed,
      this.elapsed + deltaMs,
      5,
      3000,
    );
    this.elapsed += deltaMs;
  }

  arrival(reducedMotion: boolean): number {
    if (reducedMotion) return 1;
    return smoothStep(
      0,
      1200,
      this.firstFrame < 0 ? 0 : this.lastFrame - this.firstFrame,
    );
  }
}

/** Project the perspective grid into the card's canvas. */
export function createGridSpans(
  width: number,
  height: number,
  elapsed: number,
  arrival = 1,
): GridSpan[] {
  const settings = gridSettings;
  const spans: GridSpan[] = [];
  const focalLength = 2 ** settings.lens;
  const projectDepth = (depth: number) =>
    (depth + focalLength - 1) / focalLength;
  const restoreDepth = (projected: number) =>
    projected * focalLength - (focalLength - 1);
  const farDepth = projectDepth(settings.depth);
  const horizon = settings.horizon * height;
  const vanishingX = settings.vanishingPoint * width;
  const nearHeight = settings.near * height;
  const visibleShare = Math.min(
    1,
    (height - horizon) / Math.max(0.000001, nearHeight - horizon),
  );
  let nextSeed = 0;

  function project(position: number, depth: number): [number, number] {
    return [
      vanishingX + ((position - settings.camera) * width) / projectDepth(depth),
      horizon + (nearHeight - horizon) / projectDepth(depth),
    ];
  }
  function opacity(depth: number): number {
    return (1 / projectDepth(depth)) ** settings.fade;
  }
  function reveal(depth: number): number {
    if (arrival >= 1) return 1;
    const progress =
      (visibleShare - 1 / projectDepth(depth)) /
      Math.max(0.000001, visibleShare - 1 / farDepth);
    return smoothStep(
      1 - 1.35 * Math.max(0, arrival),
      1.35 * -Math.max(0, arrival) + 1.35,
      progress,
    );
  }

  function createSpan(ink: GridInk) {
    const x: number[] = [];
    const y: number[] = [];
    const alpha: number[] = [];
    const presence: number[] = [];
    const pitch: number[] = [];
    return {
      push(
        pointX: number,
        pointY: number,
        pointAlpha: number,
        visibility: number,
        scale: number,
      ): void {
        const inBounds =
          smoothStep(0, 0, pointX) *
          smoothStep(0, 0, width - pointX) *
          smoothStep(0, 0, height - pointY) *
          smoothStep(0, 0, pointY);
        const shown = inBounds * visibility;
        x.push(pointX);
        y.push(pointY);
        alpha.push(Math.min(1, pointAlpha * shown ** 0.6));
        presence.push(shown);
        pitch.push(scale);
      },
      finish(): void {
        if (x.length < 2) return;
        const seed = ++nextSeed;
        const distance = new Float32Array(x.length);
        for (let index = 1; index < x.length; index++) {
          const length = Math.hypot(
            x[index] - x[index - 1],
            y[index] - y[index - 1],
          );
          distance[index] =
            distance[index - 1] +
            (length * (pitch[index] + pitch[index - 1])) / 2;
        }
        spans.push({
          ink,
          x: Float32Array.from(x),
          y: Float32Array.from(y),
          distance,
          alpha: Float32Array.from(alpha),
          presence: Float32Array.from(presence),
          dashScale: Float32Array.from(
            presence,
            (value) => 0.35 + 0.65 * value,
          ),
          seed,
          phase: gridNoise(0, seed + 1.5),
        });
      },
    };
  }

  function vertical(position: number): void {
    const span = createSpan("blue");
    const samples = Math.max(2, Math.ceil((nearHeight - horizon) / 4) + 1);
    for (let index = 0; index < samples; index++) {
      const depth = restoreDepth(
        1 / (1 - (index / (samples - 1)) * (1 - 1 / farDepth)),
      );
      const [x, y] = project(position, depth);
      const visibility =
        1 - smoothStep(0.55 * settings.depth, settings.depth, depth);
      span.push(
        x,
        y,
        opacity(depth) * 0.7,
        visibility * reveal(depth),
        projectDepth(depth) ** settings.tighten,
      );
    }
    span.finish();
  }

  function horizontal(depth: number, ink: GridInk, strength: number): void {
    const span = createSpan(ink);
    const [firstX] = project(-settings.spread / 2, depth);
    const [lastX, y] = project(settings.spread / 2, depth);
    const samples = Math.max(2, Math.ceil(Math.abs(lastX - firstX) / 4) + 1);
    const edgeFade = 0.08 * Math.abs(lastX - firstX);
    for (let index = 0; index < samples; index++) {
      const x = firstX + ((lastX - firstX) * index) / (samples - 1);
      const edges =
        smoothStep(firstX, firstX + edgeFade, x) *
        (1 - smoothStep(lastX - edgeFade, lastX, x));
      const visibility =
        1 - smoothStep(0.55 * settings.depth, settings.depth, depth);
      span.push(
        x,
        y,
        opacity(depth) * strength,
        edges * visibility * reveal(depth),
        projectDepth(depth) ** settings.tighten,
      );
    }
    span.finish();
  }

  const pulseDepth =
    settings.depth -
    ((elapsed * settings.pulse + 0.93) % 1) * (settings.depth - 1);
  const rowStep = (settings.depth - 1) / (settings.rows - 1);
  for (let row = 0; row < settings.rows; row++) {
    const depth = 1 + row * rowStep;
    const active =
      Math.abs(depth - pulseDepth) <
      (settings.pulseWidth * rowStep) / 2 + 0.000001;
    horizontal(depth, active ? "red" : "blue", active ? 2.2 : 0.8);
  }
  for (let column = 0; column < settings.columns; column++) {
    vertical(
      -settings.spread / 2 +
        (column / (settings.columns - 1)) * settings.spread,
    );
  }
  return spans;
}

/** Split projected lines into dashes and batch strokes with equal opacity. */
export function drawGrid(
  context: CanvasRenderingContext2D,
  spans: GridSpan[],
  drift: number,
  dark: boolean,
): void {
  const buckets: Record<GridInk, number[][]> = {
    blue: Array.from({ length: 12 }, () => []),
    red: Array.from({ length: 12 }, () => []),
  };
  for (const span of spans) {
    const style = gridSettings[span.ink];
    const period = Math.max(0.2, style.dash + style.gap);
    const dashLength = Math.max(0.05, style.dash);
    const offset = drift * style.drift + style.phase * span.phase * period;
    for (let index = 1; index < span.x.length; index++) {
      const first = span.distance[index - 1];
      const last = span.distance[index];
      if (last <= first) continue;
      const presence = (span.presence[index - 1] + span.presence[index]) / 2;
      const alpha = (span.alpha[index - 1] + span.alpha[index]) / 2;
      if (alpha < 0.01) continue;
      let dashIndex = Math.floor((first - offset - dashLength) / period) + 1;
      for (; ; dashIndex++) {
        const start = offset + dashIndex * period;
        if (start >= last) break;
        if (presence < 1 && gridNoise(dashIndex, span.seed) > presence)
          continue;
        const end =
          start +
          (dashLength * (span.dashScale[index - 1] + span.dashScale[index])) /
            2;
        if (end <= first) continue;
        const from = (Math.max(start, first) - first) / (last - first);
        const to = (Math.min(end, last) - first) / (last - first);
        const deltaX = span.x[index] - span.x[index - 1];
        const deltaY = span.y[index] - span.y[index - 1];
        buckets[span.ink][Math.min(11, Math.floor(12 * alpha))].push(
          span.x[index - 1] + deltaX * from,
          span.y[index - 1] + deltaY * from,
          span.x[index - 1] + deltaX * to,
          span.y[index - 1] + deltaY * to,
        );
      }
    }
  }
  context.lineWidth = 1;
  context.lineCap = "butt";
  for (const ink of ["blue", "red"] as const) {
    const color =
      ink === "blue"
        ? dark
          ? "72,120,255"
          : "0,85,255"
        : dark
          ? "255,92,84"
          : "255,26,26";
    buckets[ink].forEach((segments, bucket) => {
      if (!segments.length) return;
      const alpha = (bucket + 0.5) / 12;
      context.strokeStyle = `rgba(${color},${(dark ? alpha ** 0.6 : alpha).toFixed(3)})`;
      context.beginPath();
      for (let index = 0; index < segments.length; index += 4) {
        context.moveTo(segments[index], segments[index + 1]);
        context.lineTo(segments[index + 2], segments[index + 3]);
      }
      context.stroke();
    });
  }
}
