const {Model}=require('survey-core'), fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const load=(file,expr)=>vm.runInNewContext(fs.readFileSync('dist/'+file,'utf8')+';'+expr);
const [check,booking]=load('rules.js','[check,booking]'),schema=load('model.js','JSON.stringify(schema)');
const s=new Model(JSON.parse(schema)),before=JSON.stringify(booking),workflow=s.getQuestionByName('code').expression;
const results=[];
for(const [start,duration,blocked,expected] of [[720,30,false,'FREE'],[630,30,false,'OVERLAP'],[720,30,true,'BLOCKED'],[720,0,false,'DURATION'],[720,121,false,'DURATION'],[500,30,false,'START'],[660,30,false,'FREE']]){
 s.data={start,duration,blocked};results.push([start,duration,blocked,expected,check(start,duration,blocked),s.getValue('code')]);
}
results.push(['repeat checks','—','—','UNCHANGED',before===JSON.stringify(booking)?'UNCHANGED':'CHANGED',s.getQuestionByName('code').expression===workflow?'UNCHANGED':'CHANGED']);
console.table(results);fs.writeFileSync('results.json',JSON.stringify(results));for(const r of results){assert.equal(r[3],r[4]);assert.equal(r[3],r[5]);}
