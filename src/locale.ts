import {
  computed,
  inject,
  provide,
  ref,
  watch,
  type ComputedRef,
  type InjectionKey,
  type Ref,
} from "vue";
import { messages, type Language, type PageCopy } from "./content.ts";

interface LocaleContext {
  language: Ref<Language>;
  copy: ComputedRef<PageCopy>;
  setLanguage: (language: Language) => void;
}
const localeKey: InjectionKey<LocaleContext> = Symbol("locale");

export function provideLocale(): void {
  let initial: Language = navigator.language.toLowerCase().startsWith("zh")
    ? "zh"
    : "en";
  try {
    const saved = localStorage.getItem("origin-language");
    if (saved === "zh" || saved === "en") initial = saved;
  } catch {
    /* Browser language remains available when storage is disabled. */
  }
  const language = ref<Language>(initial);
  const copy = computed(() => messages[language.value]);

  function setLanguage(next: Language): void {
    language.value = next;
    try {
      localStorage.setItem("origin-language", next);
    } catch {
      /* Keep the current page usable. */
    }
  }
  watch(
    copy,
    (value) => {
      document.documentElement.lang = language.value === "zh" ? "zh-CN" : "en";
      document.title = value.meta.title;
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute("content", value.meta.description);
    },
    { immediate: true },
  );
  provide(localeKey, { language, copy, setLanguage });
}

export function useLocale(): LocaleContext {
  const locale = inject(localeKey);
  if (!locale) throw new Error("The locale provider is missing.");
  return locale;
}
