import { readFile, readdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve, relative, basename } from "node:path";
const root = resolve(import.meta.dirname, "../dist");
async function files(dir) {
  return (
    await Promise.all(
      (await readdir(dir, { withFileTypes: true })).map((e) =>
        e.isDirectory() ? files(resolve(dir, e.name)) : [resolve(dir, e.name)],
      ),
    )
  ).flat();
}
// 构建时检查三种语言的字典键和界面引用，保留品牌名例外。
const sourceRoot = resolve(import.meta.dirname, "../src");
const languages = ["en", "th", "zh-Hans"];
const dictionaries = await Promise.all(languages.map(async language =>
  JSON.parse(await readFile(resolve(sourceRoot, "locales", language + ".json"), "utf8")),
));
const [en, , zhHans] = dictionaries;
const keys = Object.keys(en).sort();
const placeholders = value => (value.match(/%[ds@]/g) ?? []).join(",");
for (const [index, dictionary] of dictionaries.entries()) {
  if (JSON.stringify(keys) !== JSON.stringify(Object.keys(dictionary).sort()))
    throw new Error(`Translation keys differ for ${languages[index]}`);
}
for (const key of keys) {
  if (!zhHans[key]?.trim() || placeholders(zhHans[key]) !== placeholders(en[key]))
    throw new Error(`Missing simplified Chinese text or format placeholders for ${key}`);
}
for (const path of await files(sourceRoot)) {
  if (!/\.(vue|ts)$/.test(path)) continue;
  const text = await readFile(path, "utf8");
  for (const match of text.matchAll(/\bt\(\s*(['"])([^'"\n]+)\1\s*[,)]/g)) {
    const key = match[2];
    if (key === "Wemua") continue;
    if (!dictionaries.every(dictionary => typeof dictionary[key] === "string"))
      throw new Error(`Missing UI key ${key}: ${relative(sourceRoot, path)}`);
  }
}
console.log("Locale audit: EN/TH/zh-Hans translation keys and literal UI references verified.");
const manifest = [];
for (const path of await files(root)) {
  if (path.endsWith("/bundle-manifest.json")) continue;
  const data = await readFile(path);
  if (
    /\.(js|css|html|json)$/.test(path) &&
    !path.endsWith("/resource-manifest.json")
  ) {
    const text = data.toString();
    if (
      /lanhuapp\.com|\/Users\/|localhost:|127\.0\.0\.1:/.test(text) ||
      (/987899|wemua@gmail\.com/.test(text) &&
        !/^local-auth-[\w-]+\.json$/.test(basename(path)))
    )
      throw new Error(`Unsafe production reference: ${relative(root, path)}`);
  }
  manifest.push({
    file: relative(root, path),
    sha256: createHash("sha256").update(data).digest("hex"),
  });
}
await writeFile(
  resolve(root, "bundle-manifest.json"),
  JSON.stringify({ version: 1, files: manifest }, null, 2) + "\n",
);
console.log(
  `Production audit: ${manifest.length} local files, no remote design or development references.`,
);
