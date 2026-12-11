#!/usr/bin/env python3
"""Read-only P5-D2 production/data audit. Never repairs or restores user data."""
import argparse,datetime,hashlib,json,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
DEVICES={'se':'7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F','max17':'7FFAAE90-E053-4A88-A6F1-BA6D8556BD40','max26':'6238E15B-1AA1-4A31-8981-C743DD1F2791'}
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--baseline',type=Path,required=True);p.add_argument('--output',type=Path,required=True);p.add_argument('--ordinary-app',type=Path,required=True);p.add_argument('--qa-app',type=Path,required=True)
a=p.parse_args();assert not a.output.exists()
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def tree(p):
 assert p.is_dir();return {str(f.relative_to(p)):sha(f) for f in p.rglob('*') if f.is_file()}
payload=tree(ROOT/'h5/dist');assert payload==tree(ROOT/'WemuanoneBed/WemuanoneBed/H5')==tree(a.ordinary_app/'H5')==tree(a.qa_app/'H5')
contract=json.loads((ROOT/'docs/h5-migration/contracts.json').read_text());assert len(contract['transport']['methods'])==26 and contract['transport']['handler']=='wemua'
catalog=json.loads((a.ordinary_app/'H5/iap-products.json').read_text());assert all(set(row)=={'productID','coins'} for row in catalog['products']) and len(catalog['products'])==7
source_catalog = json.loads((ROOT/'h5/resources/iap-product-catalog.json').read_text())
assert catalog['products'] == [{key: row[key] for key in ('productID', 'coins')} for row in source_catalog['products']]
for name,size in [('WalletBalanceCoin',82),('WalletPackCoin',37)]:
 item=next(x for x in json.loads((ROOT/'h5/resources/local-images.json').read_text()) if x['id']==name);assert item['logicalSize']==[size,size] and sha(ROOT/item['source'])==sha(a.ordinary_app/'H5/images'/(name+'.png'))
assert not list(a.ordinary_app.rglob('*.storekit')) and not list(a.ordinary_app.rglob('*.xctest'))
assert 'StoreKitTest' not in subprocess.check_output(['otool','-L',str(a.ordinary_app/'WemuanoneBed')],text=True)
devices={}
for name,id in DEVICES.items():
 def container(kind):return Path(subprocess.check_output(['xcrun','simctl','get_app_container',id,'com.lisBuatoia.WemuanoneBed',kind],text=True).strip())
 protected=container('data')/'Library/Application Support/Wemua';files=tree(protected);assert files==json.loads((a.baseline/(name+'-files.json')).read_text()),name+' protected bytes changed; never restore them'
 doc=json.loads((protected/'wemua-state-v1.json').read_text());assert not doc.get('session') and doc['schemaVersion']==1 and doc['wemuaPreferredLanguage']=='en' and not doc.get('coinCreditsByAccount')
 assert tree(container('app')/'H5')==payload and sha(container('app')/'WemuanoneBed')==sha(a.ordinary_app/'WemuanoneBed')
 devices[name]={'UDID':id,'entireProtectedTreeByteIdentical':True,'accounts':len(doc['accounts']),'roomMessages':len(doc.get('roomChats',{}).get('messages',[])),'directMessages':len(doc.get('directMessages',{}).get('messages',[])),'protectedFileCount':len(files),'actualNewDraws':0,'actualNewCredits':0,'loggedOut':True,'language':'en','installedExecutableMatchesOrdinary':True,'installedH5MatchesProduction':True,'protectedFilesSHA256':files}
result={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'readOnly':True,'schema':1,'bridgeMethods':26,'productionFiles':len(payload),'distSyncQAOrdinaryInstalledEqual':True,'ordinaryAppHasNoStoreKitTestOrConfigurationOrTestBundles':True,'original82And37PointCoinsByteIdentical':True,'iapMapHasNoReferencePrices':True,'devices':devices,'productionSHA256':payload,'ordinaryExecutableSHA256':sha(a.ordinary_app/'WemuanoneBed')}
a.output.write_text(json.dumps(result,indent=2)+'\n');print('Three dedicated devices: protected files unchanged; installed ordinary Release and',len(payload),'production files match')
