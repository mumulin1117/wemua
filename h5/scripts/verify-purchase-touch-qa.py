#!/usr/bin/env python3
"""Read-only verification of isolated local StoreKit UI-test data and resources."""
import argparse,datetime,hashlib,json,plistlib,subprocess
from pathlib import Path

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--isolated-app',type=Path,required=True)
parser.add_argument('--expected-credits',type=int,required=True)
parser.add_argument('--output',type=Path,required=True)
args=parser.parse_args();assert not args.output.exists()
bundle='com.lisBuatoia.WemuaPurchaseQAHarness'
root=Path(__file__).resolve().parents[2]
def tree(path):
    return {str(f.relative_to(path)):hashlib.sha256(f.read_bytes()).hexdigest() for f in path.rglob('*') if f.is_file()}
assert plistlib.loads((args.isolated_app/'Info.plist').read_bytes())['CFBundleIdentifier']==bundle
assert tree(args.isolated_app/'H5')==tree(root/'h5/dist')
result={}
for name,udid in {'se':'7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F','max17':'7FFAAE90-E053-4A88-A6F1-BA6D8556BD40'}.items():
    def container(kind):return Path(subprocess.check_output(['xcrun','simctl','get_app_container',udid,bundle,kind],text=True).strip())
    data=container('data')/'Library/Application Support/Wemua';doc=json.loads((data/'wemua-state-v1.json').read_text())
    assert doc['schemaVersion']==1 and len(doc['accounts'])==1 and doc['wemuaPreferredLanguage']=='th'
    owner=doc['accounts'][0]['id'];credits=doc['coinCreditsByAccount'][owner]
    assert set(doc['coinCreditsByAccount'])=={owner} and len(credits)==args.expected_credits
    assert all(c['coins']==500 and c['productID']=='dgmsnsdctldxaiiv' and c['transactionID'].startswith('Xcode:') for c in credits)
    assert len({c['id'] for c in credits})==len({c['transactionID'] for c in credits})==len(credits)
    claims=list(doc['nativePurchaseClaims']['requests'].values())
    assert len(claims)==len(credits) and all(c['phase']=='credited' and c['productID']=='dgmsnsdctldxaiiv' for c in claims)
    assert len(doc['nativePurchaseProtection']['receipts'])==len(credits)
    intents=doc['purchaseIntentsByAccount'][owner]['intents']
    confirmed=[i for i in intents if 'confirmedAt' in i]
    assert len(confirmed)==len(credits) and len({i['id'] for i in intents})==len(intents)
    assert all(i['productID']=='dgmsnsdctldxaiiv' for i in intents)
    assert not doc['skySecretsByAccount'][owner]['draws']
    installed=container('app')
    assert tree(installed/'H5')==tree(args.isolated_app/'H5')
    assert (installed/'WemuanoneBed').read_bytes()==(args.isolated_app/'WemuanoneBed').read_bytes()
    result[name]={'UDID':udid,'separateBundleAndContainer':True,'accounts':1,'language':'th','localVerifiedCredits':len(credits),'localCoinTotal':sum(c['coins'] for c in credits),'uniqueTransactions':len(credits),'creditedNativeClaims':len(claims),'savedReceipts':len(credits),'confirmedRequests':len(confirmed),'cancelledReviews':len(intents)-len(confirmed),'draws':0,'installedHarnessExecutableAndH5MatchBuild':True,'protectedFilesSHA256':tree(data)}
args.output.write_text(json.dumps({'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'readOnly':True,'originalAppTouched':False,'isolatedBundleID':bundle,'localStoreKitOnlyNotRealMoney':True,'devices':result},indent=2)+'\n')
print('Isolated QA containers: unique local receipts/credits/claims agree; no draws; original App audited separately')
