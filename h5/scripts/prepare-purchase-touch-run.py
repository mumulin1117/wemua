#!/usr/bin/env python3
"""Prepare UI-only tests against a separately built QA bundle; never mutate App data."""
import argparse,hashlib,plistlib
from pathlib import Path

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--source',type=Path,required=True)
parser.add_argument('--isolated-app',type=Path,required=True)
parser.add_argument('--output',type=Path,required=True)
parser.add_argument('--test',action='append',choices=['testMeRealIdentityEmptyCollectionRelationsColdReturnAndThai','testFeedbackActualKeyboardDraftAccountIsolationThaiLocalReceipt','testNotificationSettingsActualTouchColdRestoreAccountIsolationEnglishThai','testProfileEditActualKeyboardSaveColdRestoreAndCancel','testPurchaseReviewPendingApprovalRealTouchAndProcessRecovery','test00PrepareSecondPaymentQAAccountWithoutChangingOriginalCredit','testLocalPaymentSystemDialogCancellationDoesNotCreditAndRestores','testLocalPaymentSystemDialogConfirmationCreditsOnceAndColdRestores','testLocalWalletAvailabilityDiagnosticWithoutNewIntent','testLocalPaymentRealWriteDenialThenProcessRecoveryWithoutRepurchase','testCancelExistingLivePaymentSheetWithoutRelaunchingHost'])
parser.add_argument('--io-run',help='Canonical UUID for runner-only QA filesystem coordination')
parser.add_argument('--io-language',choices=['en','th'],default='en')
parser.add_argument('--anchor-app',type=Path,help='Cleanup only: deploy a separate QA anchor, never replace the live payment host')
args=parser.parse_args()
bundle='com.lisBuatoia.WemuaPurchaseQAHarness'
info=plistlib.loads((args.isolated_app/'Info.plist').read_bytes())
assert info['CFBundleIdentifier']==bundle
assert not list(args.isolated_app.rglob('*.xctest'))
assert not list(args.isolated_app.rglob('*.storekit'))
root=Path(__file__).resolve().parents[2]
def tree(path):
    return {str(f.relative_to(path)):hashlib.sha256(f.read_bytes()).hexdigest() for f in path.rglob('*') if f.is_file()}
assert tree(args.isolated_app/'H5')==tree(root/'h5/dist')==tree(root/'WemuanoneBed/WemuanoneBed/H5')
assert not args.output.exists(), 'Preserve prior test configurations and evidence'
source=plistlib.loads(args.source.read_bytes())
def absolute(value):
    if isinstance(value,str): return value.replace('__TESTROOT__',str(args.source.resolve().parent))
    if isinstance(value,list): return [absolute(v) for v in value]
    if isinstance(value,dict): return {k:absolute(v) for k,v in value.items()}
    return value
runner=absolute(source['WemuaAuthUITests'])
assert runner['IsUITestBundle'] and runner['IsXCTRunnerHostedTestBundle']
runner['UITargetAppPath']=str(args.isolated_app.resolve())
runner['DependentProductPaths']=[p for p in runner['DependentProductPaths'] if 'WemuanoneBed.app' not in p]+[str(args.isolated_app.resolve())]
runner['BundleIdentifiersForCrashReportEmphasis']=['com.lisBuatoia.WemuaAuthUITests',bundle]
runner['OnlyTestIdentifiers']=['WemuaPurchaseTouchUITests/'+name for name in (args.test or ['testPurchaseReviewPendingApprovalRealTouchAndProcessRecovery'])]
if args.io_run:
    import uuid
    assert str(uuid.UUID(args.io_run)).upper()==args.io_run
    assert args.test==['testLocalPaymentRealWriteDenialThenProcessRecoveryWithoutRepurchase']
    # Test runner only. No production App launch parameter or Bridge is added.
    runner['EnvironmentVariables']['WEMUA_QA_PAYMENT_IO_RUN']=args.io_run
    runner['EnvironmentVariables']['WEMUA_QA_PAYMENT_IO_LANGUAGE']=args.io_language
if args.anchor_app:
    assert args.test==['testCancelExistingLivePaymentSheetWithoutRelaunchingHost']
    anchor=args.anchor_app.resolve()
    assert plistlib.loads((anchor/'Info.plist').read_bytes())['CFBundleIdentifier']=='com.lisBuatoia.WemuaUIAutomationAnchor'
    assert tree(anchor/'H5')==tree(args.isolated_app/'H5')
    runner['UITargetAppPath']=str(anchor)
    runner['DependentProductPaths']=[p for p in runner['DependentProductPaths'] if 'WemuanoneBed.app' not in p]+[str(anchor)]
result={'WemuaAuthUITests':runner,'__xctestrun_metadata__':source['__xctestrun_metadata__']}
args.output.write_bytes(plistlib.dumps(result))
print('Prepared isolated-bundle UI test configuration:',args.output)
