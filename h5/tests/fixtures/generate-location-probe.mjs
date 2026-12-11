import fs from 'node:fs';
import crypto from 'node:crypto';
const here = new URL('./', import.meta.url);
const source = new URL('../../../docs/verification/p4d-location/design/slices/', here);
const image = name => {
  const data = fs.readFileSync(new URL(name, source));
  return { base64: data.toString('base64'), sha256: crypto.createHash('sha256').update(data).digest('hex') };
};
const path = new URL('platform.json', here), fixture = JSON.parse(fs.readFileSync(path, 'utf8'));
fixture.locationProbe = {
  provenance: 'Public arbitrary QA map coordinates only; not device GPS, not business/demo location records',
  deadlineSeconds: 30,
  mapPointWidth: 32768,
  missingImage: 'missing-map-probe.png',
  cases: [
    { id: 'map-alpha', latitude: 37.3349, longitude: -122.0090, width: 375, height: 456 },
    { id: 'map-beta', latitude: 13.7563, longitude: 100.5018, width: 430, height: 456 },
  ],
  assets: { pin: image('map-pin.png'), halo: image('map-halo.png') },
  javascript: fs.readFileSync(new URL('location-probe.js', here), 'utf8'),
  css: `*{box-sizing:border-box}html,body{margin:0;background:#111;color:white}body{padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom);font:14px -apple-system,sans-serif}header{padding:8px;text-align:center}#stage{position:relative;margin:auto;width:100%}#map{display:block;width:100%;height:auto}.pin,.halo{position:absolute;pointer-events:none;object-fit:contain}.pin{width:38px;height:41px;transform:translate(-50%,calc(-100% - 14px));z-index:2}.halo{width:24px;height:24px;transform:translate(-50%,-50%);z-index:1}`,
};
fixture.locationPlatform = {
  contextID: '7D400000-0000-4000-8000-000000000001',
  operationID: '7D400000-0000-4000-8000-000000000002',
  now: 1794546000,
  accuracy: 35,
  query: 'Apple Park',
  broadQuery: 'coffee',
  bridgeHTML: '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><!--PRODUCTION_CSP--><p>Location capability QA · Not a product page</p>',
  provenance: 'Boundary test inputs only. Injected location source is not actual system permission or GPS.',
};
fs.writeFileSync(path, JSON.stringify(fixture, null, 2) + '\n');
