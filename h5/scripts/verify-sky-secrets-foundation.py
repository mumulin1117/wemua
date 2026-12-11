#!/usr/bin/env python3
"""Read-only P5-A audit: never restore, seed, log in, or write protected app files."""
import argparse
import datetime
import hashlib
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEVICES = {'se': '7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F', 'max': '6238E15B-1AA1-4A31-8981-C743DD1F2791'}
p = argparse.ArgumentParser(description=__doc__)
p.add_argument('--baseline', type=Path, required=True)
p.add_argument('--output', type=Path, required=True)
p.add_argument('--ordinary-app', type=Path)
p.add_argument('--qa-app', type=Path)
a = p.parse_args()
assert not a.output.exists(), 'Preserve earlier evidence'
sha = lambda f: hashlib.sha256(f.read_bytes()).hexdigest()

def tree(root):
    assert root.is_dir(), root
    return {str(f.relative_to(root)): sha(f) for f in root.rglob('*') if f.is_file()}

def container(device, kind):
    return Path(subprocess.check_output(['xcrun', 'simctl', 'get_app_container', device, 'com.lisBuatoia.WemuanoneBed', kind], text=True).strip())

result = {'checkedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'readOnly': True, 'devices': {}}
for label, device in DEVICES.items():
    baseline = json.loads((a.baseline / (label + '-files.json')).read_text())
    root = container(device, 'data') / 'Library/Application Support/Wemua'
    hashes = tree(root)
    assert hashes == baseline, label + ': actual protected bytes changed'
    doc = json.loads((root / 'wemua-state-v1.json').read_text())
    assert doc['schemaVersion'] == 1 and not doc.get('session') and doc['wemuaPreferredLanguage'] == 'en'
    assert 'skySecretsByAccount' not in doc and 'coinCreditsByAccount' not in doc, 'No product draw/credit initialization in this batch'
    result['devices'][label] = {'accounts': len(doc['accounts']), 'roomMessages': len(doc['roomChats']['messages']), 'directMessages': len(doc['directMessages']['messages']), 'protectedFileCount': len(hashes), 'allProtectedBytesEqualBaseline': True, 'noActualDrawsOrCredits': True, 'loggedOut': True, 'language': 'en', 'protectedFilesSHA256': hashes}
if a.ordinary_app or a.qa_app:
    assert a.ordinary_app and a.qa_app
    payload = tree(ROOT / 'h5/dist')
    assert payload == tree(ROOT / 'WemuanoneBed/WemuanoneBed/H5') == tree(a.ordinary_app / 'H5') == tree(a.qa_app / 'H5')
    executable = sha(a.ordinary_app / 'WemuanoneBed')
    for label, device in DEVICES.items():
        installed = container(device, 'app')
        assert payload == tree(installed / 'H5') and executable == sha(installed / 'WemuanoneBed')
        result['devices'][label]['installedOrdinaryExecutableAndResourcesMatch'] = True
    contract = json.loads((ROOT / 'docs/h5-migration/contracts.json').read_text())
    assert contract['transport']['handler'] == 'wemua' and len(contract['transport']['methods']) == 20
    result.update({'productionFileCount': len(payload), 'productionFilesSHA256': payload, 'ordinaryExecutableSHA256': executable, 'distSyncQAOrdinaryInstalledIdentical': True, 'bridgeMethods': 20, 'schemaVersion': 1})
a.output.parent.mkdir(parents=True, exist_ok=True)
a.output.write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps({'readOnly': True, 'deviceCounts': {k: {x: v[x] for x in ['accounts', 'roomMessages', 'directMessages', 'protectedFileCount', 'allProtectedBytesEqualBaseline']} for k, v in result['devices'].items()}, 'productionFileCount': result.get('productionFileCount')}))
