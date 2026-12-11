#!/usr/bin/env python3
"""Read-only P4-K platform/product data checks on the dedicated simulators."""
import argparse
import datetime
import hashlib
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEVICES = {'se': '7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F', 'max': '6238E15B-1AA1-4A31-8981-C743DD1F2791'}
p = argparse.ArgumentParser(description=__doc__)
p.add_argument('--device', choices=DEVICES, required=True)
p.add_argument('--stage', choices=['platform', 'product'], required=True)
p.add_argument('--baseline', type=Path, required=True)
p.add_argument('--output', type=Path, required=True)
a = p.parse_args()
assert not a.output.exists(), 'Preserve existing evidence'
label = a.device
base = Path(subprocess.check_output(['xcrun', 'simctl', 'get_app_container', DEVICES[label], 'com.lisBuatoia.WemuanoneBed', 'data'], text=True).strip()) / 'Library/Application Support/Wemua'
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
files = {str(p.relative_to(base)): sha(p) for p in base.rglob('*') if p.is_file()}
before_files = json.loads((a.baseline / (label + '-files.json')).read_text())
before = json.loads((a.baseline / (label + '.json')).read_text())
doc = json.loads((base / 'wemua-state-v1.json').read_text())
assert set(files) == set(before_files), 'No new file, receipt or media permitted'
assert all(v == files[k] for k, v in before_files.items() if k != 'wemua-state-v1.json')
if a.stage == 'platform':
    assert files == before_files
else:
    spec = json.loads((ROOT / 'h5/tests/fixtures/platform.json').read_text())['videoProductUI']
    actors = {next(row['id'] for row in before['accounts'] if row['email'] == spec['email' + actor]) for actor in ['A', 'B']}
    threads = {row['id'] for row in before['directMessages']['conversations'] if {row['leftUserID'], row['rightUserID']} == actors}
    assert len(threads) == 1
    for key in set(doc) | set(before):
        if key not in {'h5NavigationByAccount', 'directByAccount'}:
            assert doc.get(key) == before.get(key), 'Unrelated data changed: ' + key
    for owner in set(before.get('h5NavigationByAccount', {})) | set(doc.get('h5NavigationByAccount', {})):
        if owner not in actors:
            assert before.get('h5NavigationByAccount', {}).get(owner) == doc.get('h5NavigationByAccount', {}).get(owner)
    for owner in set(before.get('directByAccount', {})) | set(doc.get('directByAccount', {})):
        old, new = before.get('directByAccount', {}).get(owner, {}), doc.get('directByAccount', {}).get(owner, {})
        if owner not in actors:
            assert old == new
            continue
        for key in set(old) | set(new):
            if key not in {'drafts', 'readIDs'}:
                assert old.get(key) == new.get(key), 'Other private input changed'
                continue
            for thread in set(old.get(key, {})) | set(new.get(key, {})):
                x, y = old.get(key, {}).get(thread), new.get(key, {}).get(thread)
                if thread not in threads:
                    assert x == y
                elif key == 'drafts':
                    assert (x or {}).get('text', '') == (y or {}).get('text', '')
                else:
                    assert set(x or []) <= set(y or [])
assert not doc.get('session') and doc['wemuaPreferredLanguage'] == 'en' and doc['schemaVersion'] == 1
assert len(doc['accounts']) == (4 if label == 'se' else 6)
assert len(doc['roomChats']['messages']) == 19 and len(doc['directMessages']['messages']) == 8
result = {'checkedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'stage': a.stage, 'device': label, 'accounts': len(doc['accounts']), 'roomMessages': 19, 'privateMessages': 8, 'protectedFileCount': len(files), 'allProtectedBytesUnchanged': files == before_files, 'allBackupMediaReceiptsUnchanged': True, 'allRelationshipsEqualOriginal': doc['community']['follows'] == before['community']['follows'], 'onlyQANavigationAndPermittedPrivateMetadataMayChange': True, 'noNewBusinessOrMediaRows': True, 'language': 'en', 'loggedOut': True, 'protectedFilesSHA256': files}
a.output.parent.mkdir(parents=True, exist_ok=True)
a.output.write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps({k: v for k, v in result.items() if k != 'protectedFilesSHA256'}))
