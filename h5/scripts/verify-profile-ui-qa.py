#!/usr/bin/env python3
"""Read-only final profile UI audit on the two dedicated Wemua simulators."""
import argparse, datetime, hashlib, json, subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
DEVICES={'se':'7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F','max':'6238E15B-1AA1-4A31-8981-C743DD1F2791'}
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--baseline',type=Path,default=Path('/tmp/wemua-p4f-profile-ui-before'))
p.add_argument('--release-app',type=Path,required=True)
p.add_argument('--output',type=Path,required=True)
a=p.parse_args();assert a.baseline.stat().st_mode&0o077==0
sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
def tree(root):return {str(f.relative_to(root)):sha(f) for f in root.rglob('*') if f.is_file()}
def container(device,kind):return Path(subprocess.check_output(['xcrun','simctl','get_app_container',device,'com.lisBuatoia.WemuanoneBed',kind],text=True).strip())
bundle=tree(a.release_app/'H5')
assert bundle==tree(ROOT/'h5/dist')==tree(ROOT/'WemuanoneBed/WemuanoneBed/H5')
fixture=json.loads((ROOT/'h5/tests/fixtures/platform.json').read_text())
result={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'scope':'Actual profile follow/unfollow and cold launch EN/TH; no actual messages/calls','productionFileCount':len(bundle),'distEqualsSyncedEqualsOrdinaryRelease':True,'devices':{}}
for name,device in DEVICES.items():
    source=container(device,'data')/'Library/Application Support/Wemua'
    before=json.loads((a.baseline/(name+'.json')).read_text());after=json.loads((source/'wemua-state-v1.json').read_text())
    for key in set(before)|set(after):
        if key!='h5NavigationByAccount':assert before.get(key)==after.get(key),name+': business domain changed: '+key
    owner=next(row['id'] for row in before['accounts'] if row['email']==fixture['removalUI']['email'])
    old=before.get('h5NavigationByAccount',{});new=after.get('h5NavigationByAccount',{})
    for uid in set(old)|set(new):
        if uid!=owner:assert old.get(uid)==new.get(uid),name+': other account navigation changed'
    other={k:v for k,v in tree(source).items() if k!='wemua-state-v1.json'}
    assert other==json.loads((a.baseline/(name+'-other-files.json')).read_text())
    assert not after.get('session') and after['wemuaPreferredLanguage']=='en' and after['schemaVersion']==1
    app=container(device,'app');assert tree(app/'H5')==bundle and sha(app/'WemuanoneBed')==sha(a.release_app/'WemuanoneBed')
    result['devices'][name]={'allBusinessDomainsUnchanged':True,'onlyQAAAccountNavigationAllowedToChange':True,'qaNavigationChanged':old.get(owner)!=new.get(owner),'otherAccountNavigationUnchanged':True,'allBackupMediaCaptureFilesByteIdentical':True,'accounts':len(after['accounts']),'roomMessages':len(after['roomChats']['messages']),'mediaFileCount':len(tree(source/'Media')),'captureFileCount':len(tree(source/'Capture')),'schemaVersion':1,'loggedOut':True,'language':'en','installedBundleAndExecutableEqualOrdinaryProductionRelease':True}
a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result))
