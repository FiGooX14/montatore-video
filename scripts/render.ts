/** node scripts/render.ts <fotogrammi|bozza|finale|miniatura> progetti/x.json [secondi,separati,da,virgole] */
import {mkdirSync, renameSync, rmSync, statSync} from 'node:fs';
import path from 'node:path';
import {COMPOSIZIONE} from '../src/lib/progetto.ts';
import {durataTotale, posizioni} from '../src/lib/timeline.ts';
import {errore, infoMedia, leggiProgetto, misuraAudio, RADICE, remotion, scriviProps} from './comune.ts';
import {stampaControllo} from './controlla.ts';
import {normalizza} from './normalizza.ts';

const [modo, file, extra] = process.argv.slice(2);
const p = leggiProgetto(file);
await stampaControllo(p);
const props = `--props=${scriviProps(p)}`;
const id = COMPOSIZIONE[p.formato];
const out = path.join(RADICE, 'out', p.nome);
mkdirSync(out, {recursive: true});
const rel = (f: string) => path.relative(RADICE, f);

if (modo === 'fotogrammi') {
  const totale = durataTotale(p);
  const f = (s: number) => Math.round(s * p.fps);
  const punti = extra
    ? extra.split(',').map((s) => f(Number(s)))
    : [0, f(1), ...posizioni(p.clip, p.fps).map((x) => x.inizio + Math.floor(x.durata / 2)), ...p.testi.map((t) => f(t.daSec + t.durataSec / 2)), totale - 1];
  if (punti.some(Number.isNaN)) errore('I secondi vanno scritti così: 0,1.5,3');
  let scelti = [...new Set(punti.map((x) => Math.max(0, Math.min(totale - 1, x))))].sort((a, b) => a - b);
  const MAX = 24;
  if (!extra && scelti.length > MAX) scelti = Array.from({length: MAX}, (_, i) => scelti[Math.round((i * (scelti.length - 1)) / (MAX - 1))]);
  const cartella = path.join(out, 'fotogrammi');
  rmSync(cartella, {recursive: true, force: true});
  remotion(['render', id, cartella, props, '--sequence', '--image-format=png', `--frames=${scelti.join(',')}`, '--scale=0.5', '--log=error'], true);
  console.log(`✓ ${scelti.length} fotogrammi in ${rel(cartella)}: aprili e guardali`);
} else if (modo === 'bozza') {
  const uscita = path.join(out, 'bozza.mp4');
  remotion(['render', id, uscita, props, '--scale=0.5', '--crf=28', '--log=error'], true);
  console.log(`✓ ${rel(uscita)}`);
} else if (modo === 'finale') {
  const grezzo = path.join(RADICE, 'temp', `${p.nome}.mp4`);
  const provvisorio = path.join(RADICE, 'temp', `${p.nome}.norm.mp4`);
  const uscita = path.join(out, `${p.nome}.mp4`);
  remotion(['render', id, grezzo, props, '--crf=18', '--audio-bitrate=320k', '--log=error'], true);
  if (normalizza(grezzo, provvisorio)) rmSync(grezzo);
  else {
    console.log('  ! Il video è muto: salto la normalizzazione');
    renameSync(grezzo, provvisorio);
  }
  renameSync(provvisorio, uscita);
  const i = await infoMedia(uscita);
  const a = misuraAudio(uscita);
  console.log(`✓ ${rel(uscita)}: ${i.larghezza}x${i.altezza}, ${i.fps.toFixed(0)} fps, ${i.durataSec.toFixed(1)} s, ${(statSync(uscita).size / 1e6).toFixed(1)} MB, ${a.input_i} LUFS, picco ${a.input_tp} dBTP`);
  if (i.audio && Math.abs(Number(a.input_i) + 14) > 1) console.log('  ! Volume fuori da -14 LUFS ±1: controlla i livelli di voce, musica e suoni');
} else if (modo === 'miniatura') {
  if (!p.miniatura) errore('Nel progetto manca il campo "miniatura"');
  const uscita = path.join(out, 'miniatura.jpg');
  remotion(['still', 'Miniatura', uscita, props, '--scale=2', '--image-format=jpeg', '--jpeg-quality=92', '--log=error'], true);
  console.log(`✓ ${rel(uscita)} (3840x2160)`);
} else {
  errore('Modo: fotogrammi, bozza, finale oppure miniatura');
}
