#!/usr/bin/env python3
"""Private location staged UI QA on only the two dedicated simulators; never edit state JSON.
"""
import argparse,datetime,hashlib,json,plistlib,subprocess,time
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
DEVICES={'se':'7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F','max':'6238E15B-1AA1-4A31-8981-C743DD1F2791'}
p=argparse.ArgumentParser(description=__doc__);p.add_argument('--device',choices=DEVICES,required=True);p.add_argument('--stage',choices=['60','61','62'],required=True);p.add_argument('--xctestrun',type=Path,required=True);p.add_argument('--output',type=Path,required=True);p.add_argument('--resume-observations',type=Path);p.add_argument('--baseline',type=Path,default=Path('/tmp/wemua-private-locations-before'));a=p.parse_args();finalStage=a.stage=='61'
assert a.baseline.stat().st_mode&0o077==0;a.output.mkdir(parents=True,exist_ok=False)
device=DEVICES[a.device];fixture=json.loads((ROOT/'h5/tests/fixtures/platform.json').read_text())['directLocationProductUI'];before=json.loads((a.baseline/(a.device+'.json')).read_text());oldFiles=json.loads((a.baseline/(a.device+'-files.json')).read_text())
actors={r:next(x['id'] for x in before['accounts'] if x['email']==fixture['email'+r]) for r in ['A','B']}
cid=next(c['id'] for c in before['directMessages']['conversations'] if {c['leftUserID'],c['rightUserID']}==set(actors.values()))
def source():return Path(subprocess.check_output(['xcrun','simctl','get_app_container',device,'com.lisBuatoia.WemuanoneBed','data'],text=True).strip())/'Library/Application Support/Wemua'
def state():return json.loads((source()/'wemua-state-v1.json').read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def digest(d):
 own=d.get('directByAccount',{}).get(actors['A'],{});text=own.get('drafts',{}).get(cid,{}).get('text','')
 return {'sessionRole':next((k for k,v in actors.items() if (d.get('session')or{}).get('userID')==v),None),'language':d['wemuaPreferredLanguage'],'selection':own.get('locationSelections',{}).get(cid),'draftLength':len(text),'draftSHA256':hashlib.sha256(text.encode()).hexdigest(),'locationMessages':[m for m in d['directMessages']['messages'] if m.get('kind')=='location' and m['conversationID']==cid]}
initial=state();ownInitial=initial.get('directByAccount',{}).get(actors['A'],{});initialText=ownInitial.get('drafts',{}).get(cid,{}).get('text','')
if a.stage=='62':
 assert a.resume_observations and initial.get('session',{}).get('userID')==actors['A'] and initial['wemuaPreferredLanguage']=='en' and initialText==fixture['draft']
 selected=[json.loads(line)['selection'] for line in a.resume_observations.read_text().splitlines() if json.loads(line).get('selection')]
 assert selected and ownInitial.get('locationSelections',{}).get(cid)==selected[-1],'Only continue the exact observed deliberate QA candidate'
else:
 assert not initial.get('session') and initial['wemuaPreferredLanguage']=='en','Never replace an active session or language'
 assert not ownInitial.get('locationSelections',{}).get(cid),'Do not overwrite an unfinished candidate'
newInitial=[m for m in initial['directMessages']['messages'] if m not in before['directMessages']['messages']]
if a.stage in {'60','61','62'}:
 assert not newInitial,'This send workflow is one-time; reconcile saved messages, never send again'
 assert initialText==('' if a.stage=='60' else fixture['draft']),'Never replace unknown input'
if a.stage=='60':subprocess.check_call(['xcrun','simctl','privacy',device,'reset','location','com.lisBuatoia.WemuanoneBed'])
run=a.xctestrun
names={'60':'test60PrivateLocationSystemDenyManualPointKeepColdOtherAccountAndThaiDiscard','61':'test61PrivateLocationThaiExplicitSendColdReadonlyMapAndRecipientRead','62':'test62PrivateLocationResumeExistingCandidateColdOtherAccountAndThaiDiscard'}
test='WemuaAuthUITests/WemuaH5UITests/'+names[a.stage]
result=Path('/tmp')/('wemua-private-location-ui-'+a.device+'-'+a.output.name+'-'+a.stage+'.xcresult');assert not result.exists();(a.output/'result-path.txt').write_text(str(result)+'\n')
with (a.output/'run.log').open('w') as log,(a.output/'observations.jsonl').open('w') as events:
 proc=subprocess.Popen(['xcodebuild','test-without-building','-xctestrun',str(run),'-destination','id='+device,'-only-testing:'+test,'-parallel-testing-enabled','NO','-resultBundlePath',str(result)],stdout=log,stderr=subprocess.STDOUT);last=None
 while proc.poll() is None:
  try:
   value=digest(state());key=json.dumps(value,sort_keys=True)
   if key!=last:events.write(json.dumps({'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),**value})+'\n');events.flush();last=key
  except (OSError,ValueError,subprocess.CalledProcessError):pass
  time.sleep(.5)
summary=json.loads(subprocess.check_output(['xcrun','xcresulttool','get','test-results','summary','--path',str(result)]));(a.output/'summary.json').write_text(json.dumps(summary,indent=2)+'\n');print(json.dumps({'stage':a.stage,'exit':proc.returncode,'passed':summary['passedTests'],'failed':summary['failedTests'],'total':summary['totalTestCount']}),flush=True)
if proc.returncode or summary['passedTests']!=1 or summary['failedTests'] or summary['totalTestCount']!=1:raise SystemExit(1)
d=state();root=source()
for key in set(before)|set(d):
 if key not in {'directMessages','directByAccount','h5NavigationByAccount'}:assert before.get(key)==d.get(key),'Unrelated business changed: '+key
assert before['directMessages']['conversations']==d['directMessages']['conversations']
assert all(m in d['directMessages']['messages'] for m in before['directMessages']['messages']);added=[m for m in d['directMessages']['messages'] if m not in before['directMessages']['messages']]
assert len(added)==(1 if finalStage else 0)
for owner in set(before.get('directByAccount',{}))|set(d.get('directByAccount',{})):
 old=before.get('directByAccount',{}).get(owner,{});new=d.get('directByAccount',{}).get(owner,{})
 if owner not in actors.values():assert old==new;continue
 for key in set(old)|set(new):
  if key not in {'drafts','locationSelections','readIDs'}:assert old.get(key)==new.get(key)
 for key in ['drafts','locationSelections']:
  for thread in set(old.get(key,{}))|set(new.get(key,{})):
   if owner!=actors['A'] or thread!=cid:assert old.get(key,{}).get(thread)==new.get(key,{}).get(thread)
 for thread in set(old.get('readIDs',{}))|set(new.get('readIDs',{})):
  if thread!=cid:assert old.get('readIDs',{}).get(thread)==new.get('readIDs',{}).get(thread)
  else:assert set(old.get('readIDs',{}).get(thread,[]))<=set(new.get('readIDs',{}).get(thread,[]))
for owner in set(before.get('h5NavigationByAccount',{}))|set(d.get('h5NavigationByAccount',{})):
 if owner not in actors.values():assert before.get('h5NavigationByAccount',{}).get(owner)==d.get('h5NavigationByAccount',{}).get(owner)
own=d['directByAccount'][actors['A']];draft=own.get('drafts',{}).get(cid,{}).get('text','');selection=own.get('locationSelections',{}).get(cid)
assert draft==('' if finalStage else fixture['draft']) and not selection
files={str(p.relative_to(root)):sha(p) for p in root.rglob('*') if p.is_file()}
assert set(files)==set(oldFiles),'Locations must not create owned media or receipts'
assert all(files.get(k)==v for k,v in oldFiles.items() if k!='wemua-state-v1.json'),'Original backup/media/receipt changed'
if finalStage:
 message=added[0];assert set(message)=={'id','conversationID','authorID','kind','location','createdAt'} and message['kind']=='location' and message['authorID']==actors['A'] and message['conversationID']==cid and set(message['location'])=={'latitude','longitude','title','address'} and message['location']['title']=='' and message['location']['address']==''
 observed=[json.loads(line) for line in (a.output/'observations.jsonl').read_text().splitlines()]
 assert any(v.get('selection') and v['selection']['submissionID']==message['id'] and v['selection']['location']==message['location'] for v in observed),'Actual Vue selected point must equal immutable sent point'
 assert message['id'] in d['directByAccount'][actors['B']]['readIDs'].get(cid,[])
assert not d.get('session') and d['wemuaPreferredLanguage']=='en'
audit={'stage':a.stage,'accounts':len(d['accounts']),'roomMessages':len(d['roomChats']['messages']),'privateMessages':len(d['directMessages']['messages']),'newLocationMessages':len(added),'protectedFilesSHA256':files,'unrelatedBusinessAndOtherAccountsPreserved':True,'allOriginalBackupMediaReceiptBytesUnchanged':True,'noNewOwnedMediaOrReceipt':True,'draftTextEmpty':draft=='','loggedOut':True,'language':'en'}
(a.output/'data-check.json').write_text(json.dumps(audit,indent=2)+'\n');print(json.dumps({k:v for k,v in audit.items() if k!='protectedFilesSHA256'}),flush=True)
