"""只读核对布局调整没有修改账号或业务数据，结果不包含用户正文或凭证。"""
from pathlib import Path
import json,subprocess,hashlib
root=Path(__file__).resolve().parents[4]
out=Path(__file__).resolve().parent.parent
rows=json.loads((out/'protected-before.json').read_text())
results=[]
for row in rows:
    folder=Path(subprocess.check_output(['xcrun','simctl','get_app_container',row['device'],row['bundle'],'data'],text=True).strip())/'Library/Application Support/Wemua'
    files={str(p.relative_to(folder)):hashlib.sha256(p.read_bytes()).hexdigest() for p in folder.rglob('*') if p.is_file()}
    changes=sorted(name for name in set(files)|set(row['files']) if files.get(name)!=row['files'].get(name))
    result={'device':row['name'],'bundle':row['bundle'],'changedFiles':changes}
    if row['bundle'].endswith('Auth20261201'):
        before=json.loads((Path('/private/tmp/wemua-home-layers-private')/(row['name']+'.json')).read_text())
        after=json.loads((folder/'wemua-state-v1.json').read_text())
        keys=sorted(k for k in set(before)|set(after) if before.get(k)!=after.get(k))
        result['changedRootKeys']=keys
        result['businessUnchanged']=all(before.get(k)==after.get(k) for k in set(before)|set(after) if k!='h5NavigationByAccount')
        result['posts']=len(after['community']['posts'])
        assert result['businessUnchanged'] and not [name for name in changes if name!='wemua-state-v1.json'],result
    else:
        result['unchanged']=not changes
        assert result['unchanged'],result
    results.append(result)
manifest=json.loads((root/'h5/dist/bundle-manifest.json').read_text())
for row in rows:
    if not row['bundle'].endswith('Auth20261201'):continue
    app=Path(subprocess.check_output(['xcrun','simctl','get_app_container',row['device'],row['bundle'],'app'],text=True).strip())
    assert all(hashlib.sha256((app/'H5'/item['file']).read_bytes()).hexdigest()==item['sha256'] for item in manifest['files'])
(out/'data-audit.json').write_text(json.dumps({'results':results,'installedH5ManifestFiles':len(manifest['files'])},indent=2)+'\n')
print('All business domains and protected files unchanged; only H5 navigation may differ')
