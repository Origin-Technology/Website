<script setup lang="ts">
import { provide, ref } from "vue";
import { themeKey } from "./theme.ts";
import { provideLocale } from "./locale.ts";
import SiteHeader from "./components/SiteHeader.vue";
import HomeContent from "./components/HomeContent.vue";
import SiteFooter from "./components/SiteFooter.vue";

provideLocale();
const dark = ref(true);
try {
  dark.value = localStorage.getItem("origin-theme") !== "light";
} catch {
  /* Default to dark when stored preferences are unavailable. */
}
function applyTheme(): void {
  document.documentElement.classList.toggle("dark", dark.value);
  document.documentElement.style.colorScheme = dark.value ? "dark" : "light";
}
function toggleTheme(): void {
  dark.value = !dark.value;
  try {
    localStorage.setItem("origin-theme", dark.value ? "dark" : "light");
  } catch {
    /* Theme switching still works without storage. */
  }
  applyTheme();
}
applyTheme();
provide(themeKey, { dark, toggleTheme });
</script>

<template>
  <SiteHeader />
  <HomeContent />
  <SiteFooter />
</template>
