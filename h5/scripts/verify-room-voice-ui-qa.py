#!/usr/bin/env python3
"""Read-only audit: dedicated room voice UI accounts, media, capture receipts and final installed production H5."""
import argparse,datetime,hashlib,json,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
DEVICES={'se':'7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F','max':'6238E15B-1AA1-4A31-8981-C743DD1F2791'}
p=argparse.ArgumentParser(description=__doc__);p.add_argument('--baseline-dir',type=Path,default=Path('/tmp/wemua-p4e-ui-before'));p.add_argument('--release-app',type=Path,required=True);p.add_argument('--output',type=Path,required=True);a=p.parse_args()
assert a.baseline_dir.stat().st_mode&0o077==0
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def tree(p):return {str(f.relative_to(p)):sha(f) for f in p.rglob('*') if f.is_file()}
def container(d,kind):return Path(subprocess.check_output(['xcrun','simctl','get_app_container',d,'com.lisBuatoia.WemuanoneBed',kind],text=True).strip())
release=tree(a.release_app/'H5');assert release==tree(ROOT/'h5/dist')==tree(ROOT/'WemuanoneBed/WemuanoneBed/H5')
fixture=json.loads((ROOT/'h5/tests/fixtures/platform.json').read_text())
result={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'scope':'Vue room voice recorder/product UI; temporary fixture capture integration separate from actual system refusal; no actual QA message sent','productionFileCount':len(release),'distEqualsSyncedEqualsRelease':True,'devices':{}}
for name,d in DEVICES.items():
 source=container(d,'data')/'Library/Application Support/Wemua'
 before=json.loads((a.baseline_dir/(name+'.json')).read_text());after=json.loads((source/'wemua-state-v1.json').read_text())
 assert not after.get('session') and after.get('wemuaPreferredLanguage')=='en'
 for key in set(before)|set(after):
  if key!='h5NavigationByAccount':assert before.get(key)==after.get(key),name+': business domain changed: '+key
 owner=next(x['id'] for x in before['accounts'] if x['email']==fixture['removalUI']['email'])
 for uid in set(before.get('h5NavigationByAccount',{}))|set(after.get('h5NavigationByAccount',{})):
  if uid!=owner:assert before.get('h5NavigationByAccount',{}).get(uid)==after.get('h5NavigationByAccount',{}).get(uid),name+': foreign navigation changed'
 def check_nav(o):
  if isinstance(o,dict):
   assert not set(o)&{'voiceEditor','voiceEditors','voiceSelections','rawMediaID','processedMediaID','captureID','processID'},'Private audio leaked into navigation'
   for v in o.values():check_nav(v)
  elif isinstance(o,list):
   for v in o:check_nav(v)
 check_nav(after.get('h5NavigationByAccount',{}))
 media=tree(source/'Media');assert media==json.loads((a.baseline_dir/(name+'-media.json')).read_text())
 capture=tree(source/'Capture');assert capture==json.loads((a.baseline_dir/(name+'-capture.json')).read_text())
 installed=container(d,'app');assert tree(installed/'H5')==release;assert sha(installed/'WemuanoneBed')==sha(a.release_app/'WemuanoneBed')
 result['devices'][name]={'accounts':len(after['accounts']),'roomMessages':len(after['roomChats']['messages']),'mediaFileCount':len(media),'captureReceiptFileCount':len(capture),'allBusinessDomainsUnchanged':True,'onlyCurrentQANavigationMayDiffer':True,'otherAccountNavigationUnchanged':True,'allOriginalMediaByteIdentical':True,'originalCaptureReceiptsUnchanged':True,'noAudioDataInNavigation':True,'schemaVersion':after['schemaVersion'],'loggedOut':True,'language':'en','installedH5AndExecutableEqualProductionRelease':True}
a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result))
