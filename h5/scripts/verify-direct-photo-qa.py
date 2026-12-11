#!/usr/bin/env python3
"""Read-only dedicated-device byte/bundle audit; never exports private JSON."""
import argparse, datetime, hashlib, json, subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
DEVICES={'se':'7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F','max':'6238E15B-1AA1-4A31-8981-C743DD1F2791'}
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--baseline',type=Path,default=Path('/tmp/wemua-p4h-direct-photos-before'))
parser.add_argument('--release-app',type=Path,required=True)
parser.add_argument('--output',type=Path,required=True)
args=parser.parse_args()
assert args.baseline.stat().st_mode&0o077==0
sha=lambda path:hashlib.sha256(path.read_bytes()).hexdigest()
def tree(path):return {str(p.relative_to(path)):sha(p) for p in path.rglob('*') if p.is_file()}
def container(device,kind):return Path(subprocess.check_output(['xcrun','simctl','get_app_container',device,'com.lisBuatoia.WemuanoneBed',kind],text=True).strip())
release=tree(args.release_app/'H5')
assert release==tree(ROOT/'h5/dist')==tree(ROOT/'WemuanoneBed/WemuanoneBed/H5')
result={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'scope':'Private photo dependency/temporary stores; actual current Vue, unique Bridge and production resource-origin probe; no product Photos/Camera UI opened or actual photo messages/files created','fileCount':len(release),'distEqualsSyncedEqualsRelease':True,'devices':{}}
for name,device in DEVICES.items():
    source=container(device,'data')/'Library/Application Support/Wemua'
    assert tree(source)==json.loads((args.baseline/(name+'-files.json')).read_text()),name+': protected data changed'
    state=json.loads((source/'wemua-state-v1.json').read_text())
    assert not state.get('session') and state['wemuaPreferredLanguage']=='en'
    app=container(device,'app')
    assert tree(app/'H5')==release and sha(app/'WemuanoneBed')==sha(args.release_app/'WemuanoneBed')
    result['devices'][name]={'allProtectedFilesByteIdenticalIncludingJSONBackupMediaCapture':True,'protectedFileCount':len(tree(source)),'accounts':len(state['accounts']),'roomMessages':len(state['roomChats']['messages']),'privateMessages':len(state.get('directMessages',{}).get('messages',[])),'privatePhotoMessages':sum(row.get('kind')=='photo' for row in state.get('directMessages',{}).get('messages',[])),'loggedOut':True,'language':'en','schemaVersion':state['schemaVersion'],'installedH5AndExecutableEqualOrdinaryRelease':True}
args.output.parent.mkdir(parents=True,exist_ok=True)
args.output.write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result))
