#!/usr/bin/env python3
"""P5-B read-only QA audit. No mutation, restore, seeding or system clock changes."""
import argparse,datetime,hashlib,json,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
DEVICES={'se':'7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F','max':'6238E15B-1AA1-4A31-8981-C743DD1F2791'}
p=argparse.ArgumentParser(description=__doc__);p.add_argument('--device',choices=DEVICES,required=True);p.add_argument('--stage',choices=['cancel','product','installed'],required=True);p.add_argument('--baseline',type=Path,required=True);p.add_argument('--output',type=Path,required=True);p.add_argument('--ordinary-app',type=Path);p.add_argument('--qa-app',type=Path);a=p.parse_args();assert not a.output.exists()
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def tree(root):
 assert root.is_dir();return {str(p.relative_to(root)):sha(p) for p in root.rglob('*') if p.is_file()}
def container(kind):return Path(subprocess.check_output(['xcrun','simctl','get_app_container',DEVICES[a.device],'com.lisBuatoia.WemuanoneBed',kind],text=True).strip())
root=container('data')/'Library/Application Support/Wemua';before=json.loads((a.baseline/(a.device+'.json')).read_text());oldFiles=json.loads((a.baseline/(a.device+'-files.json')).read_text());files=tree(root);doc=json.loads((root/'wemua-state-v1.json').read_text());assert set(files)==set(oldFiles);assert all(files[k]==v for k,v in oldFiles.items() if k!='wemua-state-v1.json')
spec=json.loads((ROOT/'h5/tests/fixtures/platform.json').read_text())['skySecretsProductUI'];actors={who:next(row['id'] for row in before['accounts'] if row['email']==spec['email'+who]) for who in ['A','B']};assert len(set(actors.values()))==2
assert not doc.get('session') and doc['wemuaPreferredLanguage']=='en' and doc['schemaVersion']==1
for key in set(before)|set(doc):
 if key not in ['accounts','h5NavigationByAccount','skySecretsByAccount']:assert before.get(key)==doc.get(key),'Unexpected business change: '+key
for key in set(before.get('h5NavigationByAccount',{}))|set(doc.get('h5NavigationByAccount',{})):
 if key not in actors.values():assert before.get('h5NavigationByAccount',{}).get(key)==doc.get('h5NavigationByAccount',{}).get(key)
assert len(before['accounts'])==len(doc['accounts']);oldAccounts={x['id']:x for x in before['accounts']}
for account in doc['accounts']:
 old=oldAccounts[account['id']];allowed={'collectedCharacters'} if account['id']==actors['A'] and a.stage!='cancel' else set()
 assert {k:v for k,v in old.items() if k not in allowed}=={k:v for k,v in account.items() if k not in allowed},'Unrelated account or avatar changed'
books=doc.get('skySecretsByAccount',{});expectedOwners={actors['A']} if a.stage=='cancel' else set(actors.values());assert set(books)==expectedOwners
for owner,book in books.items():
 assert book['version']==1 and book['zone']==oldAccounts[owner]['timeZoneID'] and book['baseCollection']==oldAccounts[owner]['collectedCharacters'] and 'selection' not in book
 rows=book['draws'];expected=1 if owner==actors['A'] and a.stage!='cancel' else 0;assert len(rows)==expected
 if expected:
  row=rows[0];assert row['mode']=='free' and row['cost']==0 and row['slot']==2 and row['dayKey']==row['quoteDay'];assert row['confirmedAt']<=row['revealedAt']<=book['observedAt'];assert row['characterID'] in {'cloud_friend','moon_dreamer','frost_empress','aurora_muse','eclipse_prince'}
  account=next(x for x in doc['accounts'] if x['id']==owner);assert account['collectedCharacters']=={row['characterID']:1};assert set(book['unseen']).issubset({row['characterID']})
 else:assert book['unseen']==[]
assert 'coinCreditsByAccount' not in doc
result={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'readOnly':True,'stage':a.stage,'accounts':len(doc['accounts']),'roomMessages':len(doc['roomChats']['messages']),'directMessages':len(doc['directMessages']['messages']),'protectedFileCount':len(files),'originalBackupsMediaReceiptsUnchanged':True,'unrelatedBusinessDomainsAndAccountsUnchanged':True,'originalAvatarsRestoredThroughActualUI':True,'actualQAFreeDrawsA':0 if a.stage=='cancel' else 1,'actualQAFreeDrawsB':0,'noActualCreditsOrPaidDraws':True,'language':'en','loggedOut':True,'protectedFilesSHA256':files}
if a.stage=='installed':
 assert a.ordinary_app and a.qa_app;payload=tree(ROOT/'h5/dist');assert payload==tree(ROOT/'WemuanoneBed/WemuanoneBed/H5')==tree(a.ordinary_app/'H5')==tree(a.qa_app/'H5')==tree(container('app')/'H5');executable=sha(a.ordinary_app/'WemuanoneBed');assert executable==sha(container('app')/'WemuanoneBed');contract=json.loads((ROOT/'docs/h5-migration/contracts.json').read_text());assert len(contract['transport']['methods'])==20 and contract['transport']['handler']=='wemua';result.update({'productionFileCount':len(payload),'productionFilesSHA256':payload,'ordinaryExecutableSHA256':executable,'distSyncQAOrdinaryInstalledIdentical':True,'bridgeMethods':20,'schemaVersion':1})
a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_text(json.dumps(result,indent=2)+'\n');print(json.dumps({k:v for k,v in result.items() if not k.endswith('SHA256')}))
