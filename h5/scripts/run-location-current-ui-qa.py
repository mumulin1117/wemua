#!/usr/bin/env python3
"""Run one actual UI scenario; inject explicit simulator coordinates only at recorded checkpoints."""
from pathlib import Path
import argparse,datetime,json,subprocess,time
ROOT=Path(__file__).resolve().parents[2]
DEVICES={'se':'7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F','max':'6238E15B-1AA1-4A31-8981-C743DD1F2791'}
p=argparse.ArgumentParser(description=__doc__);p.add_argument('device',choices=DEVICES);p.add_argument('--derived',required=True);p.add_argument('--result',required=True);p.add_argument('--log',type=Path,required=True);p.add_argument('--events',type=Path,required=True);a=p.parse_args();uid=DEVICES[a.device]
fixture=json.loads((ROOT/'h5/tests/fixtures/platform.json').read_text())['roomLocationCurrentUI'];point=f"{fixture['latitude']},{fixture['longitude']}"
args=['xcodebuild','test-without-building','-project','WemuanoneBed/WemuanoneBed.xcodeproj','-scheme','WemuaAuthQA','-configuration','Release','-destination','platform=iOS Simulator,id='+uid,'-derivedDataPath',a.derived,'-parallel-testing-enabled','NO','-only-testing:WemuaAuthUITests/WemuaH5UITests/test40LocationAllowActualOneShotAgeAndBackgroundPreserveNoBusinessWrite','-resultBundlePath',a.result,'CODE_SIGNING_ALLOWED=NO']
events=[];seen=set();markers=['WEMUA_CURRENT_FIX_INITIAL','WEMUA_CURRENT_FIX_RETRY','WEMUA_CURRENT_FIX_REFRESH']
with a.log.open('w') as out:
 job=subprocess.Popen(args,cwd=ROOT,stdout=out,stderr=subprocess.STDOUT)
 try:
  while job.poll() is None:
   text=a.log.read_text(errors='replace')
   for marker in markers:
    if marker in text and marker not in seen:
     seen.add(marker);subprocess.run(['xcrun','simctl','location',uid,'set',point],check=True,capture_output=True)
     event={'marker':marker,'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'action':'explicit simctl coordinate set; not a fabricated native callback'};events.append(event);print(json.dumps(event),flush=True)
   time.sleep(.25)
 finally:
  if job.poll() is None:job.terminate();job.wait()
  clear=subprocess.run(['xcrun','simctl','location',uid,'clear'],capture_output=True)
  privacy=[subprocess.run(['xcrun','simctl','privacy',uid,'reset',service,'com.lisBuatoia.WemuanoneBed'],capture_output=True).returncode==0 for service in ['location','location-always']]
  a.events.parent.mkdir(parents=True,exist_ok=True);a.events.write_text(json.dumps({'device':a.device,'coordinateSource':fixture['provenance'],'events':events,'simulatedLocationCleared':clear.returncode==0,'specificAppLocationResetCommandsSucceeded':all(privacy),'exitCode':job.returncode},indent=2)+'\n')
raise SystemExit(job.returncode)
