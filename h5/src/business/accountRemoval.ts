import schema from '../data/ownership-schema-v1.json' with {type:'json'};
import type { Document, RawAccount } from './models';
import { requireRule } from './rules';

type Match = {key:string[];set:string};
type Rule = {op:string;path:string[];any?:Match[];set?:string;part?:string;destination?:string[];keyField?:string};
type Sets = Record<string,Set<string>>;
const uuid=/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i;
const normalized=(value:string,set:string)=>set==='emails'?value.toLowerCase():value.toUpperCase();
const object=(value:unknown):value is Record<string,any>=>!!value&&typeof value==='object'&&!Array.isArray(value);
function matches(value:unknown,any:Match[]|undefined,sets:Sets):boolean {
 if(!any)return true;
 return any.some(rule=>{
  let field:any=value;for(const key of rule.key)field=object(field)?field[key]:undefined;
  return typeof field==='string'&&!!sets[rule.set]?.has(normalized(field,rule.set));
 });
}
/** Generic traversal of the H5-owned ownership schema. Missing optional fields are untouched. */
function visit(root:any,path:string[],ownerID:string,apply:(parent:any,key:string|number,value:any)=>void){
 const walk=(value:any,index:number,parent:any,key:string|number)=>{
  if(value===undefined||value===null)return;
  if(index===path.length){if(value!==undefined)apply(parent,key,value);return;}
  requireRule(object(value)||Array.isArray(value),'deletion.unsupportedState');
  const part=path[index]!;
  if(part==='*'){
   if(Array.isArray(value))value.forEach((child,k)=>walk(child,index+1,value,k));
   else for(const k of Object.keys(value))walk(value[k],index+1,value,k);
  }else {requireRule(object(value),'deletion.unsupportedState');const map=value as Record<string,any>,k=part==='@'?ownerID:part;walk(map[k],index+1,value,k);}
 };
 walk(root,0,null,'');
}
export type RemovalPlan={version:1;ownerID:string;email:string;sets:Record<string,string[]>};
/** Vue owns the graph policy; native executes the same immutable schema over
 * protected rows which must never be exported to this account. */
export function planAccountRemoval(documents:unknown[],owner:{id:string;email:string},prior?:RemovalPlan):RemovalPlan{
 requireRule(uuid.test(owner.id)&&!!owner.email,'deletion.invalid');
 const ownerID=owner.id.toUpperCase();
 const sets:Sets=Object.fromEntries(schema.sets.map(key=>[key,new Set(prior?.sets[key]??[])]));
 sets.owners!.add(owner.id.toUpperCase());sets.emails!.add(owner.email.toLowerCase());
 for(const source of schema.sources)for(const doc of documents)visit(doc,source.path,ownerID,(parent,key,value)=>{
  requireRule(Array.isArray(value),'deletion.unsupportedState');
  for(const row of value){requireRule(object(row),'deletion.unsupportedState');if(matches(row,'any' in source?source.any:undefined,sets)){
   const id=row[source.idKey];requireRule(typeof id==='string'&&uuid.test(id),'deletion.unsupportedState');sets[source.set]!.add(id.toUpperCase());
  }}
 });
 return {version:1,ownerID:owner.id.toUpperCase(),email:owner.email,sets:Object.fromEntries(Object.entries(sets).map(([key,value])=>[key,[...value].sort()]))};
}
export function applyAccountRemoval<T>(document:T,plan:RemovalPlan):T{
 const out=JSON.parse(JSON.stringify(document));
 const sets:Sets=Object.fromEntries(Object.entries(plan.sets).map(([key,values])=>[key,new Set(values)]));
 for(const rule of schema.rules as Rule[])visit(out,rule.path,plan.ownerID,(parent,key,value)=>{
  const contains=(text:string)=>!!sets[rule.set!]?.has(normalized(text,rule.set!));
  if(rule.op==='rows'){
   requireRule(Array.isArray(value)&&value.every(object),'deletion.unsupportedState');parent[key]=value.filter(row=>!matches(row,rule.any,sets));
  }else if(rule.op==='keys'){
   requireRule(object(value),'deletion.unsupportedState');
   for(const k of Object.keys(value)){const parts=rule.part==='tokens'?k.split(':'):[rule.part==='prefix'?k.split(':')[0]!:rule.part==='suffix'?k.split(':').at(-1)!:k];if(parts.some(contains))delete value[k];}
  }else if(rule.op==='strings'){
   requireRule(Array.isArray(value)&&value.every(v=>typeof v==='string'),'deletion.unsupportedState');parent[key]=value.filter(v=>!contains(v));
  }else if(rule.op==='object'){
   requireRule(object(value),'deletion.unsupportedState');if(matches(value,rule.any,sets))delete parent[key];
  }else if(rule.op==='string'){
   requireRule(typeof value==='string','deletion.unsupportedState');if(contains(value))delete parent[key];
  }else if(rule.op==='false'){
   requireRule(typeof value==='boolean','deletion.unsupportedState');parent[key]=false;
  }else if(rule.op==='drop'){
   delete parent[key];
  }else if(rule.op==='park'){
   requireRule(object(value)&&rule.destination?.length===1&&typeof value[rule.keyField!]==='string','deletion.unsupportedState');
   const destination=rule.destination[0]!;out[destination]??={};requireRule(object(out[destination]),'deletion.unsupportedState');out[destination][value[rule.keyField!]]=value;delete parent[key];
  }else requireRule(false,'deletion.invalid');
 });
 return out;
}
export function prepareAccountRemoval(document:Document,owner:RawAccount){
 const plan=planAccountRemoval([document],owner);
 return {plan,document:applyAccountRemoval(document,plan)};
}
