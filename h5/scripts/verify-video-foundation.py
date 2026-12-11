#!/usr/bin/env python3
"""Read-only local-video platform audit on the two dedicated QA simulators."""
import argparse
import datetime
import hashlib
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEVICES = {'se': '7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F', 'max': '6238E15B-1AA1-4A31-8981-C743DD1F2791'}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--release-app', type=Path, required=True)
parser.add_argument('--qa-app', type=Path, required=True)
parser.add_argument('--baseline', type=Path, required=True)
parser.add_argument('--output', type=Path, required=True)
args = parser.parse_args()
assert not args.output.exists(), 'Preserve existing evidence'


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def tree(root):
    assert root.is_dir()
    return {str(path.relative_to(root)): sha(path) for path in root.rglob('*') if path.is_file()}


def container(device, kind):
    return Path(subprocess.check_output(['xcrun', 'simctl', 'get_app_container', device, 'com.lisBuatoia.WemuanoneBed', kind], text=True).strip())


bundle = tree(args.release_app / 'H5')
assert len(bundle) == 212
assert bundle == tree(ROOT / 'h5/dist') == tree(ROOT / 'WemuanoneBed/WemuanoneBed/H5') == tree(args.qa_app / 'H5')
contract = json.loads((ROOT / 'docs/h5-migration/contracts.json').read_text())
transport = contract['transport']
assert transport['handler'] == 'wemua' and len(transport['methods']) == 20
assert set(contract['localVideoPreviewFoundation']['methods']) == {'video.request', 'video.status', 'video.cancel'}
result = {'checkedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'scope': 'Local-preview platform foundation only; no product call UI or real-camera acceptance', 'bridgeMethods': 20, 'schemaVersion': 1, 'productionFileCount': len(bundle), 'distSyncQAOrdinaryIdentical': True, 'productionFilesSHA256': bundle, 'ordinaryExecutableSHA256': sha(args.release_app / 'WemuanoneBed'), 'devices': {}}
for label, device in DEVICES.items():
    root = container(device, 'data') / 'Library/Application Support/Wemua'
    before = json.loads((args.baseline / (label + '-files.json')).read_text())
    assert tree(root) == before, 'Protected bytes changed: ' + label
    state = json.loads((root / 'wemua-state-v1.json').read_text())
    assert state == json.loads((args.baseline / (label + '.json')).read_text())
    assert state['schemaVersion'] == 1 and not state.get('session') and state['wemuaPreferredLanguage'] == 'en'
    assert len(state['accounts']) == (4 if label == 'se' else 6)
    assert len(state['roomChats']['messages']) == 19 and len(state['directMessages']['messages']) == 8
    installed = container(device, 'app')
    assert tree(installed / 'H5') == bundle
    assert sha(installed / 'WemuanoneBed') == result['ordinaryExecutableSHA256']
    result['devices'][label] = {'accounts': len(state['accounts']), 'roomMessages': 19, 'privateMessages': 8, 'protectedFiles': len(before), 'allProtectedBytesUnchanged': True, 'noNewMediaMessagesReceiptsOrBusinessRows': True, 'loggedOut': True, 'language': 'en', 'installedOrdinaryExecutableAndH5Match': True}
args.output.parent.mkdir(parents=True, exist_ok=True)
args.output.write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps({key: value for key, value in result.items() if key != 'productionFilesSHA256'}))
