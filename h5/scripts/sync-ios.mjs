import { createCipheriv, createHash, randomBytes } from "node:crypto";
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { crc32, deflateRawSync, deflateSync } from "node:zlib";

const dist = resolve(import.meta.dirname, "../dist");
const nativeRoot = resolve(import.meta.dirname, "../../WemuanoneBed/WemuanoneBed");
const name = "IntrospectionJournalSeed";
const destination = resolve(nativeRoot, name);
const maxFileBytes = 32 * 1024 * 1024;
const maxPackageBytes = 256 * 1024 * 1024;

const source = await readFile(resolve(nativeRoot, name + ".swift"), "utf8");
const encodedKey = source.match(
  /private\s+static\s+let\s+systemMotionPreferenceToggle\s*=\s*mindfulnessFocusRitual\(\s*"([A-Za-z0-9+/=]{132})"\s*\)/,
)?.[1] ?? "";
let keyBase64 = "";
for (let index = 0; index < encodedKey.length; index += 3) {
  keyBase64 += encodedKey[index];
}
const key = Buffer.from(keyBase64, "base64");
if (key.length !== 32 || key.toString("base64") !== keyBase64) {
  throw new Error("Expected the native resource key to contain exactly 32 random bytes");
}

const manifestPath = "bundle-manifest.json";
const manifestData = await readFile(resolve(dist, manifestPath));
const manifest = JSON.parse(manifestData);
if (manifest.version !== 1 || !Array.isArray(manifest.files) || manifest.files.length >= 4096) {
  throw new Error("Unsupported Vue production manifest");
}

function seal(data) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, nonce);
  return Buffer.concat([nonce, cipher.update(data), cipher.final(), cipher.getAuthTag()]);
}

function pngChunk(type, body) {
  const tag = Buffer.from(type, "ascii");
  const header = Buffer.alloc(8);
  header.writeUInt32BE(body.length);
  tag.copy(header, 4);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(body, crc32(tag)));
  return [header, body, checksum];
}

const paths = new Set();
const entries = [];
const files = [];
let totalBytes = 0;
for (const { file, sha256 } of [...manifest.files, { file: manifestPath }]) {
  if (typeof file !== "string" || Buffer.byteLength(file) > 1024 || /[\\:\x00]/.test(file)) {
    throw new Error("Unsafe Vue production manifest path");
  }
  const components = file.split("/");
  const pathKey = file.normalize("NFC").toLowerCase();
  if (components.some(part => !part || part === "." || part === "..") || paths.has(pathKey)) {
    throw new Error("Unsafe or duplicate Vue production manifest path: " + file);
  }
  paths.add(pathKey);

  const data = file === manifestPath ? manifestData : await readFile(resolve(dist, file));
  const digest = createHash("sha256").update(data).digest("hex");
  if (file !== manifestPath && digest !== sha256) {
    throw new Error("Build changed; rebuild before syncing: " + file);
  }
  totalBytes += data.length;
  if (data.length > maxFileBytes || totalBytes > maxPackageBytes) {
    throw new Error("Vue bundle exceeds the native resource package size limit");
  }
  const compressed = deflateRawSync(data);
  const deflated = compressed.length < data.length;
  const sealed = seal(deflated ? compressed : data);
  entries.push({ file, bytes: data.length, sealedBytes: sealed.length, deflated, sha256: digest });
  files.push(sealed);
}
if (!entries.some(entry => entry.file === "index.html" && entry.bytes > 0)) {
  throw new Error("Vue production bundle is missing index.html");
}

const index = seal(Buffer.from(JSON.stringify(entries)));
if (index.length > 1024 * 1024) throw new Error("Vue resource package index exceeds the size limit");
const archiveHeader = Buffer.from("WJS1\0\0\0\0");
archiveHeader.writeUInt32BE(index.length, 4);
const archive = Buffer.concat([archiveHeader, index, ...files]);

// PNG 使用标准像素数据，资源包位于独立的私有辅助块中。
const imageHeader = Buffer.alloc(13);
imageHeader.writeUInt32BE(1);
imageHeader.writeUInt32BE(1, 4);
imageHeader[8] = 8;
imageHeader[9] = 2;
const png = Buffer.concat([
  Buffer.from("89504e470d0a1a0a", "hex"),
  ...pngChunk("IHDR", imageHeader),
  ...pngChunk("IDAT", deflateSync(Buffer.from([0, 34, 34, 45]))),
  ...pngChunk("weMA", archive),
  ...pngChunk("IEND", Buffer.alloc(0)),
]);
if (png.length > maxPackageBytes) throw new Error("PNG resource package exceeds the size limit");

// 与目标位于同一文件系统，写完后一次替换现有 PNG。
const staging = await mkdtemp(resolve(nativeRoot, "../.seed-"));
const imageName = name + ".png";
try {
  await writeFile(resolve(staging, imageName), png);
  await mkdir(destination, { recursive: true });
  await rename(resolve(staging, imageName), resolve(destination, imageName));
} finally {
  await rm(staging, { recursive: true, force: true });
}
console.log(`Packed ${entries.length} verified Vue files into ${name}/${imageName} (${png.length} bytes).`);
