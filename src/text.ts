export interface SplitText {
  bom: string;
  lines: string[];
  eol: '\r\n' | '\n';
  trailingEol: boolean;
}

export function splitText(text: string): SplitText {
  const bom = text.startsWith('﻿') ? '﻿' : '';
  const body = bom ? text.slice(1) : text;
  const eol = body.includes('\r\n') ? '\r\n' : '\n';
  if (body === '') return { bom, lines: [], eol, trailingEol: false };
  const lines = body.split(/\r?\n/);
  const trailingEol = lines[lines.length - 1] === '';
  if (trailingEol) lines.pop();
  return { bom, lines, eol, trailingEol };
}

/** Inverse of splitText (line endings normalized to the file's dominant style). */
export function joinText(t: SplitText): string {
  if (!t.lines.length) return t.bom;
  return t.bom + t.lines.join(t.eol) + (t.trailingEol ? t.eol : '');
}


export function numbered(lines: string[], firstLineNumber: number): string {
  return lines.map((line, i) => `${String(firstLineNumber + i).padStart(5)} | ${line}`).join('\n');
}
