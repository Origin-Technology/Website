<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { links, products } from "../content.ts";
import { useLocale } from "../locale.ts";
import { navigationLinks } from "./navigation.ts";
import BrandMark from "./BrandMark.vue";
import LanguageSwitch from "./LanguageSwitch.vue";
import SiteButton from "./SiteButton.vue";

const emit = defineEmits<{ close: [] }>();
const { copy } = useLocale();
const navigation = computed(() => navigationLinks(copy.value));
const drawer = ref<HTMLElement | null>(null);
const closeButton = ref<HTMLButtonElement | null>(null);
let previousFocus: HTMLElement | null = null;

function trapFocus(event: KeyboardEvent): void {
  if (event.key === "Escape") emit("close");
  if (event.key !== "Tab") return;
  const controls = [
    ...(drawer.value?.querySelectorAll<HTMLElement>("a, button") ?? []),
  ];
  const first = controls[0];
  const last = controls.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last?.focus();
  }
  if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first?.focus();
  }
}
onMounted(() => {
  previousFocus =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  const app = document.getElementById("app");
  if (app) app.inert = true;
  closeButton.value?.focus();
});
onBeforeUnmount(() => {
  const app = document.getElementById("app");
  if (app) app.inert = false;
  previousFocus?.focus();
});
</script>

<template>
  <div
    id="mobile-navigation"
    ref="drawer"
    role="dialog"
    aria-modal="true"
    :aria-label="copy.nav.main"
    class="origin-mobile-menu"
    data-mobile-nav-drawer
    @keydown="trapFocus"
  >
    <div class="page-container header-row">
      <span @click="emit('close')"><BrandMark /></span>
      <button
        ref="closeButton"
        type="button"
        class="mobile-menu-trigger"
        :aria-label="copy.nav.close"
        @click="emit('close')"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <path d="m4 4 12 12M4 16 16 4" stroke="currentColor" />
        </svg>
      </button>
    </div>
    <nav class="page-container mobile-navigation" :aria-label="copy.nav.main">
      <a
        v-for="item in navigation"
        :key="item.href"
        :href="item.href"
        @click="emit('close')"
        >{{ item.label }}</a
      >
      <div class="section-rule" />
      <div class="mobile-products">
        <a
          v-for="product in products"
          :key="product.id"
          :href="product.href"
          @click="emit('close')"
          >{{ product.name }}</a
        >
      </div>
    </nav>
    <div class="page-container mobile-actions">
      <LanguageSwitch />
      <SiteButton variant="soft" :href="links.support">{{
        copy.nav.contact
      }}</SiteButton>
      <SiteButton :href="links.pass">{{ copy.nav.login }}</SiteButton>
    </div>
  </div>
</template>
