#!/usr/bin/env python3
"""Coordinate real filesystem denial for one isolated simulator payment test.

Only QA-runner markers coordinate the test. The App has no QA launch flag or
extra Bridge. Never replaces/restores business bytes; finally restores modes.
"""
import argparse,datetime,errno,hashlib,json,os,plistlib,signal,stat,subprocess,time,uuid
from pathlib import Path

DEVICES={'se':'7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F','max17':'7FFAAE90-E053-4A88-A6F1-BA6D8556BD40'}
BUNDLE='com.lisBuatoia.WemuaPurchaseQAHarness'
RUNNER='com.lisBuatoia.WemuaAuthUITests.xctrunner'
ROOT=Path(__file__).resolve().parents[2]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--device',choices=DEVICES,required=True)
parser.add_argument('--xctestrun',type=Path,required=True)
parser.add_argument('--output',type=Path,required=True)
args=parser.parse_args();assert not args.output.exists();args.output.mkdir(parents=True)
udid=DEVICES[args.device]
config=plistlib.loads(args.xctestrun.read_bytes())['WemuaAuthUITests']
host=Path(config['UITargetAppPath']);assert plistlib.loads((host/'Info.plist').read_bytes())['CFBundleIdentifier']==BUNDLE
run=config['EnvironmentVariables']['WEMUA_QA_PAYMENT_IO_RUN'];assert str(uuid.UUID(run)).upper()==run
assert config['OnlyTestIdentifiers']==['WemuaPurchaseTouchUITests/testLocalPaymentRealWriteDenialThenProcessRecoveryWithoutRepurchase']
spec=json.loads((ROOT/'h5/tests/fixtures/platform.json').read_text())['purchaseTouchUI']
def container(bundle):return Path(subprocess.check_output(['xcrun','simctl','get_app_container',udid,bundle,'data'],text=True).strip()).resolve()
data=container(BUNDLE);protected=data/'Library/Application Support/Wemua';file=protected/'wemua-state-v1.json'
assert protected.resolve().is_relative_to(data) and not protected.is_symlink() and not file.is_symlink()
assert file.stat().st_uid==os.getuid() and protected.stat().st_uid==os.getuid()
originalModes={'directory':stat.S_IMODE(protected.stat().st_mode),'file':stat.S_IMODE(file.stat().st_mode)}
assert originalModes['directory']&0o200 and originalModes['file']&0o200
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
canonical=lambda value:hashlib.sha256(json.dumps(value,sort_keys=True,separators=(',',':')).encode()).hexdigest()
before=json.loads(file.read_text());assert before['schemaVersion']==1
owner=next(a['id'] for a in before['accounts'] if a['email']==spec['sheetEmail'])
assert before['session']['userID']==owner and not before['skySecretsByAccount'][owner]['draws']
oldCredits=before['coinCreditsByAccount'];oldClaims=before['nativePurchaseClaims']['requests'];oldReceipts=before['nativePurchaseProtection']['receipts']
balance=sum(c['coins'] for c in oldCredits[owner]);events=[];changed=False;process=None
def record(stage,**fields):
    events.append({'stage':stage,'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),**fields})
    (args.output/'events.json').write_text(json.dumps(events,indent=2)+'\n');print(stage,flush=True)
def restore():
    global changed
    if changed:
        os.chmod(protected,originalModes['directory']);os.chmod(file,originalModes['file']);changed=False
        assert stat.S_IMODE(protected.stat().st_mode)==originalModes['directory'] and stat.S_IMODE(file.stat().st_mode)==originalModes['file']
        record('permissions-restored',originalModes=originalModes)
def terminate_signal(number,frame):raise RuntimeError('QA controller interrupted by signal '+str(number))
signal.signal(signal.SIGTERM,terminate_signal)
def marker(name):
    end=time.monotonic()+180
    while time.monotonic()<end:
        try:
            path=container(RUNNER)/'Documents/wemua-payment-io'/run/(name+'.json')
            if path.is_file():
                value=json.loads(path.read_text());(args.output/(name+'.json')).write_text(json.dumps(value,indent=2)+'\n');return path.parent,value
        except (subprocess.CalledProcessError,FileNotFoundError,json.JSONDecodeError):pass
        if process.poll() is not None:raise RuntimeError('UI test ended before '+name+', exit '+str(process.returncode))
        time.sleep(0.25)
    raise TimeoutError('Missing runner marker '+name)
try:
    record('baseline',device=udid,bundleID=BUNDLE,originalModes=originalModes,balance=balance,stateSHA256=sha(file))
    log=(args.output/'xcodebuild.log').open('w')
    process=subprocess.Popen(['xcodebuild','test-without-building','-xctestrun',str(args.xctestrun.resolve()),'-destination','id='+udid,'-parallel-testing-enabled','NO','-resultBundlePath',str((args.output/'result.xcresult').resolve())],stdout=log,stderr=subprocess.STDOUT)
    markers,ready=marker('sheet-ready');assert ready['initialBalance']==balance and ready['productID']==spec['productID']
    # Installing a replacement App can migrate its data to a new container.
    # Resolve again only after XCTest has launched the actual system sheet.
    previousData=data;data=container(BUNDLE);protected=data/'Library/Application Support/Wemua';file=protected/'wemua-state-v1.json'
    assert protected.resolve().is_relative_to(data) and not protected.is_symlink() and not file.is_symlink()
    assert file.stat().st_uid==os.getuid() and protected.stat().st_uid==os.getuid()
    originalModes={'directory':stat.S_IMODE(protected.stat().st_mode),'file':stat.S_IMODE(file.stat().st_mode)}
    assert originalModes['directory']&0o200 and originalModes['file']&0o200
    record('live-container-resolved',containerMoved=data!=previousData,originalModes=originalModes)
    locked=json.loads(file.read_text());assert locked['session']['userID']==owner and locked['coinCreditsByAccount']==oldCredits
    target=set(locked['nativePurchaseClaims']['requests'])-set(oldClaims);assert len(target)==1;target=target.pop()
    assert locked['nativePurchaseClaims']['requests'][target]['phase']=='claimed'
    assert locked['nativePurchaseClaims']['requests'][target]['productID']==spec['productID']
    lockedSHA=sha(file);changed=True
    os.chmod(file,0o400);os.chmod(protected,0o500)
    # Require an actual OS EACCES/EPERM, never just a chosen failure flag.
    probe=protected/('qa-write-denied-'+run)
    try:
        probe.write_bytes(b'')
    except PermissionError as error:
        assert error.errno in [errno.EACCES,errno.EPERM]
        record('actual-write-denied',errno=error.errno,fileMode=oct(stat.S_IMODE(file.stat().st_mode)),directoryMode=oct(stat.S_IMODE(protected.stat().st_mode)),stateSHA256=lockedSHA)
    else:
        probe.unlink();raise AssertionError('OS permitted writing: refuse to call this a denial test')
    (markers/'denial-ready.json').write_text('{}\n')
    _,denied=marker('purchase-denied');assert denied['displayedBalance']==balance and len(denied['newPurchasedSDKIDs'])==1
    assert sha(file)==lockedSHA,'Protected state changed while actual write was denied'
    assert json.loads(file.read_text())['nativePurchaseClaims']['requests'][target]['phase']=='claimed'
    record('paid-not-granted',stateSHA256=sha(file),SDKPurchasedIDs=denied['newPurchasedSDKIDs'],balanceUnchanged=balance)
    _,stopped=marker('host-stopped');assert stopped['appNotRunning'] is True
    jobs=subprocess.check_output(['xcrun','simctl','spawn',udid,'launchctl','list'],text=True)
    running=[line for line in jobs.splitlines() if 'UIKitApplication:'+BUNDLE in line and line.split()[0].isdigit()]
    assert not running,'Actual host process still running; do not claim a cold boundary'
    assert sha(file)==lockedSHA
    record('actual-host-stopped-before-restore')
    restore();assert sha(file)==lockedSHA
    (markers/'permissions-restored.json').write_text('{}\n')
    _,recovered=marker('recovered');assert recovered['finalBalance']==balance+spec['coins'] and recovered['newPurchasedSDKIDs']==denied['newPurchasedSDKIDs']
    code=process.wait(timeout=120);log.close();assert code==0,'UI test failed: '+str(code)
    after=json.loads(file.read_text());credits=after['coinCreditsByAccount'];claims=after['nativePurchaseClaims']['requests'];receipts=after['nativePurchaseProtection']['receipts']
    assert sum(c['coins'] for c in credits[owner])==balance+spec['coins'] and len(credits[owner])==len(oldCredits[owner])+1
    for other,rows in oldCredits.items():
        existing={c['id']:canonical(c) for c in credits[other]}
        assert all(existing[c['id']]==canonical(c) for c in rows)
        if other!=owner:assert credits[other]==rows
    assert all(canonical(claims[k])==canonical(v) for k,v in oldClaims.items())
    assert all(receipts[k]==v for k,v in oldReceipts.items()) and len(receipts)==len(oldReceipts)+1
    assert claims[target]['phase']=='credited' and claims[target]['transactionDigest'] in receipts
    assert not after['skySecretsByAccount'][owner]['draws']
    record('verified-cold-recovery-once',initialBalance=balance,finalBalance=balance+spec['coins'],oldFinancialRowsPreserved=True,oneSDKPurchase=True,oneNewCreditAndReceipt=True,noDraws=True,stateSHA256=sha(file))
finally:
    restore()
    if process is not None and process.poll() is None:
        process.terminate()
        try:process.wait(timeout=15)
        except subprocess.TimeoutExpired:process.kill();process.wait(timeout=10)
