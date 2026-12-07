<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from "vue";
import { useTheme } from "../theme.ts";
import { startRays } from "../animation/rays.ts";
import type { RayKind } from "../animation/heroGeometry.ts";

const props = withDefaults(defineProps<{ kind?: RayKind }>(), { kind: "hero" });
const canvas = ref<HTMLCanvasElement | null>(null);
const { dark } = useTheme();
let stop: (() => void) | undefined;

function mountAnimation(): void {
  stop?.();
  const element = canvas.value;
  const host = element?.parentElement;
  if (!element || !host) return;
  element.style.maskImage =
    props.kind === "hero"
      ? "linear-gradient(black 78%, transparent)"
      : "linear-gradient(to bottom, black calc(var(--band) - var(--swoosh-drop, 0px)), transparent calc(var(--band) - var(--swoosh-drop, 0px) + 48px)), linear-gradient(to right, black 6%, transparent 30%)";
  stop = startRays(element, host, props.kind, dark.value);
}
onMounted(mountAnimation);
watch(dark, () => {
  if (props.kind === "footer") mountAnimation();
});
onBeforeUnmount(() => stop?.());
</script>

<template>
  <canvas ref="canvas" aria-hidden="true" />
</template>
