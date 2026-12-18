/** npm run highlight -- public/media/partita.mp4 [quanti]  ->  candidati, dal più forte */
import {existsSync, rmSync, writeFileSync} from 'node:fs';
import {trovaMomenti} from '../src/lib/momenti.ts';
import {campioni, errore} from './comune.ts';

const [ingresso, quanti = '15'] = process.argv.slice(2);
if (!ingresso || !existsSync(ingresso)) errore('Uso: npm run highlight -- public/media/partita.mp4 [quanti]');
const HZ = 8000;
const PASSO = 0.5;
const {wav, dati} = campioni(ingresso, HZ);
rmSync(wav);
const n = HZ * PASSO;
const livelli = Array.from({length: Math.floor(dati.length / n)}, (_, i) => {
  let s = 0;
  for (let k = i * n; k < (i + 1) * n; k++) s += (dati[k] / 32768) ** 2;
  return 10 * Math.log10(s / n + 1e-10);
});
const momenti = trovaMomenti(livelli, {passoSec: PASSO}).slice(0, Number(quanti));
const ora = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
const uscita = ingresso.replace(/\.[^.]+$/, '.highlight.json');
writeFileSync(uscita, JSON.stringify(momenti, null, 2));
for (const m of momenti) console.log(`picco ${ora(m.piccoSec)}  +${m.sopraDb} dB   da ${ora(m.inizioSec)} per ${m.durataSec.toFixed(1)} s`);
console.log(`\n✓ ${momenti.length} candidati in ${uscita}`);
console.log('Sono solo picchi di volume: guarda ogni momento prima di usarlo. Con la voce su traccia separata, analizza quella.');
