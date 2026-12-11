#!/usr/bin/env python3
"""Read-only final bundle and successful staged private-location UI data audit."""
import argparse,datetime,hashlib,json,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
DEVICES={'se':'7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F','max':'6238E15B-1AA1-4A31-8981-C743DD1F2791'}
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--release-app',type=Path,required=True)
p.add_argument('--evidence',type=Path,required=True)
p.add_argument('--output',type=Path,required=True)
p.add_argument('--baseline',type=Path,default=Path('/tmp/wemua-private-locations-before'))
a=p.parse_args();assert not a.output.exists()
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def tree(root):
 assert root.is_dir()
 return {str(p.relative_to(root)):sha(p) for p in root.rglob('*') if p.is_file()}
def container(device,kind):
 return Path(subprocess.check_output(['xcrun','simctl','get_app_container',device,'com.lisBuatoia.WemuanoneBed',kind],text=True).strip())
bundle=tree(a.release_app/'H5')
assert bundle==tree(ROOT/'h5/dist')==tree(ROOT/'WemuanoneBed/WemuanoneBed/H5') and len(bundle)==212
transport=json.loads((ROOT/'docs/h5-migration/contracts.json').read_text())['transport']
assert transport['handler']=='wemua' and len(transport['methods'])==17
result={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'scope':'Private location product UI; exactly one deliberate QA location per dedicated simulator; no owned media created','productionFileCount':len(bundle),'distSyncedOrdinaryReleaseIdentical':True,'productionFilesSHA256':bundle,'ordinaryExecutableSHA256':sha(a.release_app/'WemuanoneBed'),'devices':{}}
for label,device in DEVICES.items():
 audit=json.loads((a.evidence/('native-'+label)/'send/data-check.json').read_text())
 assert audit['stage']=='61' and audit['newLocationMessages']==1 and audit['draftTextEmpty'] and audit['noNewOwnedMediaOrReceipt']
 assert audit['unrelatedBusinessAndOtherAccountsPreserved'] and audit['allOriginalBackupMediaReceiptBytesUnchanged']
 root=container(device,'data')/'Library/Application Support/Wemua'
 assert tree(root)==audit['protectedFilesSHA256'],'Data changed after the successful staged UI audit: '+label
 d=json.loads((root/'wemua-state-v1.json').read_text());before=json.loads((a.baseline/(label+'.json')).read_text());assert d['directMessages']['messages'][:-1]==before['directMessages']['messages'],'Original private message values/order changed'
 assert d['schemaVersion']==1 and not d.get('session') and d['wemuaPreferredLanguage']=='en'
 app=container(device,'app');assert tree(app/'H5')==bundle and sha(app/'WemuanoneBed')==result['ordinaryExecutableSHA256']
 result['devices'][label]={'accounts':len(d['accounts']),'roomMessages':len(d['roomChats']['messages']),'privateMessages':len(d['directMessages']['messages']),'locationMessages':sum(m.get('kind')=='location' for m in d['directMessages']['messages']),'exactlyOneDeliberateQALocationMessage':True,'allOriginalPrivateRowsAndOrderPreserved':True,'allOriginalBackupMediaReceiptBytesUnchanged':True,'allUnrelatedBusinessPreserved':True,'protectedFileCount':len(tree(root)),'finalDataMatchesSuccessfulProductUIAudit':True,'loggedOut':True,'language':'en','installedResourcesAndExecutableEqualOrdinaryRelease':True}
a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps({k:v for k,v in result.items() if k!='productionFilesSHA256'}))
