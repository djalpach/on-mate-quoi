import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(script);
const code=html.slice(html.indexOf('const officialCurated='),html.indexOf('let curated='));
const draw=html.slice(html.indexOf('async function curatedCandidates'),html.indexOf("$('cardShare').onclick"));
const {official,merge,select}=vm.runInNewContext(code+draw+';({official:officialCurated,merge:mergeSelection,select:curatedCandidates})',globalThis);
assert.equal(official.length,225);
assert.equal(new Set(official.map(x=>x.id)).size,225);
for(const x of official){
  assert.ok(Number.isInteger(x.id)&&x.title&&Number.isInteger(x.year));
  assert.equal(x.review,'');
  assert.equal(x.url,'');
}
for(const id of [281,4105,2666,7299,9566,9972,169,9739,9619,847,1598,948,1368,9516,9542,3682,9563,629,22073,671039,9333,98,500,807,17667,4911,9276,1091])
  assert.ok(official.some(x=>x.id===id));
assert.equal(official.find(x=>x.id===1571766).title,'Kraken');
assert.equal(official.filter(x=>x.title==='Gladiator').length,2);
const merged=merge([{id:281,title:'ancien',review:'local',url:''},{id:99999999,title:'local'}]);
assert.equal(merged.length,226);
assert.equal(merged[0].year,1995);
assert.equal(merged[0].review,'local');
globalThis.curated=official;
globalThis.seen=new Set([281]);
globalThis.current=4105;
let calls=0;
globalThis.api=async path=>{
  const id=Number(path.split('/')[1]);
  if(++calls===1)throw Error('indisponible');
  return {id,vote_average:8,genres:[{id:1}],release_date:'1995-01-01',runtime:100,'watch/providers':{results:{FR:{flatrate:[{provider_id:2}]}}}};
};
const filters={'vote_average.gte':7,with_genres:'1',with_watch_providers:'2','with_runtime.lte':110,'primary_release_date.gte':'1990-01-01','primary_release_date.lte':'1999-12-31'};
const result=await select(filters);
assert.equal(calls,5);
assert.equal(result.length,4);
for(const x of result)assert.ok(!seen.has(x.id)&&x.id!==current&&official.find(f=>f.id===x.id).year>=1990);
for(const extra of [{with_genres:'3'},{with_watch_providers:'4'},{'vote_average.gte':9},{'with_runtime.lte':90}])
  assert.equal((await select({...filters,...extra})).length,0);
console.log('Catalogue, fusion, tirage et filtres OK');
