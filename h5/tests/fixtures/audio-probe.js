// This fixture is embedded in the test-only platform.json resource. Never ship it in H5.
window.runAudioProbe = async function (mode, source = "./probe.m4a") {
  const result = { mode, success: false };
  const audio = document.createElement("audio");
  audio.preload = "auto";
  audio.volume = 0.05;
  let objectURL;
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  async function until(check, ms = 5000) {
    const end = Date.now() + ms;
    while (!check()) {
      if (audio.error) throw new Error(`media error ${audio.error.code}: ${audio.error.message}`);
      if (Date.now() > end) throw new Error("media condition timed out");
      await delay(25);
    }
  }
  async function play() {
    let timer;
    try {
      await Promise.race([
        audio.play(),
        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("play timed out")), 5000); }),
      ]);
    } finally { clearTimeout(timer); }
  }
  document.body.append(audio);
  try {
    const response = await fetch(source);
    if (!response.ok) throw new Error(`fetch ${response.status}`);
    const blob = await response.blob();
    result.fetchedBytes = blob.size;
    result.mime = blob.type;
    if (mode === "blob") {
      objectURL = URL.createObjectURL(blob);
      audio.src = objectURL;
    } else { audio.src = source; }
    await until(() => Number.isFinite(audio.duration) && audio.duration > 0);
    result.duration = audio.duration;
    await play();
    await until(() => audio.currentTime > 0.1);
    result.progress = audio.currentTime;
    audio.pause();
    const pausedTime = audio.currentTime;
    await delay(150);
    result.paused = audio.paused && Math.abs(audio.currentTime - pausedTime) < 0.08;
    audio.currentTime = 0.4;
    await until(() => !audio.seeking && Math.abs(audio.currentTime - 0.4) < 0.1);
    result.seeked = true;
    await play();
    await until(() => audio.ended);
    result.ended = audio.ended;
    result.success = result.duration > 1 && result.duration < 2 && result.paused && result.seeked && result.ended;
  } catch (error) {
    result.error = String(error);
    result.mediaError = audio.error?.code ?? null;
  } finally {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    audio.remove();
    if (objectURL) URL.revokeObjectURL(objectURL);
    result.cleaned = !audio.isConnected && !audio.getAttribute("src");
  }
  return result;
};
