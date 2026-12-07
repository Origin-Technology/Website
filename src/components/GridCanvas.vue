<script setup lang="ts">
import { useTheme } from "../theme.ts";
import { ref, inject, onMounted, onBeforeUnmount } from "vue";
import { createGridSpans, drawGrid, GridTimeline } from "../animation/grid.ts";

const canvas = ref<HTMLCanvasElement | null>(null);
const { dark } = useTheme();
let stop: (() => void) | undefined;
onMounted(() => {
  const resolvedCanvas = canvas.value;
  const resolvedContext = resolvedCanvas?.getContext("2d");
  if (!resolvedCanvas || !resolvedContext) return;
  const element = resolvedCanvas;
  const context = resolvedContext;
  const timeline = new GridTimeline();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;
  let animation = 0;
  let visible = false;
  let elapsed = 0;
  let previous = 0;
  let dpr = 1;

  function paint() {
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, width, height);
    if (!width || !height) return;
    const arrival = timeline.arrival(reduced);
    const spans = createGridSpans(width, height, elapsed, arrival);
    drawGrid(context, spans, timeline.drift, dark.value);
  }
  function tick(now: number) {
    animation = 0;
    if (!visible || document.hidden || reduced) return;
    const delta = previous ? Math.min(50, now - previous) : 0;
    previous = now;
    elapsed += delta / 1000;
    timeline.step(delta, now);
    paint();
    animation = requestAnimationFrame(tick);
  }
  function resume() {
    if (visible && !animation && !reduced) {
      previous = 0;
      animation = requestAnimationFrame(tick);
    }
  }
  function resize() {
    const box = element.getBoundingClientRect();
    width = Math.round(box.width);
    height = Math.round(box.height);
    dpr = Math.min(devicePixelRatio || 1, 2);
    element.width = width * dpr;
    element.height = height * dpr;
    paint();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(element);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    resume();
  });
  visibilityObserver.observe(element);
  document.addEventListener("visibilitychange", resume);
  stop = () => {
    cancelAnimationFrame(animation);
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    document.removeEventListener("visibilitychange", resume);
  };
});
onBeforeUnmount(() => stop?.());
</script>

<template>
  <canvas ref="canvas" aria-hidden="true" />
</template>
