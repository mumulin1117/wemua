"""Regenerate the test-only AAC and HTML payload inside platform.json on macOS."""
import base64
import hashlib
import json
import math
import pathlib
import struct
import subprocess
import tempfile
import wave

root = pathlib.Path(__file__).resolve().parent
with tempfile.TemporaryDirectory(prefix="wemua-audio-fixture-") as directory:
    pcm = pathlib.Path(directory) / "probe.wav"
    encoded = pathlib.Path(directory) / "probe.m4a"
    rate, frames = 24000, 36000
    with wave.open(str(pcm), "wb") as output:
        output.setnchannels(1)
        output.setsampwidth(2)
        output.setframerate(rate)
        output.writeframes(b"".join(
            struct.pack("<h", round(4000 * math.sin(2 * math.pi * 440 * n / rate)
                                   * min(1, n / 480, (frames - n) / 480)))
            for n in range(frames)
        ))
    subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "64000",
                    str(pcm), str(encoded)], check=True)
    data = encoded.read_bytes()
    path = root / "platform.json"
    fixture = json.loads(path.read_text())
    fixture["audioProbe"] = {
        "description": "Test-only 1.5s mono 440Hz AAC, 24kHz, generated from a faded PCM sine using macOS afconvert; not a microphone fixture or production asset.",
        "expectedDuration": 1.5,
        "sourceSHA256": hashlib.sha256(data).hexdigest(),
        "sourceBase64": base64.b64encode(data).decode(),
        "html": (root / "audio-probe.html").read_text(),
        "javascript": (root / "audio-probe.js").read_text(),
    }
    path.write_text(json.dumps(fixture, ensure_ascii=False, indent=2) + "\n")
    print(f"Updated test-only AAC fixture: {len(data)} bytes")
