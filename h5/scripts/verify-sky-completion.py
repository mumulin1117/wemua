#!/usr/bin/env python3
"""Read-only whole-tree and installed-production audit for P5-C. Never restores data."""
import argparse,datetime,hashlib,json,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
DEVICES={'se':'7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F','max':'6238E15B-1AA1-4A31-8981-C743DD1F2791'}
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--device',choices=DEVICES,required=True);p.add_argument('--baseline',type=Path,required=True);p.add_argument('--output',type=Path,required=True);p.add_argument('--ordinary-app',type=Path,required=True);p.add_argument('--qa-app',type=Path,required=True)
a=p.parse_args();assert not a.output.exists()
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def tree(root):
 assert root.is_dir();return {str(p.relative_to(root)):sha(p) for p in root.rglob('*') if p.is_file()}
def container(kind):return Path(subprocess.check_output(['xcrun','simctl','get_app_container',DEVICES[a.device],'com.lisBuatoia.WemuanoneBed',kind],text=True).strip())
protected=container('data')/'Library/Application Support/Wemua'
before=json.loads((a.baseline/(a.device+'-files.json')).read_text());current=tree(protected);assert current==before,'Protected files changed; do not restore them'
doc=json.loads((protected/'wemua-state-v1.json').read_text());old=json.loads((a.baseline/(a.device+'.json')).read_text());assert doc==old and not doc.get('session') and doc['schemaVersion']==1 and doc['wemuaPreferredLanguage']=='en'
payload=tree(ROOT/'h5/dist');assert payload==tree(ROOT/'WemuanoneBed/WemuanoneBed/H5')==tree(a.ordinary_app/'H5')==tree(a.qa_app/'H5')==tree(container('app')/'H5')
assert sha(a.ordinary_app/'WemuanoneBed')==sha(container('app')/'WemuanoneBed')
for item in json.loads((ROOT/'h5/resources/sky-completions.json').read_text()):
 for source,suffix in [('video.mp4','.mp4'),('vapc.json','.json')]:
  assert sha(ROOT/item['source']/source)==sha(container('app')/'H5/sky-completions'/(item['id']+suffix))
contract=json.loads((ROOT/'docs/h5-migration/contracts.json').read_text());assert contract['transport']['handler']=='wemua' and len(contract['transport']['methods'])==20
result={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'readOnly':True,'device':a.device,'entireProtectedTreeByteIdentical':True,'primaryJSONByteIdentical':True,'backupsMediaReceiptsByteIdentical':True,'accounts':len(doc['accounts']),'roomMessages':len(doc['roomChats']['messages']),'directMessages':len(doc['directMessages']['messages']),'protectedFileCount':len(current),'actualNewDraws':0,'actualNewCredits':0,'language':'en','loggedOut':True,'schemaVersion':1,'bridgeMethods':20,'productionFiles':len(payload),'distSyncQAOrdinaryInstalledEqual':True,'installedExecutableMatchesOrdinary':True,'originalFourMoviesAndConfigsByteIdentical':True,'protectedFilesSHA256':current,'productionSHA256':payload}
a.output.write_text(json.dumps(result,indent=2)+'\n');print(a.device,'protected bytes unchanged; original four films; installed ordinary Release and',len(payload),'production files match')
