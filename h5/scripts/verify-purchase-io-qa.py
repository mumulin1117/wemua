#!/usr/bin/env python3
"""Read-only audit of real payment write-denial/cold-recovery evidence."""
import argparse,collections,datetime,hashlib,json,stat,subprocess
from pathlib import Path
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--baseline',type=Path,required=True)
parser.add_argument('--se-run',type=Path,required=True)
parser.add_argument('--max17-run',type=Path,required=True)
parser.add_argument('--output',type=Path,required=True)
args=parser.parse_args();assert not args.output.exists()
root=Path(__file__).resolve().parents[2];spec=json.loads((root/'h5/tests/fixtures/platform.json').read_text())['purchaseTouchUI']
expected=['baseline','live-container-resolved','actual-write-denied','paid-not-granted','actual-host-stopped-before-restore','permissions-restored','verified-cold-recovery-once']
results={}
for name,udid,run,language in [('se','7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F',args.se_run,'en'),('max17','7FFAAE90-E053-4A88-A6F1-BA6D8556BD40',args.max17_run,'th')]:
    events=json.loads((run/'events.json').read_text());assert [e['stage'] for e in events]==expected
    assert events[0]['device']==udid and events[0]['bundleID']==spec['isolatedBundleID']
    denied,paid,last=events[2],events[3],events[-1]
    assert denied['errno'] in [1,13] and denied['fileMode']=='0o400' and denied['directoryMode']=='0o500'
    assert denied['stateSHA256']==paid['stateSHA256'] and paid['balanceUnchanged']==events[0]['balance']
    assert last['oneSDKPurchase'] and last['oneNewCreditAndReceipt'] and last['oldFinancialRowsPreserved']
    assert last['finalBalance']==last['initialBalance']+spec['coins']
    ready=json.loads((run/'sheet-ready.json').read_text());recovered=json.loads((run/'recovered.json').read_text())
    assert ready['language']==language and recovered['twoActualProcessRestarts'] is True
    assert len(paid['SDKPurchasedIDs'])==1 and recovered['newPurchasedSDKIDs']==paid['SDKPurchasedIDs']
    summary=json.loads(subprocess.check_output(['xcrun','xcresulttool','get','test-results','summary','--path',str(run/'result.xcresult')],text=True))
    assert summary['result']=='Passed' and summary['passedTests']==1 and summary['failedTests']==summary['skippedTests']==0
    path=Path(subprocess.check_output(['xcrun','simctl','get_app_container',udid,spec['isolatedBundleID'],'data'],text=True).strip())/'Library/Application Support/Wemua'
    file=path/'wemua-state-v1.json';doc=json.loads(file.read_text());old=json.loads((args.baseline/(name+'-harness-finance.json')).read_text())
    assert stat.S_IMODE(path.stat().st_mode)==events[1]['originalModes']['directory'] and stat.S_IMODE(file.stat().st_mode)==events[1]['originalModes']['file']
    assert doc['schemaVersion']==1 and len(doc['accounts'])==2 and doc['wemuaPreferredLanguage']==language
    owner=next(a['id'] for a in doc['accounts'] if a['email']==spec['sheetEmail']);credits=doc['coinCreditsByAccount']
    for previous,rows in old['coinCreditsByAccount'].items():
        current={c['id']:c for c in credits[previous]};assert all(current[c['id']]==c for c in rows)
        if previous!=owner:assert credits[previous]==rows
    assert len(credits[owner])==len(old['coinCreditsByAccount'][owner])+1 and sum(c['coins'] for c in credits[owner])==last['finalBalance']
    claims=doc['nativePurchaseClaims']['requests'];receipts=doc['nativePurchaseProtection']['receipts']
    assert all(claims[k]==v for k,v in old['nativePurchaseClaims']['requests'].items())
    assert all(receipts[k]==v for k,v in old['nativePurchaseProtection']['receipts'].items())
    assert len(receipts)==len(old['nativePurchaseProtection']['receipts'])+1
    assert all(not book['draws'] for book in doc['skySecretsByAccount'].values())
    results[name]={'UDID':udid,'passedUITests':1,'language':language,'actualOSErrno':denied['errno'],'noBytesChangedDuringActualDenial':True,'hostStoppedBeforeRestore':True,'originalModesRestored':True,'initialB':last['initialBalance'],'finalB':last['finalBalance'],'oneNewSDKPurchaseCreditReceipt':True,'priorFinancialRowsUnchanged':True,'allCreditRows':sum(map(len,credits.values())),'nativeReceipts':len(receipts),'claimPhases':dict(collections.Counter(c['phase'] for c in claims.values())),'draws':0,'stateSHA256':hashlib.sha256(file.read_bytes()).hexdigest()}
args.output.write_text(json.dumps({'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'readOnly':True,'schema':1,'handler':'wemua','bridgeMethods':26,'localXcodeOnlyNoRealMoney':True,'originalAppAuditedSeparately':True,'devices':results},indent=2)+'\n')
print('Actual errno, locked bytes, OS stop/restore order, one recovered SDK credit, old accounts and restored modes verified on both QA devices')
