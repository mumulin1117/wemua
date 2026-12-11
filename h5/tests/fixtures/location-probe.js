// Capability probe only: real system map pixels and SDK-projected coordinates.
// This file is copied into a temporary test bundle, never the production App.
window.runLocationMapProbe = async function (config) {
  const image = document.querySelector('#map');
  image.src = config.image;
  await image.decode();
  const stage = document.querySelector('#stage');
  stage.style.maxWidth = `${config.width}px`;
  image.style.aspectRatio = `${config.width}/${config.height}`;
  const place = (name, point) => {
    const pin = document.createElement('img');
    pin.src = './map-pin.png';
    pin.alt = `QA projected ${name}`;
    pin.className = 'pin';
    pin.style.left = `${point.x / config.width * 100}%`;
    pin.style.top = `${point.y / config.height * 100}%`;
    stage.append(pin);
    return pin;
  };
  const pin = place('selected coordinate', config.centerPoint);
  const halo = document.createElement('img');
  halo.src = './map-halo.png';
  halo.className = 'halo';
  halo.alt = '';
  halo.style.left = pin.style.left;
  halo.style.top = pin.style.top;
  stage.append(halo);
  await Promise.all([pin.decode(), halo.decode()]);
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const r = image.getBoundingClientRect(), p = pin.getBoundingClientRect(), h = halo.getBoundingClientRect();
  const expected = {
    x: r.left + config.centerPoint.x / config.width * r.width,
    y: r.top + config.centerPoint.y / config.height * r.height,
  };
  const resource = new URL(image.src);
  const sameOrigin = resource.protocol === location.protocol && resource.host === location.host;
  const dataImage = image.src.startsWith('data:image/png;base64,');
  // The exported pin and halo are separate original layers. The 14pt air gap
  // comes from the available fallback annotations, not a claimed full Schema.
  const error = Math.max(
    Math.abs(p.left + p.width / 2 - expected.x),
    Math.abs(p.bottom + 14 - expected.y),
    Math.abs(h.left + h.width / 2 - expected.x),
    Math.abs(h.top + h.height / 2 - expected.y),
  );
  return {
    loaded: image.complete && image.naturalWidth === config.pixelWidth && image.naturalHeight === config.pixelHeight,
    sameOrigin,
    dataImage,
    localImage: sameOrigin || dataImage,
    origin: location.origin,
    naturalSize: [image.naturalWidth, image.naturalHeight],
    renderedSize: [r.width, r.height],
    expectedPoint: expected,
    markerError: error,
    documentWidth: document.documentElement.scrollWidth,
    viewportWidth: innerWidth,
    productionCSP: document.querySelector('meta[http-equiv="Content-Security-Policy"]').content,
  };
};
