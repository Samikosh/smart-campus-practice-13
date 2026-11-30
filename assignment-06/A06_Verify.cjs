/* Run with Node.js from any folder. Both HTML files must be beside this file. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { performance } = require('node:perf_hooks');
function scripts(file) {
  const html = fs.readFileSync(path.join(__dirname,file),'utf8');
  return Array.from(html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi), m=>({attributes:m[1],source:m[2]}));
}
const code = scripts('A06_Code.html'), low = scripts('A06_LowCode.html');
const check = vm.runInNewContext(code.find(s=>s.attributes.includes('logic')).source+';check');
const schema = JSON.parse(low[0].source);
const vendor={exports:{}};
vm.runInNewContext(low[1].source,{module:vendor,exports:vendor.exports,setTimeout,clearTimeout,console});
const model = new vendor.exports.Model(schema);
const cases = [[720,30,false,"FREE"],[630,30,false,"OVERLAP"],[630,30,true,"BLOCKED"],[540,30,false,"START"],[541,59,false,"FREE"],[660,120,false,"FREE"],[720,121,false,"DURATION"],[720,0,false,"DURATION"],[1439,1,false,"FREE"],[1439,2,false,"DURATION"],[660,1.5,false,"DURATION"],[null,30,false,"START"],[720,30,false,"FREE"]];
const observations = cases.map(([start,duration,blocked,expected],index)=>{
  let t=performance.now();
  const js = check(start,duration,blocked);
  const jsMs=performance.now()-t;
  t=performance.now();
  model.setValue('start',start);
  model.setValue('duration',duration);
  model.setValue('blocked',blocked);
  const lowCode=model.getValue('code');
  const available=model.getValue('available');
  const shown=model.getQuestionByName('message_'+expected).isVisible;
  const lowMs=performance.now()-t;
  return {case:index+1,start,duration,blocked,expected,js,lowCode,pass:js===expected && lowCode===expected && available===(expected==='FREE') && shown,jsMs,lowMs};
});
console.table(observations);
assert.ok(observations.every(row=>row.pass),'One or more acceptance cases failed');
for (const key of ['jsMs','lowMs']) {
  console.log(key,observations.reduce((sum,row)=>sum+row[key],0).toFixed(3));
}
