import {test,expect} from '@playwright/test';
import {validateNavigation} from '../src/business/rules';
import fixture from './fixtures/social-safety.json' with {type:'json'};
function navigation(route:any){return {selectedTab:'plaza',directory:'room',feed:'forYou',stacks:{plaza:[route]},offsets:{},search:{}} as any;}
test('report route preserves the submission and target as independent stable IDs',()=>{
 for(const kind of ['post','reply','user','room'])expect(()=>validateNavigation(navigation({page:'report',id:fixture.submissionID,targetKind:kind,targetID:fixture.postB}))).not.toThrow();
 expect(()=>validateNavigation(navigation({page:'blockedUsers'}))).not.toThrow();
});
test('invalid report IDs, missing context and unknown target kinds cannot be persisted as report routes',()=>{
 for(const r of [{page:'report'},{page:'report',id:fixture.submissionID,targetKind:'unknown',targetID:fixture.postB},{page:'report',id:fixture.submissionID,targetKind:'post',targetID:'not-an-id'},{page:'report',id:'not-an-id',targetKind:'reply',targetID:fixture.postB}])expect(()=>validateNavigation(navigation(r))).toThrow();
});
