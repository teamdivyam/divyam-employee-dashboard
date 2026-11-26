import test from 'node:test';
import assert from 'node:assert/strict';
import {companyRequirementContinuation as choose} from '../src/Pages/dashboard/Inventory/Essentials/companyRequirementContinuation.js';
import {saveAllocationContinuation} from '../src/Pages/dashboard/Inventory/Essentials/allocationAmendment.js';
test('missing legacy item creates only new requirements and leaves legacy draft untouched',async()=>{
 const candidate={allocationId:'old',expectedUpdatedAt:'2026-09-08T12:27:00.658Z'};
 const lines=[{allocationId:'old',itemId:'deleted-table'}];const snapshot=JSON.stringify(lines);
 const payload={event:'assigned',status:'Draft',items:[{item:'lamp',requiredQuantity:1,sourceLocation:'main_store'}]};let calls=[];
 const service={createInventoryV2Allocation:async p=>{calls.push(p);return {data:{success:true}}},getInventoryV2AllocationById:()=>{throw Error('must not read or patch orphaned draft')}};
 await saveAllocationContinuation(choose(candidate,lines,[{_id:'lamp'}]),payload,service);
 assert.deepEqual(calls,[payload]);assert.equal(JSON.stringify(lines),snapshot);
});
test('valid latest draft retains continuation and own version',()=>{const candidate={allocationId:'draft',expectedUpdatedAt:'version'};assert.equal(choose(candidate,[{allocationId:'draft',itemId:'a'},{allocationId:'other',itemId:'missing'}],[{_id:'a'}]),candidate)});
test('mixed valid/missing draft never silently drops an existing line',()=>assert.equal(choose({allocationId:'draft'},[{allocationId:'draft',itemId:'a'},{allocationId:'draft',itemId:'missing'}],[{_id:'a'}]),null));
test('absent candidate or unverifiable candidate creates a separate draft',()=>{assert.equal(choose(null,[],[]),null);assert.equal(choose({allocationId:'x'},[],[]),null)});
