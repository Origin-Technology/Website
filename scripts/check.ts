import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHeroRays, measureHero } from "../src/animation/heroGeometry.ts";
import { createGridSpans } from "../src/animation/grid.ts";
import {
  sampleParticles,
  type ArtworkFile,
} from "../src/animation/particles.ts";

function close(actual: number, expected: number): void {
  assert.ok(
    Math.abs(actual - expected) < 1e-10,
    `${actual} differs from ${expected}`,
  );
}

for (const width of [360, 390, 768, 1440]) {
  const host = { left: 0, top: 0, width, height: width < 640 ? 231 : 192 };
  const canvas = { ...host, height: host.height + 360 };
  const rays = createHeroRays(measureHero(canvas, host), "hero");
  assert.equal(rays.length, 80);
  close(rays[20].course(0.5), 0.139212134164576);
  close(rays[60].course(0.5), 0.29514729015149643);
  close(rays[60].phase, 15.931061538461538);
  for (const span of createGridSpans(width, 134, 1)) {
    assert.ok(span.x.length > 1);
    assert.ok([...span.x, ...span.y, ...span.alpha].every(Number.isFinite));
  }
}

// Expected particle coordinates at half a dash step.
const expectedParticles = {
  "featured-small": [120.98602090834706, 37.94721171593699, 0.8624706993511807],
  "featured-wide": [127.23824483084579, 37.93052407604066, 0.8589904713447153],
  "news.card-1": [221.38179063561847, 84.5916924140211, 0.885],
  "news.card-2": [142.24960275630133, 63.51488448607274, 0.9],
};
for (const [name, expected] of Object.entries(expectedParticles)) {
  const source = await readFile(
    new URL(`../public/assets/${name}.json`, import.meta.url),
    "utf8",
  );
  const { art } = JSON.parse(source) as ArtworkFile;
  const particle = sampleParticles(art, art.dot, 0.5)[100];
  close(particle.x, expected[0]);
  close(particle.y, expected[1]);
  close(particle.alpha, expected[2]);
  assert.ok(
    sampleParticles(art, art.dot, 100.95).every(
      (point) => Number.isFinite(point.x) && Number.isFinite(point.y),
    ),
  );
}
console.log(
  "Responsive geometry and all four particle animations passed.",
);
