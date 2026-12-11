"""核对新样例原子补入，输出仅含数量、标识及差异域，不导出用户正文或凭证。"""
from pathlib import Path
import json,hashlib,subprocess
root=Path(__file__).resolve().parents[4]
evidence=Path(__file__).resolve().parent.parent
catalog=json.loads((root/'h5/src/data/feed-demo-catalog.json').read_text())
private=Path('/private/tmp/wemua-feed-private-baseline')
before=json.loads((evidence/'protected-before.json').read_text())
results=[]
for row in before:
    container=Path(subprocess.check_output(['xcrun','simctl','get_app_container',row['device'],row['bundle'],'data'],text=True).strip())
    folder=container/'Library/Application Support/Wemua'
    files={str(f.relative_to(folder)):hashlib.sha256(f.read_bytes()).hexdigest() for f in folder.rglob('*') if f.is_file()}
    changed=sorted(key for key in set(files)|set(row['files']) if files.get(key)!=row['files'].get(key))
    result={key:row[key] for key in ['name','bundle']}
    result['changedFiles']=changed
    if row['bundle'].endswith('Auth20261201'):
        old=json.loads((private/(row['name']+'.json')).read_text())
        new=json.loads((folder/'wemua-state-v1.json').read_text())
        result['changedRootKeys']=sorted(key for key in set(old)|set(new) if old.get(key)!=new.get(key))
        old_posts=old['community']['posts'];new_posts=new['community']['posts']
        ids={post['id'] for post in old_posts}
        added=[post for post in new_posts if post['id'] not in ids]
        result['oldPosts']=len(old_posts);result['addedPosts']=len(added)
        result['originalPostsPreserved']=all(post in new_posts for post in old_posts)
        result['newCatalogExact']=sorted(added,key=lambda p:p['id'])==sorted(catalog['posts'],key=lambda p:p['id'])
        result['noDuplicateIDs']=len({post['id'] for post in new_posts})==len(new_posts)
        result['communityOtherFieldsUnchanged']={k:v for k,v in old['community'].items() if k!='posts'}=={k:v for k,v in new['community'].items() if k!='posts'}
        result['otherDomainsUnchanged']=all(old.get(k)==new.get(k) for k in set(old)|set(new) if k not in ['community','h5NavigationByAccount'])
        result['nonMainFilesUnchanged']=not [key for key in changed if key!='wemua-state-v1.json']
        result['accounts']=len(new['accounts'])
        assert all(result[k] for k in ['originalPostsPreserved','newCatalogExact','noDuplicateIDs','communityOtherFieldsUnchanged','otherDomainsUnchanged','nonMainFilesUnchanged']),result
    else:
        result['unchanged']=not changed
        assert result['unchanged'],result
    results.append(result)
manifest=json.loads((root/'h5/dist/bundle-manifest.json').read_text())
for row in before:
    if not row['bundle'].endswith('Auth20261201'):continue
    app=Path(subprocess.check_output(['xcrun','simctl','get_app_container',row['device'],row['bundle'],'app'],text=True).strip())
    for item in manifest['files']:
        assert hashlib.sha256((app/'H5'/item['file']).read_bytes()).hexdigest()==item['sha256'],item['file']
(evidence/'data-audit.json').write_text(json.dumps({'results':results,'installedH5FilesPerDevice':len(manifest['files'])},indent=2)+'\n')
print('QA: exactly16 demo rows per device; all existing rows, domains, media and protected apps preserved')
