<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from "vue";
import { sampleParticles, type ArtworkFile } from "../animation/particles.ts";
const props = defineProps({ name: { type: String, required: true } });
const host = ref<HTMLDivElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);
let stop: (() => void) | undefined;
const abort = new AbortController();
onMounted(async () => {
  try {
    const response = await fetch(`/assets/${props.name}.json`, {
      signal: abort.signal,
    });
    if (!response.ok) return;
    const {
      art,
      frame,
      placement,
      anchor,
      fades,
    } = (await response.json()) as ArtworkFile;
    const resolvedCanvas = canvas.value;
    const resolvedContainer = host.value;
    const resolvedContext = resolvedCanvas?.getContext("2d");
    if (!resolvedCanvas || !resolvedContainer || !resolvedContext) return;
    const element = resolvedCanvas;
    const container = resolvedContainer;
    const context = resolvedContext;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pitches = art.lines
      .flatMap((line) => line.samples.map((sample) => sample.pitch))
      .sort((a, b) => a - b);
    const unitPixels = (1200 * placement.scale) / 275;
    const rate = 12 / (pitches[Math.floor(pitches.length / 2)] * unitPixels);
    let animation = 0;
    let previous = 0;
    let elapsed = 0;
    let visible = false;
    let unit = 1;
    const poster = container.parentElement?.querySelector(
      ".data-drawn\\:invisible",
    );

    function paint() {
      const scale = element.width / 275;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.clearRect(0, 0, 275, 144.375);
      const particles = sampleParticles(art, art.dot, elapsed * rate);
      context.lineCap = "square";
      for (const particle of particles) {
        if (
          particle.x < -particle.radius ||
          particle.x > 275 + particle.radius ||
          particle.y < -particle.radius ||
          particle.y > 144.375 + particle.radius
        )
          continue;
        const red = particle.ink === "signal";
        const dash = red ? art.dash.red : art.dash.blue;
        const thickness = dash.width * unit * particle.size;
        const halfLength = Math.max(0, dash.length * unit - thickness) / 2;
        const dx = Math.cos(particle.angle) * halfLength;
        const dy = Math.sin(particle.angle) * halfLength;
        context.strokeStyle = red ? "#ff1a1a" : "#0055ff";
        context.globalAlpha = particle.alpha * dash.opacity;
        context.lineWidth = thickness;
        context.beginPath();
        context.moveTo(particle.x - dx, particle.y - dy);
        context.lineTo(particle.x + dx, particle.y + dy);
        context.stroke();
      }
      context.globalAlpha = 1;
      poster?.setAttribute("data-drawn", "");
    }
    function tick(now: number) {
      animation = 0;
      if (!visible || document.hidden || reduced) return;
      if (previous && now - previous >= 1000 / 60 - 2) {
        elapsed += (now - previous) / 1000;
        previous = now;
        paint();
      } else if (!previous) previous = now;
      animation = requestAnimationFrame(tick);
    }
    function resume() {
      if (visible && !animation && !reduced) {
        previous = 0;
        animation = requestAnimationFrame(tick);
      }
    }
    function resize() {
      const box = container.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const ratio = Math.max(
        box.width / frame.width,
        box.height / frame.height,
      );
      const width = frame.width * ratio;
      const height = frame.height * ratio;
      const artWidth = 1200 * placement.scale * ratio;
      const artHeight = 630 * placement.scale * ratio;
      const left = (box.width - width) * anchor[0];
      const top = (box.height - height) * anchor[1];
      Object.assign(element.style, {
        width: `${artWidth}px`,
        height: `${artHeight}px`,
        left: `${left + placement.x * ratio}px`,
        top: `${top + placement.y * ratio}px`,
      });
      unit = 275 / artWidth;
      const pixels = Math.min(
        4096,
        Math.round(artWidth * Math.min(devicePixelRatio || 1, 2)),
      );
      element.width = pixels;
      element.height = Math.round((pixels * 630) / 1200);
      paint();
    }
    if (fades.l) {
      container.style.maskImage = `linear-gradient(to left, black ${fades.l.from * 100}%, transparent ${fades.l.to * 100}%)`;
    }
    const resizeObserver = new ResizeObserver(resize);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    resizeObserver.observe(container);
    visibilityObserver.observe(container);
    document.addEventListener("visibilitychange", resume);
    stop = () => {
      cancelAnimationFrame(animation);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange", resume);
      poster?.removeAttribute("data-drawn");
    };
  } catch (error) {
    if (!(error instanceof DOMException && error.name === "AbortError"))
      console.error("Artwork could not load", error);
  }
});
onBeforeUnmount(() => {
  abort.abort();
  stop?.();
});
</script>

<template>
  <div
    ref="host"
    class="pointer-events-none absolute inset-0 overflow-hidden"
    aria-hidden="true"
  >
    <canvas ref="canvas" class="absolute block" />
  </div>
</template>
