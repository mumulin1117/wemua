#!/usr/bin/env python3
"""Read-only P4-G A/B product audit on the two dedicated simulators."""
import argparse, datetime, hashlib, json, subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
DEVICES={'se':'7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F','max':'6238E15B-1AA1-4A31-8981-C743DD1F2791'}
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--baseline',type=Path,default=Path('/tmp/wemua-p4g-direct-ui-before'))
p.add_argument('--release-app',type=Path,required=True)
p.add_argument('--output',type=Path,required=True)
a=p.parse_args();assert a.baseline.stat().st_mode&0o077==0
sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
def tree(root):return {str(f.relative_to(root)):sha(f) for f in root.rglob('*') if f.is_file()}
def container(device,kind):return Path(subprocess.check_output(['xcrun','simctl','get_app_container',device,'com.lisBuatoia.WemuanoneBed',kind],text=True).strip())
fixture=json.loads((ROOT/'h5/tests/fixtures/platform.json').read_text())['directProductUI']
bundle=tree(a.release_app/'H5');assert bundle==tree(ROOT/'h5/dist')==tree(ROOT/'WemuanoneBed/WemuanoneBed/H5')
result={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'scope':'Actual EN/TH A/B private text sends, reads and cold draft; no private media or calls','productionFileCount':len(bundle),'distEqualsSyncedEqualsOrdinaryRelease':True,'devices':{}}
for label,device in DEVICES.items():
    source=container(device,'data')/'Library/Application Support/Wemua'
    before=json.loads((a.baseline/(label+'.json')).read_text());after=json.loads((source/'wemua-state-v1.json').read_text())
    actors={role:next(u['id'] for u in before['accounts'] if u['email']==fixture['email'+role]) for role in ['A','B']}
    allowed={'directMessages','directByAccount','h5NavigationByAccount'}
    for key in set(before)|set(after):
        if key not in allowed:assert before.get(key)==after.get(key),label+': unrelated domain changed: '+key
    old=before.get('directMessages',{'version':1,'conversations':[],'messages':[]});new=after['directMessages'];assert new['version']==1
    for key in ['conversations','messages']:
        for row in old[key]:assert row in new[key],label+': previous private row changed'
    conversations=[c for c in new['conversations'] if c not in old['conversations']]
    assert len(conversations)==1,label+': expected exactly one new pair'
    conversation=conversations[0];cid=conversation['id'];assert {conversation['leftUserID'],conversation['rightUserID']}==set(actors.values())
    assert set(conversation)=={'id','leftUserID','rightUserID','createdAt'}
    messages=[m for m in new['messages'] if m not in old['messages']]
    assert len(messages)==4 and len({m['id'] for m in messages})==4,label+': expected exactly four unique real QA messages'
    for role,key in [('A','message'),('B','reply')]:
        for suffix in ['EN','TH']:
            rows=[m for m in messages if m['authorID']==actors[role] and m['body']==fixture[key+suffix]];assert len(rows)==1
            assert rows[0]['conversationID']==cid and set(rows[0])=={'id','conversationID','authorID','body','createdAt'}
    oldPrivate=before.get('directByAccount',{});newPrivate=after.get('directByAccount',{})
    for owner in set(oldPrivate)|set(newPrivate):
        if owner not in actors.values():assert oldPrivate.get(owner)==newPrivate.get(owner)
    for role,owner in actors.items():
        state=newPrivate[owner];draft=state['drafts'].get(cid);assert (draft is None or draft['text']=='') and state['dismissedPrompts']==oldPrivate.get(owner,{}).get('dismissedPrompts',[])
        expected={m['id'] for m in messages if m['authorID']!=owner}
        assert set(state['readIDs'].get(cid,[]))==expected,label+': visible incoming read range not saved'
        for key,value in oldPrivate.get(owner,{}).get('drafts',{}).items():assert state['drafts'].get(key)==value
        for key,value in oldPrivate.get(owner,{}).get('readIDs',{}).items():assert state['readIDs'].get(key)==value
    oldNav=before.get('h5NavigationByAccount',{});newNav=after.get('h5NavigationByAccount',{})
    for owner in set(oldNav)|set(newNav):
        if owner not in actors.values():assert oldNav.get(owner)==newNav.get(owner),label+': other navigation changed'
    assert {k:v for k,v in tree(source).items() if k!='wemua-state-v1.json'}==json.loads((a.baseline/(label+'-other-files.json')).read_text())
    assert not after.get('session') and after['wemuaPreferredLanguage']=='en' and after['schemaVersion']==1
    app=container(device,'app');assert tree(app/'H5')==bundle and sha(app/'WemuanoneBed')==sha(a.release_app/'WemuanoneBed')
    result['devices'][label]={'accounts':len(after['accounts']),'roomMessages':len(after['roomChats']['messages']),'newPrivateConversations':1,'newPrivateMessages':4,'realMessagesEachDirection':2,'allIncomingIDsRead':True,'noRemainingQADraftText':True,'emptyQADraftMetadata':any(newPrivate[owner]['drafts'].get(cid) is not None for owner in actors.values()),'unrelatedBusinessAndPrivateNavigationUnchanged':True,'allOtherProtectedFilesByteIdentical':True,'schemaVersion':1,'loggedOut':True,'language':'en','installedBundleAndExecutableEqualOrdinaryProductionRelease':True}
a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result))
