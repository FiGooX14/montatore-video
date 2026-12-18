/** npm run grafica -- nome [png|jpg|pdf|mp4]  ->  rende grafiche/nome.tsx in out/nome/ */
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, statSync} from 'node:fs';
import path from 'node:path';
import {errore, RADICE, remotion} from './comune.ts';

const [nome, tipo] = process.argv.slice(2);
if (!nome || !/^[a-z0-9-]+$/.test(nome)) errore('Uso: npm run grafica -- nome-in-minuscolo [png|jpg|pdf|mp4]');
const file = path.join(RADICE, 'grafiche', `${nome}.tsx`);
if (!existsSync(file)) errore(`Manca grafiche/${nome}.tsx`);
if (tipo && !['png', 'jpg', 'pdf', 'mp4'].includes(tipo)) errore('Formati: png, jpg, pdf, mp4');

// un errore di codice si legge meglio qui che a metà render
const tsc = spawnSync(path.join(RADICE, 'node_modules/.bin/tsc'), ['--noEmit'], {cwd: RADICE, encoding: 'utf8'});
const miei = tsc.stdout.split('\n').filter((r) => r.startsWith(`grafiche/${nome}.tsx`));
if (miei.length > 0) errore(`Errori nel codice:\n${miei.join('\n')}`);

const durata = Number(readFileSync(file, 'utf8').match(/durataSec:\s*([\d.]+)/)?.[1] ?? 0);
const fps = /fps:\s*60/.test(readFileSync(file, 'utf8')) ? 60 : 30;
const out = path.join(RADICE, 'out', nome);
mkdirSync(out, {recursive: true});
const id = `grafica-${nome}`;
const fatto = (f: string) => console.log(`✓ ${path.relative(RADICE, f)} (${(statSync(f).size / 1e6).toFixed(2)} MB)`);

if (durata === 0) {
  if (tipo === 'mp4') errore('È un\'immagine ferma: aggiungi durataSec al formato per animarla');
  const est = tipo ?? 'png';
  const uscita = path.join(out, `${nome}.${est}`);
  remotion(['still', id, uscita, `--image-format=${est === 'jpg' ? 'jpeg' : est}`, '--log=error'], true);
  fatto(uscita);
  if (est === 'pdf') console.log('  ! PDF in RGB e senza abbondanza automatica: per la stampa verifica colore e margini con lo stampatore');
} else {
  const cartella = path.join(out, 'fotogrammi');
  const ultimo = Math.round(durata * fps) - 1;
  const punti = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1].map((x) => Math.round(x * ultimo));
  remotion(['render', id, cartella, '--sequence', '--image-format=png', `--frames=${[...new Set(punti)].join(',')}`, '--scale=0.5', '--log=error'], true);
  console.log(`✓ Fotogrammi di controllo in ${path.relative(RADICE, cartella)}`);
  if (tipo === 'mp4') {
    const uscita = path.join(out, `${nome}.mp4`);
    remotion(['render', id, uscita, '--crf=16', '--log=error'], true);
    fatto(uscita);
  } else console.log(`Guardali, poi: npm run grafica -- ${nome} mp4`);
}
console.log('Apri l\'immagine e guardala prima di consegnare.');
