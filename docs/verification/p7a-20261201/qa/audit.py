# -*- coding: utf-8 -*-
"""只读核对本批保护文件和隔离QA包；结果仅写入本批证据目录。"""
from pathlib import Path
import hashlib
import json
import subprocess

workspace = Path(__file__).resolve().parents[4]
evidence = Path(__file__).resolve().parent.parent
manifest = json.loads((workspace / 'h5/dist/bundle-manifest.json').read_text())
protected_before = json.loads((evidence / 'protected-before.json').read_text())
protected = []
for item in protected_before:
    directory = Path(item['businessDirectory'])
    after = {}
    for file in directory.rglob('*'):
        if file.is_file():
            after[str(file.relative_to(directory))] = hashlib.sha256(file.read_bytes()).hexdigest()
    differences = []
    for file in set(after) | set(item['files']):
        if after.get(file) != item['files'].get(file):
            differences.append(file)
    protected.append({'device': item['device'], 'bundle': item['bundle'],
                      'files': len(after), 'unchanged': not differences, 'differences': differences})
(evidence / 'protected-after.json').write_text(json.dumps(protected, indent=2) + '\n')

installed = []
data_audit = []
devices = [('SE', '7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F'),
           ('ProMax', '7FFAAE90-E053-4A88-A6F1-BA6D8556BD40')]
bundles = ['com.lisBuatoia.WemuaP7Final20261201', 'com.lisBuatoia.WemuaP7Auth20261201']
for name, device in devices:
    for bundle in bundles:
        package = Path(subprocess.check_output(
            ['xcrun', 'simctl', 'get_app_container', device, bundle, 'app'], text=True).strip())
        differences = []
        for item in manifest['files']:
            file = package / 'H5' / item['file']
            if not file.exists() or hashlib.sha256(file.read_bytes()).hexdigest() != item['sha256']:
                differences.append(item['file'])
        installed.append({'device': name, 'bundle': bundle, 'files': len(manifest['files']),
                          'matching': not differences, 'differences': differences})
        container = Path(subprocess.check_output(
            ['xcrun', 'simctl', 'get_app_container', device, bundle, 'data'], text=True).strip())
        directory = container / 'Library/Application Support/Wemua'
        document = json.loads((directory / 'wemua-state-v1.json').read_text())
        accounts = document.get('accounts', [])
        owner = next((account for account in accounts if account.get('nickname') == 'P7 Cloud'), {})
        owner_id = owner.get('id')
        book = document.get('skySecretsByAccount', {}).get(owner_id, {})
        draws = book.get('draws', [])
        if isinstance(draws, dict):
            draws = list(draws.values())
        safety = document.get('socialSafetyByAccount', {}).get(owner_id, {})
        hashes = {}
        for file in directory.rglob('*'):
            if file.is_file():
                hashes[str(file.relative_to(directory))] = hashlib.sha256(file.read_bytes()).hexdigest()
        # 不输出邮箱、口令、盐、凭证或完整业务正文。
        data_audit.append({'device': name, 'bundle': bundle,
                           'schemaVersion': document.get('schemaVersion'),
                           'accounts': len(accounts), 'qaAvatar': owner.get('avatarID'),
                           'qaFirstMood': owner.get('firstMood'),
                           'roomMessages': len(document.get('roomChats', {}).get('messages', [])),
                           'qaRoomMessages': sum(message.get('authorID') == owner_id for message in document.get('roomChats', {}).get('messages', [])),
                           'qaRoomMemberships': sum(owner_id in room.get('memberIDs', []) for room in document.get('roomDirectory', {}).get('rooms', [])),
                           'qaPosts': sum(post.get('authorID') == owner_id for post in document.get('community', {}).get('posts', [])),
                           'qaDraws': len(draws),
                           'qaPaidDraws': sum(draw.get('mode') == 'coins' for draw in draws),
                           'creditRecords': sum(len(rows) for rows in document.get('coinCreditsByAccount', {}).values()),
                           'qaReports': len(safety.get('reports', [])),
                           'qaBlocks': len(safety.get('blocks', [])),
                           'ownershipRemovalPresent': bool(document.get('ownershipRemoval')),
                           'fileHashes': hashes})
(evidence / 'installed-bundle-audit.json').write_text(json.dumps(installed, indent=2) + '\n')
(evidence / 'isolated-data-after.json').write_text(json.dumps(data_audit, ensure_ascii=False, indent=2) + '\n')
assert all(item['unchanged'] for item in protected), '原保护文件发生变化，需调查，不能覆盖基线'
assert all(item['matching'] for item in installed), '实际安装包与生产资源不同'
print('Protected files unchanged:', sum(item['files'] for item in protected))
print('Installed QA bundles match:', len(installed), 'x', len(manifest['files']))
