import zhHans from "./zh-Hans-catalog.json" with { type: "json" };

const catalog: Readonly<Record<string, string>> = zhHans;

// 只在界面用语和内置目录中查译文，保存的动态和消息仍按原文展示。
export function simplifiedChinese(source: string): string {
  return Object.hasOwn(catalog, source) ? catalog[source]! : "";
}
