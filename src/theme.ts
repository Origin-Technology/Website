import { inject, type InjectionKey, type Ref } from "vue";

export interface ThemeContext {
  dark: Ref<boolean>;
  toggleTheme: () => void;
}

export const themeKey: InjectionKey<ThemeContext> = Symbol("theme");

export function useTheme(): ThemeContext {
  const theme = inject(themeKey);
  if (!theme) throw new Error("The theme provider is missing.");
  return theme;
}
