<script setup lang="ts">
import { products } from "../content.ts";
import { useLocale } from "../locale.ts";
import ProductIcon from "./ProductIcon.vue";
defineProps<{ open: boolean }>();
const emit = defineEmits<{ close: [] }>();
const { language } = useLocale();

function moveFocus(event: KeyboardEvent): void {
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
  if (!(event.currentTarget instanceof HTMLElement)) return;
  const items = [
    ...event.currentTarget.querySelectorAll<HTMLAnchorElement>("a"),
  ];
  const current = items.indexOf(document.activeElement as HTMLAnchorElement);
  const next =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? items.length - 1
        : (current + (event.key === "ArrowDown" ? 1 : -1) + items.length) %
          items.length;
  event.preventDefault();
  items[next]?.focus();
}
</script>

<template>
  <Transition name="nav-panel">
    <div
      v-if="open"
      id="products-panel"
      class="product-dropdown"
      @keydown="moveFocus"
    >
      <a
        v-for="product in products"
        :key="product.id"
        :href="product.href"
        @click="emit('close')"
      >
        <ProductIcon :name="product.icon" />
        <span
          >{{ product.name
          }}<small>{{ product.copy[language].category }}</small></span
        >
      </a>
    </div>
  </Transition>
</template>
