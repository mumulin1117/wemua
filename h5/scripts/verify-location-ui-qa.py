#!/usr/bin/env python3
"""Read-only dedicated QA location audit. Credentials never enter public evidence."""
from pathlib import Path
import argparse,copy,datetime,hashlib,json,os,subprocess
ROOT=Path(__file__).resolve().parents[2]
DEVICES={'se':'7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F','max':'6238E15B-1AA1-4A31-8981-C743DD1F2791'}
p=argparse.ArgumentParser(description=__doc__);p.add_argument('device',choices=DEVICES);p.add_argument('phase',choices=['A','B']);p.add_argument('--baseline-dir',type=Path,default=Path('/tmp/wemua-p4d-ui-before'));p.add_argument('--state-dir',type=Path,default=Path('/tmp/wemua-p4d-ui-state'));p.add_argument('--document',type=Path);p.add_argument('--output-dir',type=Path,default=ROOT/'docs/verification/p4d-location/ui');a=p.parse_args()
for folder in [a.baseline_dir,a.state_dir]:
 assert ROOT not in folder.resolve().parents and folder.resolve()!=ROOT
 assert folder.stat().st_mode&0o077==0
qa=json.loads((ROOT/'h5/tests/fixtures/platform.json').read_text());rid=qa['roomLocationUI']['roomID'];email=qa['removalUI']['email']
basepath=a.baseline_dir/(a.device+'.json');assert basepath.stat().st_mode&0o077==0
before=json.loads(basepath.read_text());owner=next(x['id'] for x in before['accounts'] if x['email']==email)
container=Path(subprocess.check_output(['xcrun','simctl','get_app_container',DEVICES[a.device],'com.lisBuatoia.WemuanoneBed','data'],text=True).strip())/'Library/Application Support/Wemua'
source=a.document or container/'wemua-state-v1.json';doc=json.loads(source.read_text())
assert doc['accounts']==before['accounts'],'An existing account changed'
allowed={'h5NavigationByAccount','session','roomChatByAccount','roomChats','roomDirectory'}
for key in set(doc)|set(before):
 if key not in allowed:assert doc.get(key)==before.get(key),f'Unrelated domain changed: {key}'
oldrooms={r['id']:r for r in before['roomDirectory']['rooms']};rooms={r['id']:r for r in doc['roomDirectory']['rooms']};assert rooms.keys()==oldrooms.keys()
for key,r in oldrooms.items():
 expected=copy.deepcopy(r)
 if key==rid and a.phase=='B':
  assert owner not in expected['memberIDs'];expected['memberIDs'].append(owner)
 assert rooms[key]==expected,'Unexpected room/member mutation'
expected_directory=copy.deepcopy(before['roomDirectory']);expected_directory['rooms']=doc['roomDirectory']['rooms'];assert expected_directory==doc['roomDirectory']
oldmessages=before['roomChats']['messages'];messages=doc['roomChats']['messages'];assert messages[:len(oldmessages)]==oldmessages
extra=messages[len(oldmessages):];assert len(extra)==(a.phase=='B')
expected_chats=copy.deepcopy(before['roomChats']);expected_chats['messages']=messages;assert expected_chats==doc['roomChats']
phase_a=a.state_dir/(a.device+'-A.json');assert phase_a.exists() and phase_a.stat().st_mode&0o077==0
candidate_doc=json.loads(phase_a.read_text());candidate=candidate_doc['roomChatByAccount'][owner]['locationSelections'][rid]
location=candidate['location'];assert set(location)=={'latitude','longitude','title','address'};assert isinstance(location['latitude'],(int,float)) and -90<=location['latitude']<=90;assert isinstance(location['longitude'],(int,float)) and -180<=location['longitude']<=180
if extra:
 m=extra[0];assert m['id']==candidate['submissionID'] and m['authorID']==owner and m['roomID']==rid and m['kind']=='location' and m['location']==location
 assert set(m)=={'id','roomID','authorID','kind','location','createdAt'}
oldprivate=before.get('roomChatByAccount',{});private=doc.get('roomChatByAccount',{});assert private.keys()==oldprivate.keys()
for uid,state in private.items():
 old=copy.deepcopy(oldprivate[uid]);now=copy.deepcopy(state)
 if uid==owner:
  oldloc=old.pop('locationSelections',{});newloc=now.pop('locationSelections',{});assert rid not in oldloc
  expected=copy.deepcopy(oldloc)
  if a.phase=='A':expected[rid]=candidate
  assert newloc==expected
  oldread=old.pop('readIDs',{});newread=now.pop('readIDs',{});assert set(newread)-set(oldread)<={rid}
  for key in set(oldread)|set(newread):
   if key!=rid:assert newread.get(key)==oldread.get(key)
   else:
    assert set(oldread.get(key,[]))<=set(newread.get(key,[]))
    assert all(any(m['id']==mid and m['roomID']==rid for m in messages) for mid in newread.get(key,[]))
  assert now==old,'Text/other attachment draft or private data changed'
 else:assert now==old,'Other account private chat changed'
media={f.name:hashlib.sha256(f.read_bytes()).hexdigest() for f in (container/'Media').iterdir() if f.is_file()};assert media==json.loads((a.baseline_dir/(a.device+'-media.json')).read_text())
assert not doc.get('session') and doc.get('wemuaPreferredLanguage')=='en'
checkpoint=a.state_dir/(a.device+'-'+a.phase+'.json')
if not checkpoint.exists():checkpoint.write_bytes(source.read_bytes());os.chmod(checkpoint,0o600)
else:assert json.loads(checkpoint.read_text())==doc,'Never overwrite an immutable checkpoint'
result={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'device':a.device,'phase':a.phase,'accounts':len(doc['accounts']),'originalAccountsUnchanged':True,'messagesBefore':len(oldmessages),'messagesAfter':len(messages),'originalMessagesUnchanged':True,'onlyExpectedJoinAndMessage':True,'selectionID':candidate['submissionID'],'selectionRestoredOrPublishedWithoutChangingPoint':True,'otherPrivateDataUnchanged':True,'allMediaByteIdentical':True,'mediaFiles':len(media),'unrelatedDomainsUnchanged':True,'schemaVersion':doc['schemaVersion'],'loggedOut':True,'language':'en'}
a.output_dir.mkdir(parents=True,exist_ok=True);(a.output_dir/(a.device+'-'+a.phase+'-audit.json')).write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result))
