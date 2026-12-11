#!/usr/bin/env python3
"""Read-only private-AAC dependency audit; never seed/restore/edit app data."""
import argparse,datetime,hashlib,json,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
DEVICES={'se':'7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F','max':'6238E15B-1AA1-4A31-8981-C743DD1F2791'}
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--release-app',type=Path,required=True)
p.add_argument('--baseline',type=Path,default=Path('/tmp/wemua-p4h-direct-voice-before'))
p.add_argument('--output',type=Path,required=True)
a=p.parse_args();assert a.baseline.stat().st_mode&0o077==0;assert not a.output.exists()
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def tree(root):
 assert root.is_dir()
 return {str(p.relative_to(root)):sha(p) for p in root.rglob('*') if p.is_file()}
def container(device,kind):
 return Path(subprocess.check_output(['xcrun','simctl','get_app_container',device,'com.lisBuatoia.WemuanoneBed',kind],text=True).strip())
bundle=tree(a.release_app/'H5');assert bundle==tree(ROOT/'h5/dist')==tree(ROOT/'WemuanoneBed/WemuanoneBed/H5') and len(bundle)==212
transport=json.loads((ROOT/'docs/h5-migration/contracts.json').read_text())['transport'];assert transport['handler']=='wemua' and len(transport['methods'])==17
result={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'scope':'Private AAC dependency only; all actual app business/file bytes preserved, no new product voice message','productionFileCount':len(bundle),'distSyncedOrdinaryReleaseIdentical':True,'productionFilesSHA256':bundle,'ordinaryExecutableSHA256':sha(a.release_app/'WemuanoneBed'),'devices':{}}
for label,device in DEVICES.items():
 root=container(device,'data')/'Library/Application Support/Wemua'
 before=json.loads((a.baseline/(label+'.json')).read_text());after=json.loads((root/'wemua-state-v1.json').read_text())
 assert tree(root)==json.loads((a.baseline/(label+'-files.json')).read_text()),label+': protected file bytes changed'
 assert before==after and after['schemaVersion']==1
 app=container(device,'app');assert tree(app/'H5')==bundle and sha(app/'WemuanoneBed')==result['ordinaryExecutableSHA256']
 result['devices'][label]={'accounts':len(after['accounts']),'roomMessages':len(after['roomChats']['messages']),'directMessages':len(after['directMessages']['messages']),'voiceMessages':sum(m.get('kind')=='voice' for m in after['directMessages']['messages']),'allPrimaryBackupMediaReceiptBytesUnchanged':True,'noBusinessDataMutation':True,'protectedFileCount':len(tree(root)),'loggedOut':not after.get('session'),'language':after['wemuaPreferredLanguage'],'installedResourcesAndExecutableEqualOrdinaryRelease':True}
a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps({k:v for k,v in result.items() if k!='productionFilesSHA256'}))
