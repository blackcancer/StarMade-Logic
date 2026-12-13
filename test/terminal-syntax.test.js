/** @fileoverview Independent editing contracts derived from pinned native Display handlers. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {DISPLAY_COMMANDS,DISPLAY_FUNCTIONS,displayVariables,analyzeDisplayText,completeDisplayText} from '../src/terminal/DisplaySyntax.js';
const errors=raw=>analyzeDisplayText(raw).diagnostics.filter(d=>d.severity==='error');

test('native command and function inventory is exact, immutable and includes clamp target semantics',()=>{
 assert.deepEqual(DISPLAY_COMMANDS.map(c=>c.label),['[ADD]','[DEL]','[REPLACEFIRST]','[REPLACEALL]','[=]','[set:]','[unset:]','[WITH]']);
 assert.deepEqual([...DISPLAY_FUNCTIONS],['sin','cos','tan','asin','acos','atan','atan2','abs','round','floor','ceil','sqrt','min','max','pow','mod','clamp']);
 assert.throws(()=>DISPLAY_COMMANDS.push({}));assert.throws(()=>{DISPLAY_COMMANDS[0].insert='wrong';});
 const clamp=completeDisplayText('[=]cl',5).find(item=>item.label==='clamp');assert.equal(clamp.insert,'clamp(0, 1)');assert.match(clamp.detail,/target x/);
});

test('token recognition reconstructs raw text exactly and does not classify embedded commands as execution',()=>{
 for(const raw of ['', 'hello\nworld','[ADD]<script>alert(1)</script>','[unknown] [set:foo=1] suffix','[=]pow(x, 2) - .5 / 2 % 3','[=]a @ b','[DEL]12','[REPLACEFIRST]old[WITH]new','prefix [ADD]suffix','[set:missing] [unset:]','[ADD']){
  assert.equal(analyzeDisplayText(raw).tokens.map(t=>t.text).join(''),raw);
 }
 assert.equal(analyzeDisplayText('prefix [ADD]suffix').tokens.find(t=>t.text==='[ADD]').kind,'text');
 assert.equal(analyzeDisplayText('[ADD]value').tokens[0].kind,'command');
 assert.deepEqual(displayVariables('[set: speed =3][SET:count=1][set:speed=4][set:bad-name=2]'),['speed','count']);
 assert.deepEqual(analyzeDisplayText('[set:foo=2]', ['bar']).variables,['bar','foo']);
});

test('expression checker validates grammar without evaluating values or inventing variable context',()=>{
 for(const expression of ['x+1',' -x + (2*3)/4%2','2^3','.5','1.','pi + e','max(sqrt(-1),2)','min(1,sqrt(-1))','1/0','sin(1,2)'])assert.deepEqual(errors('[=]'+expression),[],expression);
 for(const name of DISPLAY_FUNCTIONS){const args=['atan2','min','max','pow','mod','clamp'].includes(name)?'1,2':'1';assert.deepEqual(errors(`[=]${name}(${args})`),[]);}
 assert.equal(analyzeDisplayText('[=]speed').diagnostics[0].scope,'context');assert.deepEqual(analyzeDisplayText('[=]speed',['speed']).diagnostics,[]);
 for(const expression of ['', '(', '(1','sin(1','max(1)','sin(1,2,3)','bad(1)','1.2.3','1+','@','2^3^2','+'.repeat(257),'('.repeat(33)+'1'+')'.repeat(33)])assert(errors('[=]'+expression).length>0,expression);
 assert.equal(analyzeDisplayText('[=]débit').diagnostics[0].scope,'simulation');
});

test('deletion and replacement distinguish native syntax from unsupported simulator semantics',()=>{
 for(const value of ['0','+1','2147483647','-2147483648'])assert.deepEqual(errors('[DEL]'+value),[]);
 for(const value of ['', '1.5','2147483648','-2147483649','number'])assert.equal(errors('[DEL]'+value)[0].code,'E_DEL');
 assert.equal(analyzeDisplayText('[DEL]-1').diagnostics[0].scope,'context');assert.equal(analyzeDisplayText('[DEL]١').diagnostics[0].scope,'simulation');
 for(const raw of ['[REPLACEALL]old','[REPLACEALL]old[WITH]','[REPLACEFIRST]'])assert.equal(errors(raw)[0].code,'E_REPLACE');
 assert.deepEqual(analyzeDisplayText('[replaceall]old[with]new').diagnostics,[]);
 for(const raw of ['[REPLACEALL]a.*[WITH]x','[REPLACEFIRST]a[WITH]$1','[REPLACEALL][WITH]x']){
  const result=analyzeDisplayText(raw);assert.equal(result.diagnostics[0].scope,'simulation');assert.equal(result.diagnostics[0].severity,'warning');assert.deepEqual(errors(raw),[]);
 }
 assert.equal(analyzeDisplayText('[set:name]').diagnostics[0].code,'W_SET');assert.equal(analyzeDisplayText('[unset: ]').diagnostics[0].code,'W_UNSET');assert.equal(analyzeDisplayText('[ADD').diagnostics[0].code,'W_INCOMPLETE');
});

test('completions use caret-local spans and do not invent inline execution commands',()=>{
 assert.equal(completeDisplayText('',0).length,7);assert(completeDisplayText('[',1).some(v=>v.label==='[ADD]'));
 const addition=completeDisplayText('[a',2)[0];assert.equal(addition.insert,'[ADD]text');assert.deepEqual([addition.from,addition.to],[0,2]);
 assert.deepEqual(completeDisplayText('prefix [AD',10),[]);assert(completeDisplayText('prefix [se',10).some(v=>v.label==='[set:]'));
 assert.equal(completeDisplayText('[REPLACEALL]a[WI',15)[0].label,'[WITH]');assert.deepEqual(completeDisplayText('text[WI',7),[]);
 assert.equal(completeDisplayText('[unset:sp',9,['speed','count'])[0].insert,'[unset:speed]');
 assert(completeDisplayText('[=]si',5).some(v=>v.label==='sin'));assert(completeDisplayText('[=]',3).some(v=>v.label==='x'));assert(completeDisplayText('[=]speed',8,['speed','bad-name']).some(v=>v.label==='speed'));
 assert(completeDisplayText('[=]x ',5).some(v=>v.label==='pi'));assert.deepEqual(completeDisplayText('text',4),[]);
});

test('diagnostic ranges preserve UTF-16 offsets, leading whitespace and repeated commands',()=>{
 for(const [text,expected] of [
  ['[=]  \nmax(unknown, 1..4)', ['unknown','1..4']],['[=] sqrt(1',['(']],
  ['[=] \n bad(3)',['bad']],['[=]min(1)',['min']],['[=] x +  ',['+']],
  ['[=]',['[=]']],['[=] (2 + 3',['(']],['[=]x + @',['@']],
  ['[=]max(1,2,3)',[',']],['[DEL]  wrong  ',['wrong']],['[DEL]',['[DEL]']],
  ['\u{1f680} [set:]\n[unset: ]',['[set:]','[unset: ]']],['[ADD',['[ADD']],
  ['[REPLACEALL]bad',['[REPLACEALL]']],['[=]a+a',['a','a']]
 ]){
  const diagnostics=analyzeDisplayText(text).diagnostics;
  assert.deepEqual(diagnostics.map(d=>text.slice(d.from,d.to)),expected,text);
  if(text==='[=]a+a')assert.deepEqual(diagnostics.map(d=>d.from),[3,5]);
 }
});
