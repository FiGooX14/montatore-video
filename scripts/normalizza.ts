import {readFileSync, rmSync, writeFileSync} from 'node:fs';
import {limita} from '../src/lib/audio.ts';
import {leggiWav, misuraAudio, remotion} from './comune.ts';

const HZ = 48000;

/** Porta il mix a -14 LUFS con picchi sotto -1 dBTP, senza ricodificare il video. Restituisce false se è muto. */
export const normalizza = (ingresso: string, uscita: string) => {
  const partenza = Number(misuraAudio(ingresso).input_i);
  if (!Number.isFinite(partenza) || partenza < -60) return false;
  const wav = `${uscita}.wav`;
  let guadagno = -14 - partenza;
  // il limitatore toglie un po' di volume: si corregge e si riprova partendo sempre dall'originale
  for (let giro = 0; giro < 3; giro++) {
    remotion(['ffmpeg', '-y', '-nostdin', '-loglevel', 'error', '-i', ingresso, '-map', '0:a:0', '-ar', String(HZ), '-ac', '2', '-c:a', 'pcm_s16le', wav]);
    const dati = limita(Float32Array.from(leggiWav(wav), (x) => x / 32768), 2, HZ, guadagno, -2);
    const b = readFileSync(wav);
    const inizio = b.indexOf('data') + 8;
    Buffer.from(Int16Array.from(dati, (x) => Math.round(x * 32767)).buffer).copy(b, inizio);
    writeFileSync(wav, b);
    const scarto = -14 - Number(misuraAudio(wav).input_i);
    if (Math.abs(scarto) < 0.3) break;
    guadagno += scarto;
  }
  remotion(['ffmpeg', '-y', '-nostdin', '-loglevel', 'error', '-i', ingresso, '-i', wav, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', uscita]);
  rmSync(wav);
  return true;
};
