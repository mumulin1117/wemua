#!/usr/bin/env python3
"""Read-only audit for current-fix UI. No raw state or credentials enter the public report."""
from pathlib import Path
import argparse,datetime,hashlib,json,os,subprocess
ROOT=Path(__file__).resolve().parents[2];DEVICES={'se':'7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F','max':'6238E15B-1AA1-4A31-8981-C743DD1F2791'}
p=argparse.ArgumentParser(description=__doc__);p.add_argument('device',choices=DEVICES);p.add_argument('--baseline-dir',type=Path,default=Path('/tmp/wemua-p4d-current-before'));p.add_argument('--state-dir',type=Path,default=Path('/tmp/wemua-p4d-current-after'));p.add_argument('--output',type=Path,required=True);a=p.parse_args()
assert a.baseline_dir.stat().st_mode&0o077==0
folder=Path(subprocess.check_output(['xcrun','simctl','get_app_container',DEVICES[a.device],'com.lisBuatoia.WemuanoneBed','data'],text=True).strip())/'Library/Application Support/Wemua'
source=folder/'wemua-state-v1.json';before=json.loads((a.baseline_dir/(a.device+'.json')).read_text());after=json.loads(source.read_text());assert not after.get('session') and after.get('wemuaPreferredLanguage')=='en'
for key in set(before)|set(after):
 if key!='h5NavigationByAccount':assert before.get(key)==after.get(key),'Business domain changed: '+key
qa=json.loads((ROOT/'h5/tests/fixtures/platform.json').read_text());owner=next(x['id'] for x in before['accounts'] if x['email']==qa['removalUI']['email'])
for uid in set(before.get('h5NavigationByAccount',{}))|set(after.get('h5NavigationByAccount',{})):
 if uid!=owner:assert before.get('h5NavigationByAccount',{}).get(uid)==after.get('h5NavigationByAccount',{}).get(uid),'Other account navigation changed'
def check_nav(value):
 if isinstance(value,dict):
  assert not set(value)&{'latitude','longitude','capturedAt','horizontalAccuracy','location'},'Location data leaked into navigation'
  for v in value.values():check_nav(v)
 elif isinstance(value,list):
  for v in value:check_nav(v)
check_nav(after.get('h5NavigationByAccount',{}))
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();media={p.name:sha(p) for p in (folder/'Media').iterdir() if p.is_file()};assert media==json.loads((a.baseline_dir/(a.device+'-media.json')).read_text())
private=a.state_dir.resolve();assert private!=ROOT and ROOT not in private.parents;private.mkdir(mode=0o700,exist_ok=True);assert private.stat().st_mode&0o077==0;dest=private/(a.device+'.json')
if dest.exists():assert json.loads(dest.read_text())==after,'Never overwrite a checkpoint'
else:dest.write_bytes(source.read_bytes());os.chmod(dest,0o600)
r={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'device':a.device,'schemaVersion':after['schemaVersion'],'accounts':len(after['accounts']),'roomMessages':len(after['roomChats']['messages']),'allBusinessDomainsUnchanged':True,'onlyCurrentQANavigationMayDiffer':True,'rawFixNeverSavedToBusinessOrNavigation':True,'allOriginalMediaByteIdentical':True,'mediaFileCount':len(media),'loggedOut':True,'language':'en'};a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_text(json.dumps(r,indent=2)+'\n');print(json.dumps(r))
