<script setup lang="ts">
import { useLocale } from "../locale.ts";
const { copy } = useLocale();
</script>

<template>
  <a class="origin-brand" href="#home" :aria-label="copy.nav.home">
    <span class="origin-symbol" aria-hidden="true" />
    <span class="font-product origin-wordmark">ORIGIN</span>
  </a>
</template>
