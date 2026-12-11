import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
const here = new URL('./', import.meta.url), path = new URL('platform.json', here);
const built = await build({ configFile: false, root: fileURLToPath(new URL('../../', here)), publicDir: false, logLevel: 'silent',
  build: { write: false, minify: true, target: 'es2022', lib: { entry: fileURLToPath(new URL('location-runtime-probe.ts', here)), name: 'WemuaLocationRuntimeQA', formats: ['iife'] } } });
const output = (Array.isArray(built) ? built[0] : built).output.find(f => f.type === 'chunk');
if (!output) throw new Error('No runtime probe chunk');
const fixture = JSON.parse(fs.readFileSync(path, 'utf8'));
fixture.roomLocationPlatform = { ...JSON.parse(fs.readFileSync(new URL('room-location.json', here), 'utf8')), runtimeJavascript: output.code };
fs.writeFileSync(path, JSON.stringify(fixture, null, 2) + '\n');
console.log('Generated test-only actual BusinessRuntime/Bridge location harness: ' + output.code.length + ' characters');
