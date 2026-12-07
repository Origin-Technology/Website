<script setup lang="ts">
import { ref } from "vue";
import {
  links,
  products,
  networkFeatures,
  team,
  type Localized,
} from "../content.ts";
import { useLocale } from "../locale.ts";
import ArtCanvas from "./ArtCanvas.vue";
import AudienceArtwork from "./AudienceArtwork.vue";
import ProductIcon from "./ProductIcon.vue";
import RaysCanvas from "./RaysCanvas.vue";
import SiteButton from "./SiteButton.vue";

const { copy, language } = useLocale();
const failedAvatars = ref<string[]>([]);
const networkOverview = networkFeatures[0];
const supportingNetworkFeatures = networkFeatures.slice(1);

function displayRole(role: string | Localized<string>): string {
  return typeof role === "string" ? role : role[language.value];
}
</script>

<template>
  <main id="home">
    <!-- The hero canvas extends behind the introductory copy. -->
    <section class="relative pt-24 sm:pt-28" aria-labelledby="hero-title">
      <div class="page-container">
        <p class="text-eyebrow-lead text-sm leading-4 font-medium">
          {{ copy.hero.eyebrow }}
        </p>
        <h1 id="hero-title" class="section-heading mt-2">
          {{ copy.hero.line1 }}<br />{{ copy.hero.line2 }}
        </h1>
        <div class="section-rule hero-rule" />
        <div class="relative">
          <div class="relative h-block sm:h-48 lg:h-block">
            <RaysCanvas
              kind="hero"
              class="pointer-events-none absolute top-0 block left-[calc(50%-50vw)] w-screen xl:w-[calc(50%+50vw)] h-[calc(100%+360px)] sm:h-[calc(100%+376px)] lg:h-[calc(100%+344px)]"
            />
          </div>
          <div class="section-rule relative z-10" />
          <div class="hero-copy">
            <p
              class="font-display text-primary text-lg leading-8 font-normal tracking-normal text-pretty sm:text-xl sm:leading-8 text-strip-block hero-description"
            >
              <span
                class="text-strip [--strip-top:14px] [--strip-bottom:2px] sm:[--strip-top:15px] sm:[--strip-bottom:1px] bg-card text-strip-page"
                ><span class="text-lg leading-8 sm:text-xl sm:leading-8">{{
                  copy.hero.description
                }}</span></span
              >
            </p>
            <div class="hero-actions">
              <SiteButton :href="links.pass">{{
                copy.hero.start
              }}</SiteButton><SiteButton variant="soft" href="#products">{{
                copy.hero.secondary
              }}</SiteButton>
            </div>
            <a class="hero-badge" :href="links.pass"
              ><span>{{ copy.hero.badgeLabel }}</span
              >{{ copy.hero.badge }}</a
            >
          </div>
        </div>
      </div>
    </section>

    <section
      id="products"
      class="products-section"
      aria-labelledby="products-title"
    >
      <div class="page-container">
        <div class="products-heading">
          <p class="section-label">{{ copy.products.eyebrow }}</p>
          <h2 id="products-title" class="section-heading">
            {{ copy.products.title }}
          </h2>
        </div>
        <div class="section-rule" />
        <ul class="product-grid">
          <li
            v-for="product in products"
            :id="`product-${product.id}`"
            :key="product.id"
            class="product-card"
          >
            <p class="product-category">
              <span class="product-icon"
                ><ProductIcon :name="product.icon" /></span
              >{{ product.copy[language].category }}
            </p>
            <h3 class="product-name font-product">{{ product.name }}</h3>
            <p class="product-description">
              {{ product.copy[language].description }}
            </p>
            <SiteButton
              variant="soft"
              :href="product.href"
              :aria-label="`${copy.products.learn} ${product.name}`"
              >{{ copy.products.learn }}</SiteButton
            >
          </li>
        </ul>
      </div>
    </section>

    <section id="network" class="news-section" aria-labelledby="network-title">
      <div class="page-container">
        <div class="section-heading-row">
          <div>
            <p class="section-label">{{ copy.network.eyebrow }}</p>
            <h2 id="network-title" class="section-heading">
              {{ copy.network.title }}
            </h2>
          </div>
          <SiteButton variant="outline" :href="links.network">{{
            copy.network.action
          }}</SiteButton>
        </div>
        <div class="section-rule" />
        <article class="featured-news">
          <div class="featured-news-art" aria-hidden="true">
            <div class="featured-art-small">
              <img
                src="/assets/news-featured.png"
                alt=""
                loading="lazy"
                class="news-poster data-drawn:invisible"
              /><ArtCanvas name="featured-small" />
            </div>
            <div class="featured-art-wide">
              <img
                src="/assets/news-featured-wide.png"
                alt=""
                loading="lazy"
                class="news-poster data-drawn:invisible"
              /><ArtCanvas name="featured-wide" />
            </div>
          </div>
          <div class="featured-news-copy">
            <p class="news-category">
              {{ networkOverview.copy[language].category }}
            </p>
            <h3 class="card-heading">
              <span class="copy-strip">{{
                networkOverview.copy[language].title
              }}</span>
            </h3>
            <p class="featured-summary">
              {{ networkOverview.copy[language].summary }}
            </p>
            <SiteButton variant="soft" :href="networkOverview.href">{{
              networkOverview.copy[language].action
            }}</SiteButton>
          </div>
        </article>
        <div class="news-grid">
          <article
            v-for="(item, index) in supportingNetworkFeatures"
            :key="item.id"
            class="news-card"
          >
            <div class="news-card-art">
              <ArtCanvas :name="`news.card-${index + 1}`" />
            </div>
            <p class="news-category">{{ item.copy[language].category }}</p>
            <h3 class="card-heading">
              <span class="copy-strip">{{ item.copy[language].title }}</span>
            </h3>
            <p class="news-summary">{{ item.copy[language].summary }}</p>
            <SiteButton variant="soft" :href="item.href">{{
              item.copy[language].action
            }}</SiteButton>
          </article>
        </div>
      </div>
    </section>

    <section
      id="audiences"
      class="standard-section"
      aria-labelledby="audiences-title"
    >
      <div class="page-container">
        <p class="section-label">{{ copy.audiences.eyebrow }}</p>
        <h2 id="audiences-title" class="section-heading">
          {{ copy.audiences.title }}
        </h2>
        <div class="section-rule" />
        <div class="audience-grid">
          <article class="audience-card" data-tone="light">
            <AudienceArtwork kind="developer" />
            <h3 class="card-heading">
              <span class="copy-strip">{{ copy.audiences.developer }}</span>
            </h3>
            <p>{{ copy.audiences.developerBody }}</p>
            <SiteButton variant="soft" href="#products">{{
              copy.audiences.developerAction
            }}</SiteButton>
          </article>
          <article class="audience-card audience-enterprise" data-tone="dark">
            <AudienceArtwork kind="enterprise" />
            <h3 class="card-heading">
              <span class="copy-strip">{{ copy.audiences.enterprise }}</span>
            </h3>
            <p>{{ copy.audiences.enterpriseBody }}</p>
            <SiteButton variant="soft" :href="links.support">{{
              copy.audiences.enterpriseAction
            }}</SiteButton>
          </article>
        </div>
      </div>
    </section>

    <section id="team" class="standard-section" aria-labelledby="team-title">
      <div class="page-container">
        <div class="section-heading-row">
          <div>
            <p class="section-label">{{ copy.team.eyebrow }}</p>
            <h2 id="team-title" class="section-heading">
              {{ copy.team.title }}
            </h2>
          </div>
          <p class="section-aside">{{ copy.team.lead }}</p>
        </div>
        <div class="section-rule" />
        <ul class="team-grid">
          <li v-for="member in team" :key="member.github" class="team-card">
            <a
              class="team-profile"
              :href="`https://github.com/${member.github}`"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="`${copy.team.github} ${member.name}`"
            >
              <span class="team-avatar"
                ><span aria-hidden="true">{{ member.initials }}</span
                ><img
                  v-if="member.avatar && !failedAvatars.includes(member.github)"
                  :src="member.avatar"
                  alt=""
                  width="64"
                  height="64"
                  loading="lazy"
                  @error="failedAvatars.push(member.github)"
              /></span>
              <h3 class="card-heading">{{ member.name }}</h3>
            </a>
            <p class="team-role">{{ displayRole(member.role) }}</p>
            <p class="team-intro">{{ member.intro[language] }}</p>
            <a
              class="team-github"
              :href="`https://github.com/${member.github}`"
              target="_blank"
              rel="noopener noreferrer"
              >@{{ member.github }}</a
            >
          </li>
        </ul>
      </div>
    </section>

    <section
      id="get-started"
      class="start-section"
      aria-labelledby="start-title"
    >
      <div class="page-container">
        <h2 id="start-title" class="section-heading">{{ copy.start.title }}</h2>
        <div class="section-rule" />
        <div class="start-grid">
          <div class="start-action">
            <h3 class="card-heading">{{ copy.start.personal }}</h3>
            <SiteButton variant="soft" :href="links.pass">{{
              copy.start.personalAction
            }}</SiteButton>
          </div>
          <div>
            <p class="section-aside">{{ copy.start.personalLabel }}</p>
            <ul class="start-points">
              <li v-for="point in copy.start.personalPoints" :key="point">
                {{ point }}
              </li>
            </ul>
          </div>
        </div>
        <div class="section-rule" />
        <div class="start-grid">
          <div class="start-action">
            <h3 class="card-heading">{{ copy.start.business }}</h3>
            <SiteButton variant="soft" :href="links.support">{{
              copy.start.businessAction
            }}</SiteButton>
          </div>
          <div>
            <p class="section-aside">{{ copy.start.businessLabel }}</p>
            <ul class="start-points">
              <li v-for="point in copy.start.businessPoints" :key="point">
                {{ point }}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>
