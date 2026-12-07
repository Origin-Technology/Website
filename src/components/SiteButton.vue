<script setup lang="ts">
type ButtonVariant = "solid" | "soft" | "outline";
withDefaults(defineProps<{ href: string; variant?: ButtonVariant }>(), {
  variant: "solid",
});

// Shared utility classes keep button variants consistent.
const baseClasses = [
  "relative isolate shrink-0 items-center",
  "justify-center text-sm font-medium border",
  "transition-[color,background-color,border-color,scale] duration-150 ease-settle active:scale-[0.98]",
  "active:duration-75 motion-reduce:transition-none motion-reduce:active:scale-100 focus:outline-hidden",
  "focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  "disabled:pointer-events-none disabled:opacity-50 *:data-[slot=icon]:shrink-0 *:data-arrow:-mx-0.5",
  "*:data-arrow:last:size-4 *:data-arrow:last:ml-0.5 *:data-arrow:last:mr-0 has-[>[data-arrow]:last-child]:gap-x-0",
  "has-[>[data-arrow]:last-child]:pr-(--btn-arrow-pr) has-[>[data-arrow]:last-child]:*:data-[slot=icon]:not-last:me-(--btn-gap) [&>[data-arrow]:last-child>svg]:size-full [&>[data-arrow]:last-child>svg]:stroke-1",
  "*:data-[slot=icon]:not-data-arrow:size-4 *:data-[slot=icon]:not-data-arrow:bg-(--btn-tile) has-[>[data-slot=icon]:not([data-arrow])]:px-(--btn-tile-pad) gap-x-(--btn-gap)",
  "[--btn-gap:8px] px-[7px] py-[5px] [--btn-tile-pad:7px]",
  "[--btn-arrow-pr:5px] sm:text-sm *:data-[slot=icon]:size-5 sm:*:data-[slot=icon]:size-4",
  "rounded-none",
].join(" ");
const variantClasses: Record<ButtonVariant, string> = {
  solid: [
    "border-transparent bg-(--btn-bg) text-(--btn-text) hover:bg-(--btn-hover)",
    "[--btn-bg:var(--color-primary)] [--btn-hover:var(--color-primary-hover)] [--btn-text:var(--color-on-primary)] [--btn-tile:--alpha(var(--color-on-primary)/20%)]",
    "inline-flex",
  ].join(" "),
  soft: [
    "border-transparent bg-(--btn-bg) text-(--btn-text) hover:bg-(--btn-hover)",
    "[--btn-bg:var(--color-soft)] [--btn-hover:var(--color-soft-hover)] [--btn-text:var(--color-primary)] [--btn-tile:--alpha(var(--color-primary)/10%)]",
  ].join(" "),
  outline: [
    "[--btn-tile:--alpha(var(--color-primary)/10%)] border-border group hover:border-soft-hover",
    "hover:text-primary inline-flex text-secondary",
  ].join(" "),
};
</script>

<template>
  <a
    :href="href"
    :data-fill="variant"
    :class="[baseClasses, variantClasses[variant]]"
  >
    <span
      class="absolute left-1/2 top-1/2 size-[max(100%,2.75rem)] -translate-x-1/2 -translate-y-1/2 pointer-fine:hidden"
      aria-hidden="true"
    />
    <slot />
  </a>
</template>
