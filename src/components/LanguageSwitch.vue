<script setup lang="ts">
import { useLocale } from "../locale.ts";
const { language, setLanguage } = useLocale();
</script>

<template>
  <div class="language-switch" role="group" aria-label="Language / 语言">
    <button
      type="button"
      lang="zh-CN"
      :aria-pressed="language === 'zh'"
      @click="setLanguage('zh')"
    >
      中
    </button>
    <button
      type="button"
      lang="en"
      :aria-pressed="language === 'en'"
      @click="setLanguage('en')"
    >
      EN
    </button>
  </div>
</template>
