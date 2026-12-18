/** npm run taglia-silenzi -- public/media/parlato.mp4 short  ->  progetti/parlato.json con i tagli già fatti */
import {existsSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {progettoSchema} from '../src/lib/progetto.ts';
import {errore, infoMedia, RADICE} from './comune.ts';
import {trovaParlato} from './silenzi.ts';

const [ingresso, formato = 'lungo', pausa = '0.4'] = process.argv.slice(2);
if (!ingresso || !existsSync(ingresso)) errore('Uso: npm run taglia-silenzi -- public/media/parlato.mp4 [short|gaming|lungo] [pausaSec]');
const src = path.relative(path.join(RADICE, 'public'), path.resolve(ingresso));
if (src.startsWith('..')) errore('Il video deve stare dentro public/media/');
const nome = path.basename(ingresso).replace(/\.[^.]+$/, '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'video';
const uscita = path.join(RADICE, 'progetti', `${nome}.json`);
if (existsSync(uscita)) errore(`Esiste già progetti/${nome}.json: rinominalo o cambia nome al video`);

const {durataSec, fps} = await infoMedia(ingresso);
const MARGINE = 0.08;
const parole = ingresso.replace(/\.[^.]+$/, '.parole.json');
const tre = (n: number) => Math.round(n * 1000) / 1000;
let stretto = false;
const clip = (await trovaParlato(ingresso, Number(pausa)))
  .filter((t) => t.aMs - t.daMs > 200)
  .map((t) => {
    const inizioSec = tre(Math.max(0, t.daMs / 1000 - MARGINE));
    const c = {src, inizioSec, durataSec: tre(Math.min(durataSec, t.aMs / 1000 + MARGINE) - inizioSec), zoom: stretto ? {da: 1.08, a: 1.08} : null};
    stretto = !stretto; // alternare l'inquadratura nasconde il salto
    return c;
  });
if (clip.length === 0) errore('Nessun parlato trovato: c\'è musica sotto la voce? Usa la traccia vocale separata.');
const progetto = {
  formato, nome, promessa: '', fps: fps > 50 ? 60 : 30, clip,
  ...(existsSync(parole) ? {sottotitoli: {file: path.relative(path.join(RADICE, 'public'), path.resolve(parole)), tempi: 'clip', sorgente: src}} : {}),
};
const esito = progettoSchema.safeParse(progetto);
if (!esito.success) errore(esito.error.message);
writeFileSync(uscita, `${JSON.stringify(progetto, null, 2)}\n`);
const tenuti = clip.reduce((s, c) => s + c.durataSec, 0);
console.log(`✓ progetti/${nome}.json: ${clip.length} clip, da ${durataSec.toFixed(1)} s a ${tenuti.toFixed(1)} s`);
if (!existsSync(parole)) console.log('Senza sottotitoli: lancia prima npm run trascrivi sullo stesso file se li vuoi.');
