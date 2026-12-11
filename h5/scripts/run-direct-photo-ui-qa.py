#!/usr/bin/env python3
"""Run private-photo UI stages only on the two dedicated QA simulators.
Read-only audit of protected state; never restore, seed, clear, or edit app data.
"""
import argparse,datetime,hashlib,json,subprocess,time
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
DEVICES={'se':'7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F','max':'6238E15B-1AA1-4A31-8981-C743DD1F2791'}
STAGES={49:'test49DirectPhotosActualCancelCameraCandidateColdAndOtherAccountIsolation',50:'test50DirectPhotoThaiConfirmSendViewerColdDraftAndRecipientRead',51:'test51DirectPhotoNewCandidateDiscardDoesNotDeleteSavedAttachment',52:'test52DirectPhotoFinalBundleTrayColorsEnglishThaiViewerAndRecipientNoNewSend',53:'test53DirectPhotoSRGBTrayAndSavedImageWithExplicitLoadFailureRetry'}
p=argparse.ArgumentParser(description=__doc__);p.add_argument('--device',choices=DEVICES,required=True);p.add_argument('--xctestrun',type=Path,required=True);p.add_argument('--output',type=Path,required=True);p.add_argument('--baseline',type=Path,default=Path('/tmp/wemua-p4h-photo-ui-before'));p.add_argument('--audit-only',type=int,choices=STAGES);p.add_argument('--stage',type=int,choices=STAGES,action='append');a=p.parse_args()
assert a.baseline.stat().st_mode&0o077==0
a.output.mkdir(parents=True,exist_ok=False)
device=DEVICES[a.device];source=Path(subprocess.check_output(['xcrun','simctl','get_app_container',device,'com.lisBuatoia.WemuanoneBed','data'],text=True).strip())/'Library/Application Support/Wemua'
fixture=json.loads((ROOT/'h5/tests/fixtures/platform.json').read_text())['directPhotoProductUI'];before=json.loads((a.baseline/(a.device+'.json')).read_text());oldHashes=json.loads((a.baseline/(a.device+'-files.json')).read_text())
actors={role:next(u['id'] for u in before['accounts'] if u['email']==fixture['email'+role]) for role in ['A','B']}
cid=next(c['id'] for c in before['directMessages']['conversations'] if {c['leftUserID'],c['rightUserID']}==set(actors.values()))
def refresh():
 global source
 source=Path(subprocess.check_output(['xcrun','simctl','get_app_container',device,'com.lisBuatoia.WemuanoneBed','data'],text=True).strip())/'Library/Application Support/Wemua'
def state():return json.loads((source/'wemua-state-v1.json').read_text())
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def files():return {str(f.relative_to(source)):sha(f) for f in source.rglob('*') if f.is_file()}
def digest(d):
 private=d.get('directByAccount',{}).get(actors['A'],{});text=private.get('drafts',{}).get(cid,{}).get('text','')
 return {'sessionRole':next((k for k,v in actors.items() if v==(d.get('session') or {}).get('userID')),None),'language':d['wemuaPreferredLanguage'],'candidate':private.get('photoSelections',{}).get(cid),'draftLength':len(text),'draftSHA256':hashlib.sha256(text.encode()).hexdigest(),'photos':[m for m in d['directMessages']['messages'] if m.get('kind')=='photo' and m['conversationID']==cid]}
def audit(stage,d):
 for key in set(before)|set(d):
  if key=='moodRecords' and (a.output.parent.parent/'mood-order-compatibility.json').exists():
   checkpoint=json.loads((a.output.parent.parent/'mood-order-compatibility.json').read_text())[a.device];value=d[key]
   assert sorted(before[key],key=lambda r:r['id'])==sorted(value,key=lambda r:r['id']),'Weather row content changed'
   assert hashlib.sha256(json.dumps(value,sort_keys=True,separators=(',',':')).encode()).hexdigest()==checkpoint['postFirstRunOrderedSHA256'],'Weather order changed again after compatibility fix'
  elif key not in {'directMessages','directByAccount','h5NavigationByAccount'}:assert before.get(key)==d.get(key),'Unrelated business changed: '+key
 for owner in set(before.get('h5NavigationByAccount',{}))|set(d.get('h5NavigationByAccount',{})):
  if owner not in actors.values():assert before.get('h5NavigationByAccount',{}).get(owner)==d.get('h5NavigationByAccount',{}).get(owner)
 old=before['directMessages'];new=d['directMessages'];assert old['conversations']==new['conversations']
 assert all(m in new['messages'] for m in old['messages'])
 added=[m for m in new['messages'] if m not in old['messages']]
 assert len(added)==(0 if stage==49 else 1)
 for owner in set(before.get('directByAccount',{}))|set(d.get('directByAccount',{})):
  previous=before.get('directByAccount',{}).get(owner,{});current=d.get('directByAccount',{}).get(owner,{})
  if owner not in actors.values():assert previous==current;continue
  assert previous.get('dismissedPrompts',[])==current.get('dismissedPrompts',[])
  for key in set(previous.get('drafts',{}))|set(current.get('drafts',{})):
   if owner!=actors['A'] or key!=cid:assert current.get('drafts',{}).get(key)==previous.get('drafts',{}).get(key)
  for key,value in previous.get('readIDs',{}).items():assert set(value)<=set(current.get('readIDs',{}).get(key,[]))
  for key in set(previous.get('photoSelections',{}))|set(current.get('photoSelections',{})):
   if owner!=actors['A'] or key!=cid:assert previous.get('photoSelections',{}).get(key)==current.get('photoSelections',{}).get(key)
  for key in set(previous.get('readIDs',{}))|set(current.get('readIDs',{})):
   if owner!=actors['B'] or key!=cid:assert previous.get('readIDs',{}).get(key)==current.get('readIDs',{}).get(key)
 current=d['directByAccount'][actors['A']];candidate=current.get('photoSelections',{}).get(cid);text=current.get('drafts',{}).get(cid,{}).get('text','')
 if stage==49:assert candidate and candidate.get('mediaID') and text==fixture['draft'];media=candidate['mediaID']
 else:
  assert candidate is None and text==''
  row=added[0];assert row['authorID']==actors['A'] and row['conversationID']==cid and row['kind']=='photo' and len(row['photoMediaIDs'])==1 and set(row)=={'id','conversationID','authorID','kind','photoMediaIDs','createdAt'};media=row['photoMediaIDs'][0]
  phase=a.output.parent/'phase49-reference.json'
  if phase.exists():
   chosen=json.loads(phase.read_text());assert row['id']==chosen['mediaOperationID'] and media==chosen['mediaID'],'Send must preserve the actually selected operation/file'
  assert row['id'] in d['directByAccount'][actors['B']]['readIDs'].get(cid,[]),'Recipient did not persist visible photo read'
 newHashes=files();assert all(newHashes.get(k)==v for k,v in oldHashes.items() if k!='wemua-state-v1.json'),'Original backup/media/capture file changed'
 extra={k:v for k,v in newHashes.items() if k not in oldHashes};assert len(extra)==2 and {Path(k).name for k in extra}=={media+'.jpg',media+'.json'},'Only the selected JPEG+sidecar may remain'
 meta=json.loads(next(source.rglob(media+'.json')).read_text());assert meta['ownerID']==actors['A']
 if stage==49:(a.output.parent/'phase49-reference.json').write_text(json.dumps(candidate,indent=2)+'\n')
 assert not d.get('session') and d['wemuaPreferredLanguage']=='en'
 return {'stage':stage,'accounts':len(d['accounts']),'roomMessages':len(d['roomChats']['messages']),'privateMessages':len(new['messages']),'photoMessages':len(added),'candidateSaved':stage==49,'selectedMediaID':media,'selectedFileHashes':extra,'unrelatedBusinessContentPreserved':True,'historicalMoodArrayReorderExplicitlyRecorded':True,'subsequentMoodOrderStable':True,'originalProtectedFilesExceptExpectedMainJSONByteIdentical':True,'loggedOut':True,'language':'en','onlySelectedJPEGAndSidecarRemain':True}
if a.audit_only:
 refresh();checked=audit(a.audit_only,state());(a.output/('stage'+str(a.audit_only)+'-data-check.json')).write_text(json.dumps(checked,indent=2)+'\n');print(json.dumps(checked));raise SystemExit(0)
for stage in a.stage or STAGES:
 result=Path('/tmp')/('wemua-p4h-photo-ui-'+a.device+'-'+a.output.name+'-stage'+str(stage)+'.xcresult');assert not result.exists();(a.output/('stage'+str(stage)+'-result-path.txt')).write_text(str(result)+'\n');log=a.output/('stage'+str(stage)+'.log');events=a.output/('stage'+str(stage)+'-observations.jsonl')
 cmd=['xcodebuild','test-without-building','-xctestrun',str(a.xctestrun),'-destination','id='+device,'-only-testing:WemuaAuthUITests/WemuaH5UITests/'+STAGES[stage],'-parallel-testing-enabled','NO','-resultBundlePath',str(result)]
 with log.open('w') as stdout,events.open('w') as stream:
  process=subprocess.Popen(cmd,stdout=stdout,stderr=subprocess.STDOUT);last=None;refreshed=0
  while process.poll() is None:
   try:
    if time.monotonic()-refreshed>1:refresh();refreshed=time.monotonic()
    value=digest(state());key=json.dumps(value,sort_keys=True)
    if key!=last:stream.write(json.dumps({'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),**value})+'\n');stream.flush();last=key
   except (OSError,ValueError,subprocess.CalledProcessError):pass
   time.sleep(.25)
 status=process.returncode
 summary=json.loads(subprocess.check_output(['xcrun','xcresulttool','get','test-results','summary','--path',str(result)]));(a.output/('stage'+str(stage)+'-summary.json')).write_text(json.dumps(summary,indent=2)+'\n')
 print(json.dumps({'stage':stage,'exit':status,'passed':summary['passedTests'],'failed':summary['failedTests'],'total':summary['totalTestCount']}),flush=True)
 if status or summary['passedTests']!=1 or summary['failedTests'] or summary['totalTestCount']!=1:raise SystemExit(1)
 refresh();checked=audit(stage,state());(a.output/('stage'+str(stage)+'-data-check.json')).write_text(json.dumps(checked,indent=2)+'\n');print(json.dumps(checked),flush=True)
