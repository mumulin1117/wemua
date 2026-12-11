#!/usr/bin/env python3
"""Export named location QA screenshots and summary only; leave raw runner artifacts outside repo."""
from pathlib import Path
import argparse,hashlib,json,re,shutil,subprocess,tempfile
p=argparse.ArgumentParser(description=__doc__);p.add_argument('result',type=Path);p.add_argument('output',type=Path);p.add_argument('--prefix',default='LUI');a=p.parse_args();assert not a.output.exists(),'Keep previous batches immutable';a.output.mkdir(parents=True)
summary=json.loads(subprocess.check_output(['xcrun','xcresulttool','get','test-results','summary','--path',str(a.result),'--format','json'],text=True));(a.output/'summary.json').write_text(json.dumps(summary,indent=2)+'\n')
items=[]
with tempfile.TemporaryDirectory(prefix='wemua-location-evidence-') as temp:
 subprocess.run(['xcrun','xcresulttool','export','attachments','--path',str(a.result),'--output-path',temp],check=True,capture_output=True)
 for row in json.loads((Path(temp)/'manifest.json').read_text()):
  for item in row.get('attachments',[]):
   name=item['suggestedHumanReadableName'];source=Path(temp)/item['exportedFileName']
   if not name.startswith(a.prefix) or not source.suffix=='.png':continue
   clean=re.split(r'_\d+_',name)[0]+'.png';dest=a.output/clean;assert not dest.exists();shutil.copyfile(source,dest)
   items.append({'name':clean,'sourceName':name,'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'deviceID':item['deviceId'],'timestamp':item['timestamp']})
(a.output/'screenshots.json').write_text(json.dumps(items,indent=2)+'\n');print(summary['result'],summary['passedTests'],summary['failedTests'],len(items),'named screenshots')
