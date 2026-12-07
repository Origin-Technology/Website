<script setup lang="ts">
import { computed } from "vue";
import { useTheme } from "../theme.ts";
import { useLocale } from "../locale.ts";
import { links, products } from "../content.ts";
import BrandMark from "./BrandMark.vue";
import RaysCanvas from "./RaysCanvas.vue";

const { dark, toggleTheme } = useTheme();
const { copy } = useLocale();
const year = new Date().getFullYear();
const columns = computed(() => [
  {
    title: copy.value.footer.products,
    items: products.map((product) => ({
      label: product.name,
      href: product.href,
    })),
  },
  {
    title: copy.value.footer.explore,
    items: [
      { label: "Origin Network", href: "#network" },
      { label: copy.value.footer.developers, href: "#audiences" },
      { label: copy.value.footer.team, href: "#team" },
    ],
  },
  {
    title: copy.value.footer.start,
    items: [
      { label: "Origin Pass", href: links.pass },
      { label: copy.value.footer.contact, href: links.support },
      { label: copy.value.footer.status, href: links.status },
    ],
  },
]);
</script>

<template>
  <footer class="relative isolate flow-root origin-footer">
    <div class="page-container">
      <div class="contents text-primary">
        <div
          class="footer-art-spacer h-block xl:h-[232px] xl:mt-14 xl:-mb-14 static"
        >
          <RaysCanvas
            kind="footer"
            class="pointer-events-none absolute top-0 block left-0 w-full h-full -z-10 opacity-10 xl:[--swoosh-drop:56px]"
          />
        </div>
      </div>
      <div class="section-rule" />
      <div class="footer-main">
        <div>
          <BrandMark />
          <p class="footer-slogan">{{ copy.footer.slogan }}</p>
          <p class="footer-description">{{ copy.footer.description }}</p>
        </div>
        <div class="footer-columns">
          <div v-for="column in columns" :key="column.title">
            <h2>{{ column.title }}</h2>
            <ul>
              <li v-for="item in column.items" :key="item.href">
                <a :href="item.href">{{ item.label }}</a>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <p class="footer-copyright">
          © 2022–{{ year }} {{ copy.footer.copyright }}
        </p>
        <div class="footer-utilities">
          <a :href="links.support">support@origin.pw</a
          ><a :href="links.status">{{ copy.footer.status }}</a
          ><button
            type="button"
            :aria-label="dark ? copy.footer.light : copy.footer.dark"
            @click="toggleTheme"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="3" stroke="currentColor" />
              <path
                d="M10 1v3M10 16v3M1 10h3M16 10h3M3.6 3.6l2 2M14.4 14.4l2 2M3.6 16.4l2-2M14.4 5.6l2-2"
                stroke="currentColor"
              />
            </svg>
          </button>
        </div>
        <a
          class="footer-registration"
          href="https://beian.miit.gov.cn/"
          target="_blank"
          rel="noopener noreferrer"
          >黑ICP备2026015853号-1</a
        >
      </div>
    </div>
  </footer>
</template>
