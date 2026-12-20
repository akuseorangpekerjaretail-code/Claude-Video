import {TIMELINE, HOST, HOST_FRAMES} from '../src/timeline.ts';
const ts = (f: number) => { const ms = Math.round(f / 30 * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')},${String(ms % 1000).padStart(3,'0')}`; };
let n = 0; const out: string[] = [];
for (const t of TIMELINE as any[]) if (t.kind === 'line') out.push(`${++n}\n${ts(t.start)} --> ${ts(t.start + t.speech)}\n${t.speaker === "sms" ? "MIA (TEXT)" : t.speaker.toUpperCase()}: ${t.text.replace(/\*/g, '')}\n`);
if (HOST) { const e = (TIMELINE as any[])[TIMELINE.length - 1]; out.push(`${++n}\n${ts(e.start + HOST.delay)} --> ${ts(e.start + HOST.delay + HOST_FRAMES)}\nCREATOR: ${HOST.text.replace(/\*/g, '')}\n`); }
console.log(out.join('\n'));
