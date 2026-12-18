/** npm run trascrivi -- public/media/voce.mp4 [small|medium]  ->  public/media/voce.parole.json */
import {existsSync, mkdirSync, rmSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {downloadWhisperModel, installWhisperCpp, toCaptions, transcribe} from '@remotion/install-whisper-cpp';
import type {Caption} from '@remotion/captions';
import {errore, leggiWav, RADICE, remotion, scriviWav} from './comune.ts';
import {trovaParlato} from './silenzi.ts';

const [ingresso, modello = 'medium'] = process.argv.slice(2);
if (!ingresso || !existsSync(ingresso)) errore('Uso: npm run trascrivi -- public/media/voce.mp4 [small|medium]');
if (modello !== 'small' && modello !== 'medium') errore('Modello: small (veloce) oppure medium (più preciso)');
const whisperCppVersion = '1.6.0';
const whisperPath = path.join(RADICE, 'whisper.cpp');
const uscita = ingresso.replace(/\.[^.]+$/, '.parole.json');

if (!existsSync(whisperPath)) console.log('Prima volta: scarico whisper.cpp e il modello (da 0,5 a 1,5 GB)…');
await installWhisperCpp({to: whisperPath, version: whisperCppVersion, printOutput: false});
await downloadWhisperModel({model: modello as 'small' | 'medium', folder: whisperPath, printOutput: false});

// whisper sbaglia i tempi dopo le pause lunghe: si trascrive un tratto di parlato alla volta
const captions: Caption[] = [];
for (const {daMs, aMs} of await trovaParlato(ingresso, 0.8)) {
  if (aMs - daMs < 150) continue;
  const inizio = Math.max(0, daMs - 100);
  const wav = path.join(RADICE, 'temp', `tratto-${process.pid}.wav`);
  mkdirSync(path.dirname(wav), {recursive: true});
  remotion(['ffmpeg', '-y', '-nostdin', '-loglevel', 'error', '-ss', String(inizio / 1000), '-t', String((aMs + 150 - inizio) / 1000), '-i', ingresso, '-map', '0:a:0', '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', wav]);
  // whisper scarta i pezzi sotto circa 1 s: si aggiunge silenzio in coda
  const voce = leggiWav(wav);
  const allungata = new Float64Array(Math.max(voce.length + 8000, 32000));
  voce.forEach((x, i) => (allungata[i] = x / 32768));
  scriviWav(wav, allungata, 16000);
  const prima = captions.length;
  const whisperCppOutput = await transcribe({
    inputPath: wav, whisperPath, whisperCppVersion, model: modello as 'small' | 'medium', language: 'it',
    tokenLevelTimestamps: true, splitOnWord: true, printOutput: false,
  });
  toCaptions({whisperCppOutput}).captions.forEach((c, i) => {
    // una parola oltre la fine del tratto cadrebbe fuori dal taglio e sparirebbe
    const startMs = Math.max(daMs, Math.min(aMs - 120, c.startMs + inizio));
    captions.push({
      ...c,
      text: i === 0 && !c.text.startsWith(' ') ? ` ${c.text}` : c.text,
      startMs,
      endMs: Math.max(startMs + 60, Math.min(aMs, c.endMs + inizio)),
      timestampMs: null,
    });
  });
  rmSync(wav);
  if (captions.length === prima) console.log(`! Nessuna parola tra ${(daMs / 1000).toFixed(1)} e ${(aMs / 1000).toFixed(1)} s: riascolta quel punto`);
}
writeFileSync(uscita, JSON.stringify(captions, null, 1));
console.log(captions.map((c) => c.text).join(''));
console.log(`\n✓ ${uscita}\nRileggi nomi, numeri e accenti prima di usarlo.`);
