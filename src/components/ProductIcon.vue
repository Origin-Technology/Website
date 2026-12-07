<script setup lang="ts">
import type { ProductIcon } from "../content.ts";
defineProps<{ name: ProductIcon }>();
</script>

<template>
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <g v-if="name === 'key'">
      <circle cx="16" cy="8" r="5" />
      <path d="m12.5 11.5-9 9H2v-4l3-3h3v-3l2-2" />
    </g>
    <g v-else-if="name === 'shield'">
      <path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6z" />
      <path d="m8 12 3 3 5-6" />
    </g>
    <g v-else-if="name === 'boxes'">
      <path
        d="m12 2 8 4.5v9L12 20l-8-4.5v-9zM4 6.5l8 4.5 8-4.5M12 11v9M8 4l8 4.5"
      />
    </g>
    <g v-else-if="name === 'radio'">
      <circle cx="12" cy="12" r="2" />
      <path
        d="M7 7a7 7 0 0 0 0 10M17 7a7 7 0 0 1 0 10M4 4a11 11 0 0 0 0 16M20 4a11 11 0 0 1 0 16"
      />
    </g>
    <g v-else>
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4" ry="9" />
      <path d="M3 12h18" />
    </g>
  </svg>
</template>
