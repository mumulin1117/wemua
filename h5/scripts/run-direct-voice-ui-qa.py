#!/usr/bin/env python3
"""Explicit staged UI QA on only the two dedicated simulators; never edit state JSON.

prepare selects a separately gated XCTest operation: native test AAC import,
then actual Vue/unique Bridge editor writes. It is NOT microphone acceptance.
"""
import argparse,datetime,hashlib,json,plistlib,subprocess,time
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
DEVICES={'se':'7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F','max':'6238E15B-1AA1-4A31-8981-C743DD1F2791'}
p=argparse.ArgumentParser(description=__doc__);p.add_argument('--device',choices=DEVICES,required=True);p.add_argument('--stage',choices=['54','prepare','55','56'],required=True);p.add_argument('--xctestrun',type=Path,required=True);p.add_argument('--output',type=Path,required=True);p.add_argument('--baseline',type=Path,default=Path('/tmp/wemua-private-voice-ui-before'));a=p.parse_args();finalStage=a.stage in {'55','56'}
assert a.baseline.stat().st_mode&0o077==0;a.output.mkdir(parents=True,exist_ok=False)
device=DEVICES[a.device];fixture=json.loads((ROOT/'h5/tests/fixtures/platform.json').read_text())['directVoiceProductUI'];before=json.loads((a.baseline/(a.device+'.json')).read_text());oldFiles=json.loads((a.baseline/(a.device+'-files.json')).read_text())
actors={r:next(x['id'] for x in before['accounts'] if x['email']==fixture['email'+r]) for r in ['A','B']}
cid=next(c['id'] for c in before['directMessages']['conversations'] if {c['leftUserID'],c['rightUserID']}==set(actors.values()))
def source():return Path(subprocess.check_output(['xcrun','simctl','get_app_container',device,'com.lisBuatoia.WemuanoneBed','data'],text=True).strip())/'Library/Application Support/Wemua'
def state():return json.loads((source()/'wemua-state-v1.json').read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def digest(d):
 own=d.get('directByAccount',{}).get(actors['A'],{});text=own.get('drafts',{}).get(cid,{}).get('text','')
 return {'sessionRole':next((k for k,v in actors.items() if (d.get('session')or{}).get('userID')==v),None),'language':d['wemuaPreferredLanguage'],'editor':own.get('voiceEditors',{}).get(cid),'selection':own.get('voiceSelections',{}).get(cid),'draftLength':len(text),'draftSHA256':hashlib.sha256(text.encode()).hexdigest(),'voiceMessages':[m for m in d['directMessages']['messages'] if m.get('kind')=='voice' and m['conversationID']==cid]}
run=a.xctestrun
if a.stage=='prepare':
 content=plistlib.loads(run.read_bytes());content['WemuaStoreTests'].setdefault('EnvironmentVariables',{})['WEMUA_ALLOW_ACTUAL_QA_VOICE_PREPARATION']='1'
 run=run.with_name('WemuaPrivateVoiceExplicitPreparation.xctestrun')
 if run.exists():assert plistlib.loads(run.read_bytes())==content,'Do not overwrite a different QA configuration'
 else:run.write_bytes(plistlib.dumps(content))
 test='WemuaStoreTests/WemuaDedicatedQADataOperations/testPreparePrivateVoiceEditorThroughActualVueBridge'
else:test='WemuaAuthUITests/WemuaH5UITests/'+{'54':'test54PrivateVoiceActualRefusalKeepColdOtherAccountAndThaiDiscard','55':'test55PrivateVoiceImportedQAClipPlaybackRealDisguiseThaiSendColdAndRecipientRead','56':'test56PrivateVoiceExistingRecipientScrollPlaybackAndLogoutWithoutSending'}[a.stage]
result=Path('/tmp')/('wemua-private-voice-ui-'+a.device+'-'+a.output.name+'-'+a.stage+'.xcresult');assert not result.exists();(a.output/'result-path.txt').write_text(str(result)+'\n')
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
  if key not in {'drafts','voiceEditors','voiceSelections','readIDs'}:assert old.get(key)==new.get(key)
 for key in ['drafts','voiceEditors','voiceSelections']:
  for thread in set(old.get(key,{}))|set(new.get(key,{})):
   if owner!=actors['A'] or thread!=cid:assert old.get(key,{}).get(thread)==new.get(key,{}).get(thread)
 for thread in set(old.get('readIDs',{}))|set(new.get('readIDs',{})):
  if thread!=cid:assert old.get('readIDs',{}).get(thread)==new.get('readIDs',{}).get(thread)
  else:assert set(old.get('readIDs',{}).get(thread,[]))<=set(new.get('readIDs',{}).get(thread,[]))
for owner in set(before.get('h5NavigationByAccount',{}))|set(d.get('h5NavigationByAccount',{})):
 if owner not in actors.values():assert before.get('h5NavigationByAccount',{}).get(owner)==d.get('h5NavigationByAccount',{}).get(owner)
own=d['directByAccount'][actors['A']];draft=own.get('drafts',{}).get(cid,{}).get('text','');editing=own.get('voiceEditors',{}).get(cid);selection=own.get('voiceSelections',{}).get(cid)
assert draft==('' if finalStage else fixture['draft'])
files={str(p.relative_to(root)):sha(p) for p in root.rglob('*') if p.is_file()};assert all(files.get(k)==v for k,v in oldFiles.items() if k!='wemua-state-v1.json'),'Original backup/media/receipt changed';extra={k:v for k,v in files.items() if k not in oldFiles}
if a.stage=='54':assert not editing and not selection and not extra
elif a.stage=='prepare':
 assert editing and editing['id']==fixture['prepareEditorID'] and editing['editor'].get('rawMediaID') and not selection
 media=editing['editor']['rawMediaID'];assert len(extra)==2 and {Path(k).name for k in extra}=={media+'.m4a',media+'.json'}
 reference={'rawMediaID':media,'editorID':editing['id'],'duration':editing['editor']['rawDuration'],'files':extra};(a.output.parent/'prepared.json').write_text(json.dumps(reference,indent=2)+'\n')
else:
 assert not editing and not selection;message=added[0];assert set(message)=={'id','conversationID','authorID','kind','voice','createdAt'} and message['kind']=='voice' and message['authorID']==actors['A'] and message['conversationID']==cid
 assert set(message['voice'])=={'mediaID','duration','disguise'} and message['voice']['disguise'] is True
 prepared=json.loads((a.output.parent/'prepared.json').read_text());media=message['voice']['mediaID'];assert media!=prepared['rawMediaID']
 assert len(extra)==2 and {Path(k).name for k in extra}=={media+'.m4a',media+'.json'},'Only the selected AAC and sidecar may remain'
 meta=json.loads(next(root.rglob(media+'.json')).read_text());assert meta['ownerID']==actors['A'] and meta['kind']=='audio' and abs(meta['duration']-message['voice']['duration'])<.001
 assert message['id'] in d['directByAccount'][actors['B']]['readIDs'].get(cid,[])
assert not d.get('session') and d['wemuaPreferredLanguage']=='en'
audit={'stage':a.stage,'accounts':len(d['accounts']),'roomMessages':len(d['roomChats']['messages']),'privateMessages':len(d['directMessages']['messages']),'newVoiceMessages':len(added),'extraProtectedFiles':extra,'protectedFilesSHA256':files,'unrelatedBusinessAndOtherAccountsPreserved':True,'allOriginalBackupMediaReceiptBytesUnchanged':True,'draftTextEmpty':draft=='','loggedOut':True,'language':'en','preparationIsFixtureImportNotMicrophone':a.stage=='prepare'}
(a.output/'data-check.json').write_text(json.dumps(audit,indent=2)+'\n');print(json.dumps(audit),flush=True)
