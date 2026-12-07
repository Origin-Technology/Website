<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import { useLocale } from "../locale.ts";
import { links } from "../content.ts";
import { navigationLinks } from "./navigation.ts";
import BrandMark from "./BrandMark.vue";
import LanguageSwitch from "./LanguageSwitch.vue";
import MobileMenu from "./MobileMenu.vue";
import NavDropdown from "./NavDropdown.vue";
import SiteButton from "./SiteButton.vue";

const { copy } = useLocale();
const navigation = computed(() => navigationLinks(copy.value));
const header = ref<HTMLElement | null>(null);
const productTrigger = ref<HTMLButtonElement | null>(null);
const productsOpen = ref(false);
const mobileOpen = ref(false);
const scrolled = ref(false);
const desktop = matchMedia("(min-width: 1024px)");

function closeMenus(): void {
  productsOpen.value = false;
  mobileOpen.value = false;
}
function updateScroll(): void {
  scrolled.value = window.scrollY > 8;
}
function updateViewport(): void {
  if (desktop.matches) mobileOpen.value = false;
}
function outsideClick(event: PointerEvent): void {
  if (event.target instanceof Node && !header.value?.contains(event.target))
    productsOpen.value = false;
}
function escape(event: KeyboardEvent): void {
  if (event.key === "Escape" && productsOpen.value) {
    productsOpen.value = false;
    productTrigger.value?.focus();
  }
}
async function focusProducts(): Promise<void> {
  productsOpen.value = true;
  await nextTick();
  header.value?.querySelector<HTMLAnchorElement>("#products-panel a")?.focus();
}
watch(mobileOpen, (open) => {
  document.body.style.overflow = open ? "hidden" : "";
});
onMounted(() => {
  window.addEventListener("scroll", updateScroll, { passive: true });
  document.addEventListener("pointerdown", outsideClick);
  document.addEventListener("keydown", escape);
  desktop.addEventListener("change", updateViewport);
  updateScroll();
});
onBeforeUnmount(() => {
  window.removeEventListener("scroll", updateScroll);
  document.removeEventListener("pointerdown", outsideClick);
  document.removeEventListener("keydown", escape);
  desktop.removeEventListener("change", updateViewport);
  document.body.style.overflow = "";
});
</script>

<template>
  <header
    ref="header"
    class="origin-header"
    :class="{ scrolled }"
    data-site-header
  >
    <div class="page-container header-row">
      <BrandMark class="origin-brand-intro" />
      <nav
        class="desktop-navigation"
        :aria-label="copy.nav.main"
        @mouseleave="productsOpen = false"
      >
        <div class="product-navigation">
          <button
            ref="productTrigger"
            type="button"
            :aria-expanded="productsOpen"
            aria-controls="products-panel"
            @mouseenter="productsOpen = true"
            @click="productsOpen = true"
            @keydown.down.prevent="focusProducts"
          >
            {{ copy.nav.products }}
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              :class="{ rotated: productsOpen }"
            >
              <path d="m4 6 4 4 4-4" stroke="currentColor" />
            </svg>
          </button>
          <NavDropdown :open="productsOpen" @close="productsOpen = false" />
        </div>
        <a
          v-for="item in navigation.slice(1)"
          :key="item.href"
          :href="item.href"
          @focus="productsOpen = false"
          >{{ item.label }}</a
        >
      </nav>
      <div class="header-actions">
        <LanguageSwitch />
        <SiteButton
          variant="soft"
          :href="links.support"
          class="header-contact"
          >{{ copy.nav.contact }}</SiteButton
        >
        <SiteButton :href="links.pass" class="header-pass">{{
          copy.nav.login
        }}</SiteButton>
        <button
          class="mobile-menu-trigger"
          type="button"
          :aria-label="copy.nav.menu"
          :aria-expanded="mobileOpen"
          aria-controls="mobile-navigation"
          @click="mobileOpen = true"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <path d="M2 6h16M2 13h16" stroke="currentColor" />
          </svg>
        </button>
      </div>
    </div>
  </header>
  <Teleport to="body">
    <Transition name="mobile-drawer"
      ><MobileMenu v-if="mobileOpen" @close="closeMenus"
    /></Transition>
  </Teleport>
</template>
