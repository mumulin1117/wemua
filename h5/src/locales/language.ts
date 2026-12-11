export const languageLabels = {
  en: "English",
  th: "ไทย",
  "zh-Hans": "简体中文",
} as const;

export type Language = keyof typeof languageLabels;

export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && Object.hasOwn(languageLabels, value);
}

export function preferredLanguage(preferences: readonly string[]): Language {
  for (const preference of preferences) {
    const base = preference.toLowerCase().split("-")[0];
    if (base === "en" || base === "th") return base;
    if (base === "zh") return "zh-Hans";
  }
  return "en";
}

export const clockLocale: Record<Language, string> = {
  en: "en-GB",
  th: "th-TH",
  "zh-Hans": "zh-Hans",
};
