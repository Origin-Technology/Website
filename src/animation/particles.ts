import { clamp, lerp } from "./math.ts";

export interface ArtSample {
  x: number;
  y: number;
  pitch: number;
  alpha: number;
  size: number;
}
export interface ArtLine {
  ink: "azure" | "signal";
  samples: ArtSample[];
  phase?: number;
  dropout?: number;
  closed?: boolean;
}
export interface DashStyle {
  length: number;
  gap: number;
  width: number;
  opacity: number;
}
export interface Artwork {
  lines: ArtLine[];
  dot: number;
  dash: { blue: DashStyle; red: DashStyle };
}
export interface ArtworkFile {
  art: Artwork;
  frame: { width: number; height: number };
  placement: { scale: number; x: number; y: number };
  anchor: [number, number];
  fades: { l?: { from: number; to: number } };
}
export interface ArtParticle {
  x: number;
  y: number;
  radius: number;
  size: number;
  ink: ArtLine["ink"];
  alpha: number;
  angle: number;
  pitch: number;
}
interface SampleSegment {
  start: ArtSample;
  end: ArtSample;
  progress: number;
}
interface DistanceEntry {
  length: number;
  count: number;
}

function particleNoise(line: number, dash: number): number {
  const value = 43758.5453 * Math.sin(127.1 * line + 311.7 * dash);
  return value - Math.floor(value);
}

/** Each cursor advances along a polyline as dash distances increase. */
function createSampleCursor(samples: ArtSample[]) {
  let nextIndex = 1;
  let distanceBeforeSegment = 0;
  return (distance: number): SampleSegment | null => {
    while (nextIndex < samples.length) {
      const start = samples[nextIndex - 1];
      const end = samples[nextIndex];
      const length = Math.hypot(end.x - start.x, end.y - start.y);
      if (distance <= distanceBeforeSegment + length) {
        return {
          start,
          end,
          progress: length ? (distance - distanceBeforeSegment) / length : 0,
        };
      }
      distanceBeforeSegment += length;
      nextIndex++;
    }
    return null;
  };
}

function samplePitch(segment: SampleSegment): number {
  return Math.max(
    0.6,
    lerp(segment.start.pitch, segment.end.pitch, segment.progress),
  );
}

function buildDistanceTable(samples: ArtSample[]): DistanceEntry[] {
  const table: DistanceEntry[] = [{ length: 0, count: 0 }];
  for (let index = 1; index < samples.length; index++) {
    const start = samples[index - 1];
    const end = samples[index];
    const length = Math.hypot(end.x - start.x, end.y - start.y);
    table.push({
      length: table[index - 1].length + length,
      count:
        table[index - 1].count +
        length / Math.max(0.6, (start.pitch + end.pitch) / 2),
    });
  }
  return table;
}

function distanceAtDashCount(table: DistanceEntry[], count: number): number {
  let first = 1;
  let last = table.length - 1;
  while (first < last) {
    const middle = (first + last) >> 1;
    if (table[middle].count < count) first = middle + 1;
    else last = middle;
  }
  const start = table[first - 1];
  const end = table[first];
  const progress =
    end.count > start.count
      ? (count - start.count) / (end.count - start.count)
      : 0;
  return lerp(start.length, end.length, progress);
}

/** Sample moving dashes with per-line spacing and seamless loop wrapping. */
export function sampleParticles(
  artwork: Artwork,
  dotSize: number,
  time = 0,
): ArtParticle[] {
  const particles: ArtParticle[] = [];
  const wholeSteps = Math.floor(time);
  const fraction = time - wholeSteps;

  for (const [lineIndex, line] of artwork.lines.entries()) {
    const samples = line.samples;
    const baseCursor = createSampleCursor(samples);
    const movingCursor = createSampleCursor(samples);
    let totalLength = 0;
    for (let index = 1; index < samples.length; index++) {
      totalLength += Math.hypot(
        samples[index].x - samples[index - 1].x,
        samples[index].y - samples[index - 1].y,
      );
    }

    function appendParticle(
      segment: SampleSegment,
      pitch: number,
      opacity: number,
      dashIndex: number,
    ): void {
      if (line.dropout && particleNoise(lineIndex, dashIndex) < line.dropout)
        return;
      const { start, end, progress } = segment;
      const alpha = lerp(start.alpha, end.alpha, progress) * opacity;
      if (alpha <= 0.01) return;
      const size = lerp(start.size, end.size, progress);
      particles.push({
        x: lerp(start.x, end.x, progress),
        y: lerp(start.y, end.y, progress),
        radius: (dotSize * size) / 2,
        size,
        ink: line.ink,
        alpha,
        pitch,
        angle: Math.atan2(end.y - start.y, end.x - start.x),
      });
    }

    if (line.closed && totalLength > 0) {
      const wrappedCursor = createSampleCursor(samples);
      const firstSegment = createSampleCursor(samples)(0)!;
      const uniformPitch = samples.every(
        (sample) => sample.pitch === samples[0].pitch,
      );
      const table = uniformPitch ? null : buildDistanceTable(samples);
      const totalCount = table
        ? table[table.length - 1].count
        : totalLength / samplePitch(firstSegment);
      const dashCount = Math.max(1, Math.round(totalCount));
      const countStep = totalCount / dashCount;
      const distanceStep = totalLength / dashCount;
      const phaseUnit = table ? countStep : distanceStep;
      const phase = table
        ? (line.phase ?? 0) / samplePitch(firstSegment)
        : (line.phase ?? 0);
      const initialOffset = ((phase % phaseUnit) + phaseUnit) % phaseUnit;
      let distance = initialOffset;
      for (let index = 0; index < dashCount; index++) {
        const baseDistance = table
          ? distanceAtDashCount(table, initialOffset + index * countStep)
          : distance;
        const base = baseCursor(baseDistance);
        if (!base) break;
        const pitch =
          samplePitch(base) *
          (table
            ? countStep
            : totalLength / (dashCount * samplePitch(firstSegment)));
        const wraps = baseDistance + fraction * pitch >= totalLength;
        const movedDistance =
          baseDistance + fraction * pitch - (wraps ? totalLength : 0);
        const moved =
          fraction > 0
            ? (wraps ? wrappedCursor : movingCursor)(movedDistance)
            : base;
        const stableIndex =
          (((index - wholeSteps) % dashCount) + dashCount) % dashCount;
        if (moved) appendParticle(moved, pitch, 1, stableIndex);
        distance += pitch;
      }
      continue;
    }

    let distance = line.phase ?? 0;
    let index = 0;
    let leadingPitch: number | null = null;
    if (fraction > 0) {
      const first = createSampleCursor(samples)(distance);
      if (first) {
        leadingPitch = samplePitch(first);
        distance -= leadingPitch;
        index = -1;
      }
    }
    while (true) {
      const base = distance >= 0 ? baseCursor(distance) : null;
      if (distance >= 0 && !base && leadingPitch === null) break;
      const entering = leadingPitch !== null;
      if (leadingPitch === null && !base) break;
      const pitch: number = leadingPitch ?? samplePitch(base!);
      leadingPitch = null;
      const movedDistance = distance + fraction * pitch;
      const leaving = distance + pitch > totalLength;
      const opacity = entering ? fraction : leaving ? 1 - fraction : 1;
      const moved =
        fraction > 0
          ? movingCursor(clamp(movedDistance, 0, totalLength))
          : base;
      if (moved) appendParticle(moved, pitch, opacity, index - wholeSteps);
      index++;
      distance += pitch;
    }
  }
  return particles;
}
