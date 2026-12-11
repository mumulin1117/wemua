#!/usr/bin/env python3
"""Read-only original PNG/source/bundle verification. No app data access."""
import argparse,hashlib,json,struct
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
p=argparse.ArgumentParser(description=__doc__);p.add_argument('--app',type=Path,required=True);p.add_argument('--output',type=Path,required=True);a=p.parse_args()
assert not a.output.exists()
spec=json.loads((ROOT/'h5/resources/sky-shuffle.json').read_text());contract=json.loads((ROOT/'docs/h5-migration/contracts.json').read_text())['skyShuffleSequence']
assert spec['durationMs']==4000 and spec['loop'] is False and contract['durationSeconds']==4 and contract['loop'] is False
roots=[ROOT/'h5/public/sky-shuffle',ROOT/'h5/dist/sky-shuffle',ROOT/'WemuanoneBed/WemuanoneBed/H5/sky-shuffle',a.app/'H5/sky-shuffle']
expected={f'card_{i:04d}.png' for i in range(90)}
for folder in roots:assert {f.name for f in folder.iterdir() if f.is_file()}==expected
records=[]
for i,row in enumerate(spec['frames']):
 assert row['file']==f'card_{i:04d}.png'
 source=ROOT/spec['source']/row['file'];data=source.read_bytes();assert data[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',data[16:24])==(800,800)
 assert data[24:26]==bytes([8,6])
 digest=hashlib.sha256(data).hexdigest();assert digest==row['sha256']
 for folder in roots:assert hashlib.sha256((folder/row['file']).read_bytes()).hexdigest()==digest
 records.append({'file':row['file'],'sha256':digest})
result={'readOnly':True,'originalPNGCount':90,'originalRGBA800x800':True,'allBundledPNGsByteIdentical':True,'durationMs':4000,'loop':False,'derivedAverageFPS':22.5,'timingSource':'User confirmed total duration, not original export fps','frames':records}
a.output.write_text(json.dumps(result,indent=2)+'\n');print('90 original RGBA PNGs are byte-identical in public/dist/sync/ordinary App; 4s once contract matches')
