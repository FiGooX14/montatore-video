/** npm run srt -- progetti/x.json  ->  file SRT da caricare su YouTube */
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {daCaptions, dueRighe, raggruppa, rimappa} from '../src/lib/parole.ts';
import {errore, leggiProgetto, pubblico, RADICE} from './comune.ts';

const p = leggiProgetto(process.argv[2]);
const s = p.sottotitoli ?? errore('Il progetto non ha sottotitoli');
if (!existsSync(pubblico(s.file))) errore(`File mancante: public/${s.file}`);
let parole = daCaptions(JSON.parse(readFileSync(pubblico(s.file), 'utf8')));
if (s.tempi === 'clip') parole = rimappa(parole, p.clip, s.sorgente || p.clip[0].src, p.fps);
const blocchi = raggruppa(parole, {maxParole: 16, maxCaratteri: 80});
const ora = (ms: number) => {
  const d = (n: number, c = 2) => String(Math.floor(n)).padStart(c, '0');
  return `${d(ms / 3600000)}:${d((ms / 60000) % 60)}:${d((ms / 1000) % 60)},${d(ms % 1000, 3)}`;
};
const testo = blocchi.map((b, i) => {
  // almeno 0,84 s a schermo, senza toccare il blocco successivo
  const fine = Math.min(blocchi[i + 1]?.daMs ?? Infinity, Math.max(b.aMs + 500, b.daMs + 840));
  return `${i + 1}\n${ora(b.daMs)} --> ${ora(fine)}\n${dueRighe(b.parole.map((x) => x.testo).join(' ')).join('\n')}\n`;
});
const uscita = path.join(RADICE, 'out', p.nome, `${p.nome}.srt`);
mkdirSync(path.dirname(uscita), {recursive: true});
writeFileSync(uscita, testo.join('\n'));
console.log(`✓ ${path.relative(RADICE, uscita)}: ${blocchi.length} sottotitoli`);
