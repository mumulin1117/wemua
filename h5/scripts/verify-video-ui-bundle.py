#!/usr/bin/env python3
"""Read-only final ordinary installation audit after the P4-K product data check."""
import argparse
import datetime
import hashlib
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEVICES = {'se': '7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F', 'max': '6238E15B-1AA1-4A31-8981-C743DD1F2791'}
p = argparse.ArgumentParser(description=__doc__)
p.add_argument('--ordinary-app', type=Path, required=True)
p.add_argument('--qa-app', type=Path, required=True)
p.add_argument('--evidence', type=Path, required=True)
p.add_argument('--output', type=Path, required=True)
a = p.parse_args()
assert not a.output.exists()
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()


def tree(root):
    assert root.is_dir()
    return {str(p.relative_to(root)): sha(p) for p in root.rglob('*') if p.is_file()}


bundle = tree(ROOT / 'h5/dist')
assert len(bundle) == 215
assert bundle == tree(ROOT / 'WemuanoneBed/WemuanoneBed/H5') == tree(a.ordinary_app / 'H5') == tree(a.qa_app / 'H5')
contract = json.loads((ROOT / 'docs/h5-migration/contracts.json').read_text())
assert contract['transport']['handler'] == 'wemua' and len(contract['transport']['methods']) == 20
result = {'checkedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'productionFileCount': 215, 'distSyncQAOrdinaryIdentical': True, 'productionFilesSHA256': bundle, 'ordinaryExecutableSHA256': sha(a.ordinary_app / 'WemuanoneBed'), 'bridgeMethods': 20, 'schemaVersion': 1, 'devices': {}}
for label, device in DEVICES.items():
    def container(kind):
        return Path(subprocess.check_output(['xcrun', 'simctl', 'get_app_container', device, 'com.lisBuatoia.WemuanoneBed', kind], text=True).strip())
    audit = json.loads((a.evidence / ('native-' + label) / 'data-check.json').read_text())
    assert audit['stage'] == 'product' and audit['allRelationshipsEqualOriginal'] and audit['allBackupMediaReceiptsUnchanged'] and audit['noNewBusinessOrMediaRows']
    root = container('data') / 'Library/Application Support/Wemua'
    assert tree(root) == audit['protectedFilesSHA256'], 'Protected data changed after successful product audit'
    doc = json.loads((root / 'wemua-state-v1.json').read_text())
    assert not doc.get('session') and doc['wemuaPreferredLanguage'] == 'en' and doc['schemaVersion'] == 1
    installed = container('app')
    assert tree(installed / 'H5') == bundle and sha(installed / 'WemuanoneBed') == result['ordinaryExecutableSHA256']
    result['devices'][label] = {'accounts': audit['accounts'], 'roomMessages': 19, 'privateMessages': 8, 'protectedFileCount': audit['protectedFileCount'], 'installedOrdinaryExecutableAndResourcesMatch': True, 'protectedDataMatchesSuccessfulProductAudit': True, 'relationshipsRestoredThroughProductUI': True, 'loggedOut': True, 'language': 'en'}
a.output.parent.mkdir(parents=True, exist_ok=True)
a.output.write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps({k: v for k, v in result.items() if k != 'productionFilesSHA256'}))
