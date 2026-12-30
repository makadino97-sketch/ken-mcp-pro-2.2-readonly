import { createHash } from 'node:crypto';
import { splitText } from './text.ts';

export function findText(source:string, query:string, caseSensitive:boolean) {
  if(!query.length) throw new Error('Search text is empty');
  const needle=caseSensitive?query:query.toLowerCase();
  const matches=splitText(source).lines.flatMap((line,i)=>(caseSensitive?line:line.toLowerCase()).includes(needle)?[{line:i+1,text:line}]:[]);
  return {matchedLines:matches.length,matches:matches.slice(0,100),truncated:matches.length>100};
}
export function excerpt(source:string,start:number,end:number){const lines=splitText(source).lines;if(start>end)throw new Error('Invalid line range');return {start,end:Math.min(end,lines.length),text:lines.slice(start-1,end).join('\n')}}
export function sha256(source:string){return createHash('sha256').update(source,'utf8').digest('hex')}
export function validateJSON(source:string){try{JSON.parse(source);return {valid:true}}catch{return {valid:false,error:'Invalid JSON'}}}
export function formatJSON(source:string){return JSON.stringify(JSON.parse(source),null,2)}
const typeOf=(x:unknown)=>x===null?'null':Array.isArray(x)?'array':typeof x;
export function outlineJSON(source:string){const v=JSON.parse(source);if(Array.isArray(v))return {type:'array',length:v.length,firstItemType:v.length?typeOf(v[0]):null};if(v!==null&&typeof v==='object'){const keys=Object.keys(v);return {type:'object',keyCount:keys.length,fields:keys.slice(0,64).map(k=>({key:k,type:typeOf(v[k])})),truncated:keys.length>64}}return {type:typeOf(v)}}
export function parseCSV(source:string):string[][] {
  if(source==='')return [];
  const rows:string[][]=[];let row:string[]=[],cell='',quoted=false,closed=false,atStart=true;
  function field(){if(row.length>=64)throw new Error('Too many columns');row.push(cell);cell='';atStart=true;closed=false}
  function line(){field();if(rows.length>=256)throw new Error('Too many rows');rows.push(row);row=[]}
  for(let i=0;i<source.length;i++){
    const ch=source[i];
    if(quoted){if(ch==='"'){if(source[i+1]==='"'){cell+='"';i++}else{quoted=false;closed=true}}else cell+=ch;continue}
    if(ch===',' ){field();continue}
    if(ch==='\n'||ch==='\r'){if(ch==='\r'&&source[i+1]==='\n')i++;line();continue}
    if(closed)throw new Error('Unexpected character after quoted field');
    if(ch==='"'){if(!atStart)throw new Error('Invalid CSV quote');quoted=true;atStart=false;continue}
    cell+=ch;atStart=false
  }
  if(quoted)throw new Error('Unclosed CSV quote');
  if(row.length||cell.length||!atStart||closed)line();
  return rows;
}
export function csvSummary(source:string){const rows=parseCSV(source);const header=rows[0]??[];const records=rows.slice(1);return {columns:header.length,header,rows:records.length,raggedRows:records.filter(r=>r.length!==header.length).length}}
export function csvPreview(source:string,limit:number){const rows=parseCSV(source);return {header:rows[0]??[],rows:rows.slice(1,limit+1),totalRows:Math.max(0,rows.length-1)}}
