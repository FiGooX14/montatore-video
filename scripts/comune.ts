import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {ALL_FORMATS, FilePathSource, Input} from 'mediabunny';
import {progettoSchema} from '../src/lib/progetto.ts';
import type {Progetto} from '../src/lib/progetto.ts';

export const RADICE = path.resolve(import.meta.dirname, '..');
export const pubblico = (f: string) => path.join(RADICE, 'public', f);

export const errore = (messaggio: string): never => {
  console.error(`\n✗ ${messaggio}`);
  process.exit(1);
};

export const REMOTION = path.join(RADICE, 'node_modules', '.bin', 'remotion');

/** Esegue la CLI di Remotion. Con mostra=true l'uscita va a schermo. */
export const remotion = (argomenti: string[], mostra = false) => {
  const r = spawnSync(REMOTION, argomenti, {cwd: RADICE, encoding: 'utf8', stdio: mostra ? 'inherit' : 'pipe', maxBuffer: 1 << 28});
  if (r.status !== 0) errore(`Comando fallito: remotion ${argomenti.slice(0, 3).join(' ')}\n${(r.stderr ?? '').slice(-1500)}`);
  return `${r.stdout ?? ''}${r.stderr ?? ''}`;
};

export const leggiProgetto = (file: string | undefined): Progetto => {
  if (!file) return errore('Manca il file del progetto, es. progetti/esempio-short.json');
  if (!existsSync(file)) return errore(`File non trovato: ${file}`);
  let dati: unknown;
  try {
    dati = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    return errore(`${file} non è JSON valido: ${(e as Error).message}`);
  }
  const esito = progettoSchema.safeParse(dati);
  if (!esito.success) {
    return errore(`${file} non è valido:\n${esito.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n')}`);
  }
  return esito.data;
};

/** Scrive le props COMPLETE: Remotion fonde quelle mancanti con i valori dell'esempio. */
export const scriviProps = (p: Progetto) => {
  mkdirSync(path.join(RADICE, 'temp'), {recursive: true});
  const file = path.join(RADICE, 'temp', `${p.nome}.props.json`);
  writeFileSync(file, JSON.stringify(p));
  return file;
};

export type Info = {durataSec: number; larghezza: number; altezza: number; fps: number; audio: boolean};

export const infoMedia = async (file: string): Promise<Info> => {
  const input = new Input({formats: ALL_FORMATS, source: new FilePathSource(file)});
  const video = await input.getPrimaryVideoTrack();
  const audio = await input.getPrimaryAudioTrack();
  const durataSec = await input.computeDuration();
  const fps = video ? (await video.computePacketStats(200)).averagePacketRate : 0;
  const esito = {durataSec, larghezza: video?.displayWidth ?? 0, altezza: video?.displayHeight ?? 0, fps, audio: audio !== null};
  input.dispose();
  return esito;
};

/** Misura LUFS e picco con l'ffmpeg incluso in Remotion. */
export const misuraAudio = (file: string) => {
  const t = remotion(['ffmpeg', '-hide_banner', '-nostdin', '-i', file, '-map', '0:a:0', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '/dev/null']);
  const blocco = t.match(/\{[^{}]*"input_i"[^{}]*\}/);
  if (!blocco) return errore(`Misura audio non riuscita: ${file}`);
  return JSON.parse(blocco[0]) as Record<'input_i' | 'input_tp' | 'input_lra' | 'input_thresh' | 'target_offset', string>;
};

export const leggiWav = (file: string) => {
  const b = readFileSync(file);
  const inizio = b.indexOf('data') + 8;
  return new Int16Array(b.buffer.slice(b.byteOffset + inizio, b.byteOffset + inizio + Math.floor((b.length - inizio) / 2) * 2));
};

/** Campioni mono 16 bit a bassa frequenza, per analizzare l'audio. */
export const campioni = (file: string, hz = 8000) => {
  mkdirSync(path.join(RADICE, 'temp'), {recursive: true});
  const wav = path.join(RADICE, 'temp', `analisi-${process.pid}.wav`);
  remotion(['ffmpeg', '-y', '-nostdin', '-loglevel', 'error', '-i', file, '-map', '0:a:0', '-ar', String(hz), '-ac', '1', '-c:a', 'pcm_s16le', wav]);
  return {wav, dati: leggiWav(wav)};
};

/** Scrive un WAV mono 16 bit a 48 kHz da campioni tra -1 e 1. */
export const scriviWav = (file: string, v: Float64Array, hz = 48000) => {
  const b = Buffer.alloc(44 + v.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + v.length * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(hz, 24); b.writeUInt32LE(hz * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(v.length * 2, 40);
  v.forEach((x, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x)) * 32767), 44 + i * 2));
  mkdirSync(path.dirname(file), {recursive: true});
  writeFileSync(file, b);
};
