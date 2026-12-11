"""只读核对布局调整没有修改账号或业务数据，结果不包含用户正文或凭证。"""
from pathlib import Path
import json,hashlib,plistlib
root=Path(__file__).resolve().parents[4]
out=Path(__file__).resolve().parent.parent
rows=json.loads((out/'protected-before.json').read_text())
results=[]
def container(row, kind):
    # 关闭状态的专用模拟器不能使用get_app_container；按唯一系统元数据只读定位，不启动设备。
    parent=Path.home()/'Library/Developer/CoreSimulator/Devices'/row['device']/'data/Containers'/kind/'Application'
    matches=[]
    for folder in parent.iterdir():
        metadata=folder/'.com.apple.mobile_container_manager.metadata.plist'
        if metadata.is_file() and plistlib.loads(metadata.read_bytes()).get('MCMMetadataIdentifier')==row['bundle']:
            matches.append(folder)
    assert len(matches)==1, '容器元数据不唯一，禁止猜测数据目录'
    return matches[0]
for row in rows:
    folder=container(row,'Data')/'Library/Application Support/Wemua'
    files={str(p.relative_to(folder)):hashlib.sha256(p.read_bytes()).hexdigest() for p in folder.rglob('*') if p.is_file()}
    changes=sorted(name for name in set(files)|set(row['files']) if files.get(name)!=row['files'].get(name))
    result={'device':row['name'],'bundle':row['bundle'],'changedFiles':changes}
    if row['bundle'].endswith('Auth20261201'):
        before=json.loads((Path('/private/tmp/wemua-lists-private')/(row['name']+'.json')).read_text())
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
    apps=list(container(row,'Bundle').glob('*.app'));assert len(apps)==1
    app=apps[0]
    assert all(hashlib.sha256((app/'H5'/item['file']).read_bytes()).hexdigest()==item['sha256'] for item in manifest['files'])
(out/'data-audit.json').write_text(json.dumps({'results':results,'installedH5ManifestFiles':len(manifest['files'])},indent=2)+'\n')
print('All business domains and protected files unchanged; only H5 navigation may differ')
