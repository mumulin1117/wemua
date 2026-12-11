#!/usr/bin/env python3
"""Read-only audit of the two dedicated map-probe simulators; never exports App JSON."""
import argparse
import datetime
import hashlib
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[2]
DEVICES = {
    "se": "7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F",
    "max": "6238E15B-1AA1-4A31-8981-C743DD1F2791",
}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--baseline-dir", type=Path, default=Path("/tmp/wemua-p4d-platform-before"))
parser.add_argument("--release-app", type=Path, default=Path("/tmp/wemua-p4c-release/Build/Products/Release-iphonesimulator/WemuanoneBed.app"))
parser.add_argument("--output", type=Path, default=ROOT / "docs/verification/p4d-location/platform/bundle-data-check.json")
parser.add_argument("--scope", default="Map capability tests only; no production location methods or UI")
args = parser.parse_args()
baseline = args.baseline_dir.resolve()
assert baseline != ROOT and ROOT not in baseline.parents
assert baseline.stat().st_mode & 0o077 == 0, "Private baseline directory must be protected"

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def tree(path):
    return {str(p.relative_to(path)): digest(p) for p in path.rglob("*") if p.is_file()}

def container(device, kind):
    return Path(subprocess.check_output([
        "xcrun", "simctl", "get_app_container", device,
        "com.lisBuatoia.WemuanoneBed", kind,
    ], text=True).strip())

dist = tree(ROOT / "h5/dist")
synced = tree(ROOT / "WemuanoneBed/WemuanoneBed/H5")
release = tree(args.release_app / "H5")
assert dist == synced == release, "Current H5, synced resources and restored Release must be identical"
result = {
    "checkedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    "scope": args.scope,
    "fileCount": len(dist), "distEqualsSyncedEqualsRelease": True, "devices": {},
}
for name, device in DEVICES.items():
    old_path = baseline / (name + ".json")
    media_path = baseline / (name + "-media.json")
    assert old_path.stat().st_mode & 0o077 == 0
    assert media_path.stat().st_mode & 0o077 == 0
    data_dir = container(device, "data") / "Library/Application Support/Wemua"
    data = json.loads((data_dir / "wemua-state-v1.json").read_text())
    assert data == json.loads(old_path.read_text()), name + ": business data changed"
    media = {p.name: digest(p) for p in (data_dir / "Media").iterdir() if p.is_file()}
    assert media == json.loads(media_path.read_text()), name + ": original media changed"
    installed = container(device, "app")
    assert tree(installed / "H5") == release, name + ": installed H5 mismatch"
    assert digest(installed / "WemuanoneBed") == digest(args.release_app / "WemuanoneBed"), name + ": restore the tested Release executable"
    assert not data.get("session") and data.get("wemuaPreferredLanguage") == "en"
    result["devices"][name] = {
        "completeBusinessJSONUnchanged": True, "allMediaByteIdentical": True,
        "accounts": len(data["accounts"]), "roomMessages": len(data["roomChats"]["messages"]),
        "mediaFileCount": len(media), "schemaVersion": data["schemaVersion"],
        "loggedOut": True, "language": "en",
        "installedH5EqualsRelease": True, "installedExecutableEqualsRelease": True,
    }
args.output.parent.mkdir(parents=True, exist_ok=True)
args.output.write_text(json.dumps(result, indent=2) + "\n")
print(json.dumps(result))
