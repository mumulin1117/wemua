#!/usr/bin/env python3
"""Read-only final artifact/data audit on the two dedicated photo QA simulators.

Does not install, launch, clear, seed, restore or edit app data. Delegates the
business/file audit to the same stage runner rather than duplicating its rules.
"""
import argparse, datetime, hashlib, json, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEVICES = {'se': '7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F',
           'max': '6238E15B-1AA1-4A31-8981-C743DD1F2791'}
p = argparse.ArgumentParser(description=__doc__)
p.add_argument('--release-app', type=Path, required=True)
p.add_argument('--baseline', type=Path, default=Path('/tmp/wemua-p4h-photo-ui-before'))
p.add_argument('--evidence', type=Path, default=ROOT/'docs/verification/p4h-direct-photos/ui')
p.add_argument('--run-name', required=True)
a = p.parse_args()
assert a.run_name and Path(a.run_name).name == a.run_name
out = a.evidence/(a.run_name+'-bundle-data.json')
assert not out.exists(), 'Keep previous evidence immutable'

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def tree(root):
    assert root.is_dir()
    return {str(f.relative_to(root)): sha(f) for f in root.rglob('*') if f.is_file()}

def container(device, kind):
    return Path(subprocess.check_output(['xcrun', 'simctl', 'get_app_container', device,
                'com.lisBuatoia.WemuanoneBed', kind], text=True).strip())

bundle = tree(a.release_app/'H5')
assert len(bundle) == 212
assert bundle == tree(ROOT/'h5/dist') == tree(ROOT/'WemuanoneBed/WemuanoneBed/H5')
transport = json.loads((ROOT/'docs/h5-migration/contracts.json').read_text())['transport']
assert transport['handler'] == 'wemua' and len(transport['methods']) == 17
result = {'checkedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(),
          'scope': 'Private photo UI, one deliberate saved photo per dedicated simulator; no extra send',
          'productionFiles': len(bundle), 'distSyncedOrdinaryReleaseIdentical': True,
          'productionFileSHA256': bundle, 'ordinaryReleaseExecutableSHA256': sha(a.release_app/'WemuanoneBed'),
          'schemaVersion': 1, 'bridgeMethodCountUnchanged': 17, 'devices': {}}
for label, device in DEVICES.items():
    audit_dir = a.evidence/('native-'+label)/a.run_name
    subprocess.run([sys.executable, str(ROOT/'h5/scripts/run-direct-photo-ui-qa.py'),
                    '--device', label, '--xctestrun', 'unused-in-audit-only',
                    '--baseline', str(a.baseline), '--output', str(audit_dir),
                    '--audit-only', '52'], check=True, capture_output=True, text=True)
    checked = json.loads((audit_dir/'stage52-data-check.json').read_text())
    app = container(device, 'app')
    assert tree(app/'H5') == bundle
    assert sha(app/'WemuanoneBed') == result['ordinaryReleaseExecutableSHA256']
    checked['installedH5AndExecutableEqualOrdinaryRelease'] = True
    result['devices'][label] = checked
out.write_text(json.dumps(result, indent=2)+'\n')
print(json.dumps({k: v for k, v in result.items() if k != 'productionFileSHA256'}))
