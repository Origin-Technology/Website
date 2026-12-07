import { lerp } from "./math.ts";

export type RayKind = "hero" | "footer";
export interface Rectangle {
  left: number;
  top: number;
  width: number;
  height: number;
}
export interface HeroLayout {
  width: number;
  height: number;
  left: number;
  top: number;
  span: number;
  band: number;
  tipX: number;
  end: number;
}
export interface RayFamily {
  color: string;
  lineWidth: number;
  opacity: number;
  layer: number;
  bias: number;
  baselineY: number;
  baselineFrom: number;
  baselineTo: number;
  peak: number;
  sharpness: number;
  minimumGap: number;
  fadeLength: number;
  dashLength: number;
  periodFrom: number;
  periodTo: number;
  flow: number;
}
export interface HeroRay {
  familyIndex: number;
  row: number;
  from: number;
  start: number;
  fade: number;
  period: number;
  phase: number;
  course: (distance: number) => number;
}

export const rayFamilies: readonly RayFamily[] = [
  {
    color: "0, 85, 255",
    lineWidth: 1,
    opacity: 0.4,
    layer: 2,
    bias: 2,
    baselineY: 1.92,
    baselineFrom: 1.86,
    baselineTo: 1.13,
    peak: 0.8,
    sharpness: 2.65,
    minimumGap: 0.1,
    fadeLength: 0.21,
    dashLength: 2,
    periodFrom: 4,
    periodTo: 4,
    flow: 0.5,
  },
  {
    color: "255, 26, 26",
    lineWidth: 1,
    opacity: 0.4,
    layer: 0,
    bias: 1.3,
    baselineY: 1.97,
    baselineFrom: 1.55,
    baselineTo: 0.93,
    peak: 0.48,
    sharpness: 3.4,
    minimumGap: 0.75,
    fadeLength: 0.04,
    dashLength: 3,
    periodFrom: 14,
    periodTo: 20,
    flow: 1,
  },
];

/** Keep the 1232 × 231 artboard centred when the viewport gets narrow. */
export function measureHero(canvas: Rectangle, host: Rectangle): HeroLayout {
  const aspectRatio = 1232 / 231;
  let left = host.left - canvas.left;
  const top = host.top - canvas.top;
  let span = Math.max(1, host.width);
  let band = Math.max(1, host.height);
  if (span < 1232) {
    left += (span - 1232) * 0.5;
    span = 1232;
    band = 231;
  } else {
    band = Math.min(band, span / aspectRatio);
    left += span - band * aspectRatio;
    span = band * aspectRatio;
  }
  return {
    width: Math.max(1, Math.round(canvas.width)),
    height: Math.max(1, Math.round(canvas.height)),
    left,
    top,
    span,
    band,
    tipX: left + span,
    end: 1 + left / span,
  };
}

/** Integrate a beta curve twice to form the bend in each ray. */
function createBendCurve(peak: number, sharpness: number) {
  const exponent = Math.max(2, sharpness);
  const leftPower = 1 + peak * (exponent - 2);
  const rightPower = 1 + (1 - peak) * (exponent - 2);
  const velocities = new Float64Array(513);
  const positions = new Float64Array(513);
  const density = (position: number) =>
    position ** (leftPower - 1) * (1 - position) ** (rightPower - 1);
  for (let index = 1; index <= 512; index++) {
    const previous = (index - 1) / 512;
    const current = index / 512;
    velocities[index] =
      velocities[index - 1] +
      ((density(previous) + density(current)) / 2) * (current - previous);
    positions[index] =
      positions[index - 1] +
      ((velocities[index - 1] + velocities[index]) / 2) * (current - previous);
  }
  const total = positions[512] || 1;
  return {
    slope: velocities[512] / total,
    at(progress: number): number {
      const position = 512 * Math.min(1, Math.max(0, progress));
      const index = Math.min(511, Math.floor(position));
      return (
        lerp(positions[index], positions[index + 1], position - index) / total
      );
    },
  };
}

function seededRandom(seed: number): number {
  let state = (0x9e3779b1 * seed) >>> 0 || 1;
  state ^= state << 13;
  state ^= state >>> 17;
  state ^= state << 5;
  return ((state >>> 0) % 10000) / 10000;
}

/** Reveal widely spaced rows first, then insert intermediate rows as they diverge. */
function assignRowFades(
  rays: HeroRay[],
  layout: HeroLayout,
  family: RayFamily,
): void {
  const priorities = [0, rays.length - 1];
  const intervals: [number, number][] = [[0, rays.length - 1]];
  while (intervals.length) {
    const [first, last] = intervals.shift()!;
    if (last - first < 2) continue;
    const middle = Math.floor((first + last) / 2);
    priorities.push(middle);
    intervals.push([first, middle], [middle, last]);
  }
  const starts = rays.map(() => layout.end + 1);
  const shown = new Set([priorities[0]]);
  starts[priorities[0]] = 0;
  const from = Math.max(0, Math.min(...rays.map((ray) => ray.from)));
  for (let step = 1; step <= 400 && shown.size < rays.length; step++) {
    const distance = lerp(from, layout.end, step / 400);
    for (const row of priorities) {
      if (shown.has(row)) continue;
      let above = row - 1;
      let below = row + 1;
      while (above >= 0 && !shown.has(above)) above--;
      while (below < rays.length && !shown.has(below)) below++;
      const y = rays[row].course(distance) * layout.band;
      const gapAbove =
        above < 0 ||
        Math.abs(y - rays[above].course(distance) * layout.band) >=
          family.minimumGap;
      const gapBelow =
        below >= rays.length ||
        Math.abs(rays[below].course(distance) * layout.band - y) >=
          family.minimumGap;
      if (gapAbove && gapBelow) {
        starts[row] = distance;
        shown.add(row);
      }
    }
  }
  rays.forEach((ray, row) => {
    ray.start = starts[row];
    ray.fade = starts[row] > 0 ? family.fadeLength : 0;
  });
}

export function createHeroRays(layout: HeroLayout, kind: RayKind): HeroRay[] {
  const frame =
    kind === "hero"
      ? { scale: 0.88, x: 0.175, y: -0.1 }
      : { scale: 1.4, x: 0.13, y: 0 };
  return rayFamilies.flatMap((family, familyIndex) => {
    const bend = createBendCurve(family.peak, family.sharpness);
    const from = -(0.86 + frame.x - 1);
    const tipY = 0.14 + frame.y;
    const rise = (family.baselineY - 0.14) * frame.scale;
    const rays = Array.from({ length: 40 }, (_, row): HeroRay => {
      const progress = row / 39;
      const run =
        lerp(family.baselineFrom, family.baselineTo, progress ** family.bias) *
        frame.scale;
      const period = lerp(family.periodFrom, family.periodTo, progress);
      const phase =
        familyIndex === 0
          ? (row % 2) * 2
          : seededRandom(7919 * row + 104729 * familyIndex + 17) * period;
      return {
        familyIndex,
        row,
        from,
        start: 0,
        fade: 0,
        period,
        phase,
        course(distance: number): number {
          const offset = distance - from;
          let bendHeight = 0;
          if (offset > 0)
            bendHeight =
              offset <= run
                ? rise * bend.at(offset / run)
                : rise * (1 + (bend.slope * (offset - run)) / run);
          return tipY - 0.032 + bendHeight;
        },
      };
    });
    assignRowFades(rays, layout, family);
    return rays;
  });
}

export function rayPoint(
  ray: HeroRay,
  layout: HeroLayout,
  distance: number,
): [number, number] {
  return [
    layout.tipX - distance * layout.span,
    layout.top + (0.032 + ray.course(distance)) * layout.band,
  ];
}
