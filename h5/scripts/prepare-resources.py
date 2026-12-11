#!/usr/bin/env python3
"""从 H5 工程内的原始文件生成随 App 离线分发的资源。"""
import hashlib, json, pathlib, re, shutil
root = pathlib.Path(__file__).resolve().parents[2]
web = root / 'h5'
resources = web / 'resources'
out = web / 'public'
out.mkdir(exist_ok=True)
assets = out / 'images'; assets.mkdir(exist_ok=True)
manifest = []; names = {}
iap_source = resources / 'iap-product-catalog.json'
iap = json.loads(iap_source.read_text())
iap_products = [
    {'productID': row['productID'], 'coins': row['coins'], 'displayPrice': row['providedPrice']}
    for row in iap['products']
]
assert len(iap_products) == 7
assert len({row['productID'] for row in iap_products}) == len(iap_products)
assert all(
    isinstance(row['productID'], str) and row['productID']
    and type(row['coins']) is int and 0 < row['coins'] <= 9_007_199_254_740_991
    and isinstance(row['displayPrice'], str) and row['displayPrice'].strip()
    for row in iap_products
)
iap_payload = {
    'version': 1,
    'currencyID': 'coins',
    'products': [{'productID': row['productID'], 'coins': row['coins']} for row in iap_products],
}
iap_target=out/'iap-products.json';iap_target.write_text(json.dumps(iap_payload,indent=2)+'\n')
manifest.append({'file':'iap-products.json','source':str(iap_source.relative_to(root)),'sha256':hashlib.sha256(iap_target.read_bytes()).hexdigest()})
ownership = web/'src/data/ownership-schema-v1.json'
shutil.copyfile(ownership,out/'ownership-schema-v1.json')
manifest.append({'file':'ownership-schema-v1.json','source':str(ownership.relative_to(root)),'sha256':hashlib.sha256(ownership.read_bytes()).hexdigest()})
friends = web / 'src/data/test-friends.json'
shutil.copyfile(friends, out / friends.name)
manifest.append({'file': friends.name, 'source': str(friends.relative_to(root)), 'sha256': hashlib.sha256(friends.read_bytes()).hexdigest()})
feed_source=web/'src/data/feed-demo-catalog.json'
feed=json.loads(feed_source.read_text())
post_ids = [post['id'] for post in feed['posts']]
assert feed['version'] == 1 and post_ids and len(set(post_ids)) == len(post_ids)
assert set(post_ids) == set(feed['surfaceByPostID'])
shutil.copyfile(feed_source,out/'feed-demo-catalog.json')
manifest.append({'file':'feed-demo-catalog.json','source':str(feed_source.relative_to(root)),'sha256':hashlib.sha256(feed_source.read_bytes()).hexdigest()})
# 下架的动态音频不能留在 Vite 自动复制的生成目录。
shutil.rmtree(out/'demo-audio', ignore_errors=True)
# 文件名沿用页面和已保存记录引用的资源 ID。
for source in sorted((resources / 'images').iterdir()):
    if not source.is_file() or source.suffix.lower() not in ('.png', '.jpg', '.jpeg', '.svg', '.webp'):
        continue
    if source.stem in names:
        raise ValueError(f'Duplicate image ID: {source.stem}')
    target = assets / source.name
    shutil.copyfile(source, target)
    names[source.stem] = './images/' + target.name
    manifest.append({'id': source.stem, 'file': str(target.relative_to(out)), 'source': str(source.relative_to(root)), 'sha256': hashlib.sha256(target.read_bytes()).hexdigest()})
for item in json.loads((web/'resources/local-images.json').read_text()):
    source = (root/item['source']).resolve()
    extension = source.suffix.lower()
    if not source.is_relative_to(resources) or not source.is_file() or extension not in ('.png', '.jpg') or item['id'] in names:
        raise ValueError('Invalid or duplicate local image source')
    target = assets/(item['id']+extension); shutil.copyfile(source,target)
    names[item['id']] = './images/'+target.name
    manifest.append({'id':item['id'],'file':str(target.relative_to(out)), 'source':str(source.relative_to(root)), 'logicalSize':item['logicalSize'], 'sha256':hashlib.sha256(target.read_bytes()).hexdigest()})
for post in feed['posts']:
    for asset in post['photoAssets']:
        if asset not in names:
            raise ValueError(f"Missing bundled photo {asset} for post {post['id']}")
# 清除旧构建拷贝的图片，避免已下架的照片被 Vite 再次打包。这里只处理生成目录。
registered_images = {pathlib.Path(path).name for path in names.values()}
for previous_image in assets.iterdir():
    if previous_image.is_file() and previous_image.name not in registered_images:
        previous_image.unlink()
fonts = out/'fonts'; fonts.mkdir(exist_ok=True)
expressions = out/'expressions'; expressions.mkdir(exist_ok=True)
catalog = []
for item in json.loads((web/'resources/expressions.json').read_text()):
    name = item['id']
    if not re.fullmatch(r'weather-expression-\d{2}', name):
        raise ValueError('Invalid expression resource ID')
    folder = (root/item['source']).resolve()
    if not folder.is_relative_to(resources):
        raise ValueError('Invalid expression directory')
    config = json.loads((folder/'vapc.json').read_text())
    if config['info'] != item['info']:
        raise ValueError('Expression resource configuration changed')
    for source, suffix in [(folder/'video.mp4','.mp4'),(folder/'vapc.json','.json'),(root/item['gridSource'],'.png'),(root/item['foregroundSource'],'.poster.png')]:
        source = source.resolve()
        if not source.is_relative_to(resources) or not source.is_file():
            raise ValueError('Invalid local expression resource')
        if suffix == '.poster.png' and hashlib.sha256(source.read_bytes()).hexdigest() != item['foregroundSHA256']:
            raise ValueError('Original embedded expression PNG changed')
        target = expressions/(name+suffix); shutil.copyfile(source,target)
        manifest.append({'id':name,'file':str(target.relative_to(out)), 'source':str(source.relative_to(root)), 'sha256':hashlib.sha256(target.read_bytes()).hexdigest()})
    catalog.append({'id':name,'grid':'./expressions/'+name+'.png','poster':'./expressions/'+name+'.poster.png','video':'./expressions/'+name+'.mp4','info':config['info']})
for source in sorted((resources / 'fonts').iterdir()):
    if source.is_file():
        shutil.copyfile(source,fonts/source.name)
        manifest.append({'file':'fonts/'+source.name,'source':str(source.relative_to(root)), 'sha256':hashlib.sha256(source.read_bytes()).hexdigest()})
completions = out/'sky-completions'; completions.mkdir(exist_ok=True)
completion_catalog=[]
for item in json.loads((web/'resources/sky-completions.json').read_text()):
    name=item['id']; folder=(root/item['source']).resolve()
    if name not in ('cloud_friend','moon_dreamer','aurora_muse','eclipse_prince') or not folder.is_relative_to(resources):
        raise ValueError('Invalid completion resource identity')
    config=json.loads((folder/'vapc.json').read_text())
    if config['info'] != {'v':2,'f':125,'w':750,'h':1334,'fps':20,'videoW':1136,'videoH':1344,'aFrame':[754,0,375,667],'rgbFrame':[0,0,750,1334],'isVapx':0,'orien':0}:
        raise ValueError('Original completion export changed; revalidate before packing')
    for filename,suffix in [('video.mp4','.mp4'),('vapc.json','.json')]:
        source=folder/filename; target=completions/(name+suffix); shutil.copyfile(source,target)
        manifest.append({'id':'sky-completion-'+name,'file':str(target.relative_to(out)),'source':str(source.relative_to(root)),'sha256':hashlib.sha256(target.read_bytes()).hexdigest()})
    completion_catalog.append({'id':name,'video':'./sky-completions/'+name+'.mp4','info':config['info']})
shuffle_spec=json.loads((web/'resources/sky-shuffle.json').read_text())
assert shuffle_spec['durationMs']==4000 and shuffle_spec['loop'] is False and len(shuffle_spec['frames'])==90
shuffle=out/'sky-shuffle';shuffle.mkdir(exist_ok=True)
shuffle_frames=[]
for i,item in enumerate(shuffle_spec['frames']):
    assert item['file']==f'card_{i:04d}.png'
    source=root/shuffle_spec['source']/item['file']; target=shuffle/item['file']
    assert source.resolve().is_relative_to(resources) and hashlib.sha256(source.read_bytes()).hexdigest()==item['sha256']
    shutil.copyfile(source,target)
    manifest.append({'id':'sky-shuffle-'+str(i),'file':str(target.relative_to(out)),'source':str(source.relative_to(root)),'sha256':item['sha256']})
    shuffle_frames.append('./sky-shuffle/'+item['file'])
generated = web/'src/generated'; generated.mkdir(exist_ok=True)
(generated/'iap-products.json').write_text(json.dumps({**iap_payload, 'products': iap_products}, indent=2) + '\n')
(generated/'assets.json').write_text(json.dumps(names,indent=2)+'\n')
(generated/'expressions.json').write_text(json.dumps(catalog,indent=2)+'\n')
(generated/'sky-completions.json').write_text(json.dumps(completion_catalog,indent=2)+'\n')
(generated/'sky-shuffle.json').write_text(json.dumps({'durationMs':shuffle_spec['durationMs'],'width':shuffle_spec['width'],'height':shuffle_spec['height'],'frames':shuffle_frames},indent=2)+'\n')
(out/'resource-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(f'Copied {len(names)} H5 images and local fonts; Vue owns EN/TH locales and business data.')
