import ts from 'typescript';import fs from 'node:fs';
const root=new URL('./',import.meta.url);
const player=ts.transpileModule(fs.readFileSync(new URL('../../src/services/vapPlayer.ts',root),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText.replace('export class VapPlayer','class VapPlayer');
const probe=fs.readFileSync(new URL('expression-probe.js',root),'utf8');
const path=new URL('platform.json',root),fixture=JSON.parse(fs.readFileSync(path,'utf8'));
const catalog=JSON.parse(fs.readFileSync(new URL('../../src/generated/expressions.json',root),'utf8'));
fixture.expressionProbe={javascript:player+'\n'+probe,catalog:catalog.map(({id,info})=>({id,info}))};
fs.writeFileSync(path,JSON.stringify(fixture,null,2)+'\n');
// This generated copy is test-only, never placed in the production bundle.
fs.rmSync(new URL('vap-player.js',root),{force:true});
