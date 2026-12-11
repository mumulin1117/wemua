#!/usr/bin/env python3
"""从归档的蓝湖 SVG 中提取原始 PNG，写入对应的 H5 表情目录。"""
import base64
import hashlib
import json
from pathlib import Path
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[2]
design = root / 'docs/verification/p4c-expressions/design/slices'
path = root / 'h5/resources/expressions.json'
catalog = json.loads(path.read_text())
for index, item in enumerate(catalog, 1):
    tree = ET.fromstring((design / f'expression-{index:02d}.svg').read_bytes())
    images = [e for e in tree.iter() if e.tag.split('}')[-1] == 'image']
    if len(images) != 1:
        raise ValueError('Expected one original raster per expression')
    image = images[0]
    href = image.attrib['{http://www.w3.org/1999/xlink}href']
    if not href.startswith('data:image/png;base64,'):
        raise ValueError('External or non-PNG expression is not allowed')
    data = base64.b64decode(href.split(',', 1)[1], validate=True)
    if not data.startswith(b'\x89PNG\r\n\x1a\n'):
        raise ValueError('Invalid embedded PNG')
    output = root / item['foregroundSource']
    output.write_bytes(data)
    item.update(foregroundSource=str(output.relative_to(root)),
                foregroundLayer=image.attrib['id'],
                foregroundSHA256=hashlib.sha256(data).hexdigest())
path.write_text(json.dumps(catalog, indent=2) + '\n')
print('Extracted 12 original foreground PNGs from local source slices.')
