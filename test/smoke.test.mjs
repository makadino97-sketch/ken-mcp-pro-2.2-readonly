import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {splitText,numbered} from '../src/text.ts';
import {unifiedDiff} from '../src/diff.ts';
import {parseCSV} from '../src/analysis.ts';
test('existing pure text core',()=>{assert.equal(splitText('a\r\nb\r\n').lines.length,2);assert.match(numbered(['a','b'],1),/2 \| b/);assert.equal(unifiedDiff('x','x','a','b'),null);assert.match(unifiedDiff('a\n','b\n','a','b'),/\+b/)});
test('CSV parser quoted and multiline',()=>{assert.deepEqual(parseCSV('name,value\r\n"a,b","x""y"\r\n'),[['name','value'],['a,b','x"y']]);assert.deepEqual(parseCSV('a,b\n"x\ny",z'),[['a','b'],['x\ny','z']]);assert.throws(()=>parseCSV('"bad'))});
const cases=[
['text_stats',{text:'a\nb'},s=>JSON.parse(s).lines===2],
['text_number',{text:'a\nb'},s=>s.includes('2 | b')],
['text_diff',{before:'a',after:'b'},s=>s.includes('+b')],
['text_find',{text:'Xin\nken',query:'KEN',caseSensitive:false},s=>JSON.parse(s).matchedLines===1],
['text_excerpt',{text:'a\nb\nc',start:2,end:3},s=>JSON.parse(s).text==='b\nc'],
['text_sha256',{text:'abc'},s=>s==='ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'],
['json_validate',{text:'{"a":1}'},s=>JSON.parse(s).valid===true],
['json_format',{text:'{"a":1}'},s=>s==='{\n  "a": 1\n}'],
['json_outline',{text:'{"a":1}'},s=>JSON.parse(s).fields[0].type==='number'],
['csv_summary',{text:'a,b\n1,2\n3'},s=>JSON.parse(s).raggedRows===1],
['csv_preview',{text:'a,b\n1,2\n3,4',limit:1},s=>JSON.parse(s).rows.length===1]];
function exchange(msgs){const req=msgs.map((m,i)=>JSON.stringify({jsonrpc:'2.0',id:i+1,...m})).join('\n')+'\n';const r=spawnSync(process.execPath,['src/server.ts'],{encoding:'utf8',input:req,timeout:10000});assert.equal(r.status,0);return r.stdout.trim().split('\n').map(JSON.parse)}
const init={method:'initialize',params:{protocolVersion:'2025-06-18'}};
const all=exchange([init,{method:'tools/list'},...cases.map(([name,args])=>({method:'tools/call',params:{name,arguments:args}})),{method:'tools/call',params:{name:'not_registered',arguments:{}}},{method:'tools/call',params:{name:'text_stats',arguments:{text:'x'.repeat(10001)}}},{method:'tools/call',params:{name:'text_excerpt',arguments:{text:'x',start:0,end:1}}},{method:'tools/call',params:{name:'text_stats',arguments:{text:'x',path:'ignored'}}},{method:'tools/call',params:{name:'json_validate',arguments:{text:'not-json'}}}]);
test('MCP catalog is exactly 11 supplied-data tools',()=>assert.deepEqual(all[1].result.tools.map(t=>t.name),cases.map(x=>x[0])));
for(let i=0;i<cases.length;i++){test('MCP '+cases[i][0],()=>{const r=all[i+2];assert.equal(r.result?.isError,undefined);assert.ok(cases[i][2](r.result.content[0].text))})}
test('reject unregistered and invalid inputs',()=>{assert.ok(all[13].error);assert.ok(all[14].result.isError);assert.ok(all[15].result.isError);assert.ok(all[16].result.isError);assert.equal(JSON.parse(all[17].result.content[0].text).valid,false)});
