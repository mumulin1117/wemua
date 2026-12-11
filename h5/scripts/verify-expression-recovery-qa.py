#!/usr/bin/env python3
"""Dedicated simulator acceptance audit. Raw credential-bearing files stay outside the repository."""
from pathlib import Path
import json,hashlib,subprocess,sys,datetime,os,copy,time
import argparse
parser=argparse.ArgumentParser(description="Read-only audit of the dedicated expression recovery QA; never changes App data.")
parser.add_argument("device", choices=["se","max"])
parser.add_argument("phase", choices=list("ABCD"))
parser.add_argument("--baseline-dir", type=Path, default=Path("/tmp/wemua-p4c-recovery-before"))
parser.add_argument("--state-dir", type=Path, default=Path("/tmp/wemua-p4c-recovery-state"))
parser.add_argument("--document", type=Path, help="Audit an immutable protected checkpoint instead of current App JSON")
parser.add_argument("--output-dir", type=Path)
args=parser.parse_args();root=Path(__file__).resolve().parents[2];name,phase=args.device,args.phase
devices={'se':'7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F','max':'6238E15B-1AA1-4A31-8981-C743DD1F2791'}
fixture=json.loads((root/'h5/tests/fixtures/platform.json').read_text());qa=fixture['roomExpressionRecoveryUI'];rid=qa['roomID']
for attempt in range(4):
 response=subprocess.run(['xcrun','simctl','get_app_container',devices[name],'com.lisBuatoia.WemuanoneBed','data'],capture_output=True,text=True)
 if response.returncode==0:break
 inventory=json.loads(subprocess.check_output(['xcrun','simctl','list','devices','--json'],text=True))
 device=next(x for group in inventory['devices'].values() for x in group if x['udid']==devices[name])
 if device['state']=='Shutdown':subprocess.run(['xcrun','simctl','boot',devices[name]],check=True)
 time.sleep(1)
assert response.returncode==0,response.stderr
container=Path(response.stdout.strip())/'Library/Application Support/Wemua'
doc=json.loads((args.document or (container/'wemua-state-v1.json')).read_text());before=json.loads((args.baseline_dir/(name+'.json')).read_text())
private=args.state_dir.resolve()
assert private != root and root not in private.parents,"Credential-bearing checkpoints must stay outside the repository"
private.mkdir(mode=0o700,exist_ok=True)
assert private.stat().st_mode & 0o077 == 0,"Checkpoint directory must have private permissions"
snap=private/(name+'-'+phase+'.json')
if not args.document:
 if snap.exists():assert json.loads(snap.read_text())==doc,"A checkpoint already exists with different data; never overwrite it"
 else:snap.write_text(json.dumps(doc)+'\n');snap.chmod(0o600)
owner=next(a['id'] for a in before['accounts'] if a['email']==fixture['removalUI']['email']);other=next(a['id'] for a in before['accounts'] if a['email']==fixture['email'])
rows={m['id']:m for m in doc['roomChats']['messages']};oldRows={m['id']:m for m in before['roomChats']['messages']};added=[m for mid,m in rows.items() if mid not in oldRows];assert all(rows.get(mid)==m for mid,m in oldRows.items());assert len(added)==(1 if phase=='D' else 0)
room=next(r for r in doc['roomDirectory']['rooms'] if r['id']==rid);priorRoom=next(r for r in before['roomDirectory']['rooms'] if r['id']==rid);assert owner not in priorRoom['memberIDs'] and other not in priorRoom['memberIDs'];assert other not in room['memberIDs']
expected=copy.deepcopy(before['roomDirectory']);target=next(r for r in expected['rooms'] if r['id']==rid)
if phase=='D':target['memberIDs'].append(owner)
assert doc['roomDirectory']==expected
protected={k:doc.get(k)==before.get(k) for k in doc.keys()|before.keys() if k not in ['session','h5NavigationByAccount','roomChats','roomChatByAccount','roomDirectory','moodRecords']};assert all(protected.values()),protected
assert {m['id']:m for m in doc['moodRecords']}=={m['id']:m for m in before['moodRecords']} and len(doc['moodRecords'])==len(before['moodRecords'])
foreign=lambda d:{i:s for i,s in d.get('roomChatByAccount',{}).items() if i!=owner};assert foreign(doc)==foreign(before)
state=doc['roomChatByAccount'][owner];initial=before['roomChatByAccount'][owner];draft=state['drafts'][rid];assert draft['text']==qa['draft'];assert rid not in initial['drafts'] and rid not in initial['readIDs']
candidate=state.get('expressionSelections',{}).get(rid)
if phase in ['A','C']:assert candidate and candidate['emojiID']==qa['selectedID' if phase=='A' else 'sentID']
else:assert candidate is None
first=private/(name+'-A-first.json')
if phase=='A' and first.exists():
 partial=json.loads(first.read_text())['roomChatByAccount'][owner]
 assert candidate==partial['expressionSelections'][rid] and draft==partial['drafts'][rid]
if phase!='A':
 a=json.loads((private/(name+'-A.json')).read_text());assert draft==a['roomChatByAccount'][owner]['drafts'][rid]
if phase=='D':
 c=json.loads((private/(name+'-C.json')).read_text());previous=c['roomChatByAccount'][owner]['expressionSelections'][rid];m=added[0];assert m['id']==previous['submissionID'] and m['emojiID']==previous['emojiID']==qa['sentID'] and m['authorID']==owner and m['roomID']==rid and m['kind']=='expression';assert set(state['readIDs'].get(rid,[]))<={m['id'] for m in rows.values() if m['roomID']==rid}
current=copy.deepcopy(state);old=copy.deepcopy(initial);current['drafts'].pop(rid,None)
for s in [current,old]:
 s.get('expressionSelections',{}).pop(rid,None)
 if not s.get('expressionSelections'):s.pop('expressionSelections',None)
if phase=='D':current['readIDs'].pop(rid,None)
assert current==old,(list(current),list(old))
media={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in (container/'Media').iterdir() if p.is_file()};assert media==json.loads((args.baseline_dir/(name+'-media.json')).read_text())
assert not doc.get('session') and doc.get('wemuaPreferredLanguage')=='en' and doc['schemaVersion']==1
result={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'device':name,'phase':phase,'accountsBefore':len(before['accounts']),'accountsAfter':len(doc['accounts']),'messagesBefore':len(oldRows),'messagesAfter':len(rows),'oldMessagesUnchanged':True,'onlyExpectedMembershipChange':True,'targetMemberCount':len(room['memberIDs']),'ownerJoined':owner in room['memberIDs'],'otherAccountNotJoined':True,'protectedTopLevelUnchanged':protected,'otherAccountsPrivateUnchanged':True,'originalAccountPrivateOutsideTargetUnchanged':True,'textDraftPreserved':True,'draftSubmissionID':draft['submissionID'],'candidate':candidate,'sameCandidateUsedAsNewMessage':phase=='D','newMessageID':added[0]['id'] if added else None,'allMediaByteIdentical':True,'mediaFileCount':len(media),'loggedOut':True,'language':'en','schemaVersion':1}
out=args.output_dir or (root/'docs/verification/p4c-expressions/recovery');out.mkdir(parents=True,exist_ok=True);(out/(name+'-'+phase+'-audit.json')).write_text(json.dumps(result,indent=2)+'\n');print(json.dumps({k:v for k,v in result.items() if k!='protectedTopLevelUnchanged'}))
