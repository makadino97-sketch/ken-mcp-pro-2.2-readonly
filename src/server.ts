import { createInterface } from 'node:readline';
import { splitText, numbered } from './text.ts';
import { unifiedDiff } from './diff.ts';

const MAX_CHARS = 10000, MAX_LINES = 256;
const PROTOCOL = '2025-06-18';
const textField = { type: 'string', maxLength: MAX_CHARS };
const tools = [
  { name: 'text_stats', description: 'Count characters, UTF-8 bytes and lines in provided text.', inputSchema: { type:'object', properties:{text:textField}, required:['text'], additionalProperties:false } },
  { name: 'text_number', description: 'Number lines of provided text.', inputSchema: { type:'object', properties:{text:textField}, required:['text'], additionalProperties:false } },
  { name: 'text_diff', description: 'Compare two provided texts, without reading files.', inputSchema: { type:'object', properties:{before:textField,after:textField}, required:['before','after'], additionalProperties:false } }
];
function getText(a: Record<string,unknown>, key: string): string {
  const v=a[key]; if(typeof v !== 'string' || v.length > MAX_CHARS || splitText(v).lines.length > MAX_LINES) throw new Error('Text limit or type exceeded');
  return v;
}
const send=(value:unknown)=>process.stdout.write(JSON.stringify(value)+'\n');
const reply=(id:unknown,result:unknown)=>send({jsonrpc:'2.0',id,result});
const error=(id:unknown,code:number,message:string)=>send({jsonrpc:'2.0',id,error:{code,message}});
let ready=false;
const lines=createInterface({input:process.stdin,crlfDelay:Infinity});
for await (const line of lines) {
  if(line.length>100000){error(null,-32600,'Message too large');continue}
  let req;
  try{req=JSON.parse(line)}catch{error(null,-32700,'Invalid JSON');continue}
  if(!req||Array.isArray(req)||req.jsonrpc!=='2.0'||typeof req.method!=='string'){error(null,-32600,'Invalid request');continue}
  const id=req.id;
  if(id===undefined){if(req.method==='notifications/initialized'){}continue}
  if(req.method==='initialize'){
    ready=true; const requested=req.params?.protocolVersion;
    reply(id,{protocolVersion:requested==='2025-03-26'?requested:PROTOCOL,capabilities:{tools:{}},serverInfo:{name:'ken-mcp-readonly-text',version:'2.2.0-public-preview.1'}});continue;
  }
  if(req.method==='ping'){reply(id,{});continue}
  if(!ready){error(id,-32600,'Initialize first');continue}
  if(req.method==='tools/list'){reply(id,{tools});continue}
  if(req.method!=='tools/call'){error(id,-32601,'Unavailable method');continue}
  const p=req.params, a=p?.arguments;
  if(!a||typeof a!=='object'||Array.isArray(a)){error(id,-32602,'Invalid arguments');continue}
  if(!tools.some(t=>t.name===p.name)){error(id,-32602,'Unknown tool');continue}
  try{
    const keys=p.name==='text_diff'?['before','after']:['text'];
    if(Object.keys(a).some(k=>!keys.includes(k)))throw new Error('Unexpected argument');
    let result:string;
    if(p.name==='text_stats'){const t=getText(a,'text'); result=JSON.stringify({characters:[...t].length,utf8Bytes:Buffer.byteLength(t),lines:splitText(t).lines.length});}
    else if(p.name==='text_number'){result=numbered(splitText(getText(a,'text')).lines,1);}
    else {result=unifiedDiff(getText(a,'before'),getText(a,'after'),'before','after')??'No differences';}
    reply(id,{content:[{type:'text',text:result}]});
  }catch(e){reply(id,{content:[{type:'text',text:e instanceof Error?e.message:'Invalid input'}],isError:true});}
}
