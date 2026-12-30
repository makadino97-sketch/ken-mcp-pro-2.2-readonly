import { createInterface } from 'node:readline';
import { splitText, numbered } from './text.ts';
import { unifiedDiff } from './diff.ts';
import {findText,excerpt,sha256,validateJSON,formatJSON,outlineJSON,csvSummary,csvPreview} from './analysis.ts';
const MAX_CHARS=10000,MAX_LINES=256,MAX_OUTPUT=100000,VERSION='2.2.0-public-preview.2';
const txt={type:'string',maxLength:MAX_CHARS},num={type:'integer',minimum:1,maximum:MAX_LINES},bool={type:'boolean'};
const tool=(name:string,description:string,properties:Record<string,unknown>,required:string[])=>({name,description,inputSchema:{type:'object',properties,required,additionalProperties:false}});
const tools=[
tool('text_stats','Count characters, bytes and lines in supplied text.',{text:txt},['text']),
tool('text_number','Number supplied text lines.',{text:txt},['text']),
tool('text_diff','Compare two supplied texts; no file access.',{before:txt,after:txt},['before','after']),
tool('text_find','Find literal matching lines in supplied text.',{text:txt,query:txt,caseSensitive:bool},['text','query']),
tool('text_excerpt','Extract an inclusive range of supplied text lines.',{text:txt,start:num,end:num},['text','start','end']),
tool('text_sha256','Hash supplied UTF-8 text using SHA-256.',{text:txt},['text']),
tool('json_validate','Check supplied JSON syntax.',{text:txt},['text']),
tool('json_format','Format supplied JSON with indentation.',{text:txt},['text']),
tool('json_outline','Summarize the top-level structure of supplied JSON.',{text:txt},['text']),
tool('csv_summary','Summarize supplied comma-separated data, first row is header.',{text:txt},['text']),
tool('csv_preview','Show a bounded preview of supplied CSV.',{text:txt,limit:{type:'integer',minimum:1,maximum:50}},['text'])
];
const send=(v:unknown)=>process.stdout.write(JSON.stringify(v)+'\n'),reply=(id:unknown,result:unknown)=>send({jsonrpc:'2.0',id,result}),error=(id:unknown,code:number,message:string)=>send({jsonrpc:'2.0',id,error:{code,message}});
function getText(a:Record<string,unknown>,k:string){const v=a[k];if(typeof v!=='string'||v.length>MAX_CHARS||splitText(v).lines.length>MAX_LINES)throw new Error('Text limit or type exceeded');return v}
function getNum(a:Record<string,unknown>,k:string,max:number){const v=a[k];if(typeof v!=='number'||!Number.isInteger(v)||v<1||v>max)throw new Error('Invalid integer range');return v}
let ready=false;
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  if(line.length>100000){error(null,-32600,'Message too large');continue}
  let req;try{req=JSON.parse(line)}catch{error(null,-32700,'Invalid JSON');continue}
  if(!req||Array.isArray(req)||req.jsonrpc!=='2.0'||typeof req.method!=='string'){error(null,-32600,'Invalid request');continue}
  const id=req.id;if(id===undefined)continue;
  if(req.method==='initialize'){ready=true;const pv=req.params?.protocolVersion;reply(id,{protocolVersion:pv==='2025-03-26'?pv:'2025-06-18',capabilities:{tools:{}},serverInfo:{name:'ken-mcp-readonly-text',version:VERSION}});continue}
  if(req.method==='ping'){reply(id,{});continue}
  if(!ready){error(id,-32600,'Initialize first');continue}
  if(req.method==='tools/list'){reply(id,{tools});continue}
  if(req.method!=='tools/call'){error(id,-32601,'Unavailable method');continue}
  const p=req.params,a=p?.arguments,t=tools.find(x=>x.name===p?.name);
  if(!t){error(id,-32602,'Unknown tool');continue}
  if(!a||typeof a!=='object'||Array.isArray(a)){error(id,-32602,'Invalid arguments');continue}
  try{
    if(Object.keys(a).some(k=>!Object.hasOwn(t.inputSchema.properties,k))||t.inputSchema.required.some(k=>!Object.hasOwn(a,k)))throw new Error('Unexpected or missing argument');
    const get=(k:string)=>getText(a,k);let result:unknown;
    switch(p.name){
    case 'text_stats':{const v=get('text');result={characters:[...v].length,utf8Bytes:Buffer.byteLength(v),lines:splitText(v).lines.length};break}
    case 'text_number':result=numbered(splitText(get('text')).lines,1);break;
    case 'text_diff':result=unifiedDiff(get('before'),get('after'),'before','after')??'No differences';break;
    case 'text_find':if(a.caseSensitive!==undefined&&typeof a.caseSensitive!=='boolean')throw new Error('Invalid caseSensitive');result=findText(get('text'),get('query'),a.caseSensitive??true);break;
    case 'text_excerpt':result=excerpt(get('text'),getNum(a,'start',MAX_LINES),getNum(a,'end',MAX_LINES));break;
    case 'text_sha256':result=sha256(get('text'));break;
    case 'json_validate':result=validateJSON(get('text'));break;
    case 'json_format':result=formatJSON(get('text'));break;
    case 'json_outline':result=outlineJSON(get('text'));break;
    case 'csv_summary':result=csvSummary(get('text'));break;
    case 'csv_preview':result=csvPreview(get('text'),a.limit===undefined?10:getNum(a,'limit',50));break;
    default:throw new Error('Unavailable tool');
    }
    const value=typeof result==='string'?result:JSON.stringify(result);
    if(value.length>MAX_OUTPUT)throw new Error('Output exceeds limit');
    reply(id,{content:[{type:'text',text:value}]})
  }catch(e){reply(id,{content:[{type:'text',text:e instanceof Error?e.message:'Invalid input'}],isError:true})}
}
