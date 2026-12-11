#!/usr/bin/env python3
"""Read-only two-account audit after explicit local StoreKit payment-dialog tests."""
import argparse,collections,datetime,hashlib,json,subprocess
from pathlib import Path

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--baseline',type=Path,required=True)
parser.add_argument('--output',type=Path,required=True)
args=parser.parse_args();assert not args.output.exists()
root=Path(__file__).resolve().parents[2]
spec=json.loads((root/'h5/tests/fixtures/platform.json').read_text())['purchaseTouchUI']
digest=lambda value:hashlib.sha256(json.dumps(value,sort_keys=True,separators=(',',':')).encode()).hexdigest()
results={}
for name,udid in {'se':'7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F','max17':'7FFAAE90-E053-4A88-A6F1-BA6D8556BD40'}.items():
    data=Path(subprocess.check_output(['xcrun','simctl','get_app_container',udid,spec['isolatedBundleID'],'data'],text=True).strip())/'Library/Application Support/Wemua'
    doc=json.loads((data/'wemua-state-v1.json').read_text());before=json.loads((args.baseline/(name+'-financial-baseline.json')).read_text())
    assert doc['schemaVersion']==1 and len(doc['accounts'])==2
    a=next(row for row in doc['accounts'] if row['email']==spec['email'])
    b=next(row for row in doc['accounts'] if row['email']==spec['sheetEmail'])
    assert a['id']!=b['id']
    credits=doc['coinCreditsByAccount'];assert len(credits[a['id']])==3 and sum(c['coins'] for c in credits[a['id']])==1500
    assert len(credits[b['id']])==2 and all(c['coins']==500 and c['productID']==spec['productID'] for c in credits[b['id']])
    allCredits=[c for values in credits.values() for c in values]
    assert len(allCredits)==len({c['transactionID'] for c in allCredits})==len({c['id'] for c in allCredits})==5
    assert all(c['transactionID'].startswith('Xcode:') for c in allCredits)
    for owner,rows in before['credits'].items():
        after={c['id']:digest(c) for c in credits[owner]}
        assert all(after[key]==value for key,value in rows.items())
    claims=doc['nativePurchaseClaims']['requests'];receipts=doc['nativePurchaseProtection']['receipts']
    assert all(digest(claims[key])==value for key,value in before['claims'].items())
    assert all(digest(receipts[key])==value for key,value in before['receipts'].items())
    phases=dict(collections.Counter(c['phase'] for c in claims.values()))
    assert phases==({'credited':5,'cancelled':3,'claimed':1} if name=='se' else {'credited':5,'cancelled':3}),phases
    assert len(receipts)==5
    assert all(not book['draws'] for book in doc['skySecretsByAccount'].values())
    assert doc['wemuaPreferredLanguage']=='en'
    results[name]={'UDID':udid,'isolatedAccounts':2,'firstQAAccountCoins':1500,'secondQAAccountCoins':1000,'priorCreditsClaimsReceiptsCanonicalBytesUnchanged':True,'newVerifiedCreditRows':2,'uniqueCreditRowsAndReceipts':5,'claimPhases':phases,'hostEndedBeforeConfirmationClaimNotInventedAsCancelled':name=='se','draws':0,'language':'en','stateSHA256':hashlib.sha256((data/'wemua-state-v1.json').read_bytes()).hexdigest()}
args.output.write_text(json.dumps({'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'readOnly':True,'localStoreKitOnlyNoRealMoney':True,'originalAppAuditedSeparately':True,'devices':results},indent=2)+'\n')
print('Two isolated accounts: prior 1500 unchanged, two explicit native Buy actions add 500 each to B; cancellations add nothing; SE unresolved claim retained')
