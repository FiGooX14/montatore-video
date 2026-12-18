/** Prepara i media di esempio, tutti generati qui: gioco finto, facecam finta, musica e parole. */
import {spawn} from 'node:child_process';
import {existsSync, mkdirSync, writeFileSync} from 'node:fs';
import {pubblico, RADICE, REMOTION, scriviWav} from './comune.ts';

mkdirSync(pubblico('demo'), {recursive: true});

const HZ = 48000;
const accordi = [[220, 277.2, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 207.7, 246.9]];
const BATTITO = 0.5;
scriviWav(
  pubblico('demo/musica.wav'),
  Float64Array.from({length: 16 * HZ}, (_, i) => {
    const t = i / HZ;
    const b = t % BATTITO;
    const note = accordi[Math.floor(t / 4) % 4];
    const tappeto = note.reduce((s, f) => s + Math.sin(2 * Math.PI * f * t), 0) * 0.07;
    const cassa = Math.sin(2 * Math.PI * (48 * b + 3 * (1 - Math.exp(-b * 30)))) * Math.exp(-9 * b) * 0.5;
    const arpeggio = Math.sin(2 * Math.PI * note[Math.floor(t / 0.25) % 3] * 2 * t) * Math.exp(-8 * (t % 0.25)) * 0.12;
    return tappeto + cassa + arpeggio;
  }),
);

const frasi: [number, string][] = [
  [0.1, 'Questi tre errori rovinano il video.'],
  [2.7, 'Primo, inizi troppo piano.'],
  [5.2, 'Secondo, il testo non si legge.'],
  [7.8, 'Terzo, la musica copre la voce.'],
];
const captions = frasi.flatMap(([da, frase]) =>
  frase.split(' ').map((p, i) => ({text: ` ${p}`, startMs: Math.round((da + i * 0.36) * 1000), endMs: Math.round((da + (i + 1) * 0.36) * 1000), timestampMs: null, confidence: null})),
);
writeFileSync(pubblico('demo/parole.json'), JSON.stringify(captions, null, 1));

// i due filmati insieme, con meno processi ciascuno
await Promise.all(
  [['GiocoFinto', 'gioco'], ['FacecamFinta', 'facecam']].map(([id, nome]) => {
    const uscita = pubblico(`demo/${nome}.mp4`);
    if (existsSync(uscita)) return undefined;
    console.log(`Creo public/demo/${nome}.mp4…`);
    return new Promise<void>((ok, no) => {
      spawn(REMOTION, ['render', id, uscita, '--crf=20', '--concurrency=2', '--log=error'], {cwd: RADICE, stdio: 'inherit'})
        .on('error', no)
        .on('close', (c) => (c === 0 ? ok() : no(new Error(`Render di ${id} non riuscito`))));
    });
  }),
);
console.log('✓ Demo pronta. Prova: npm run bozza -- progetti/esempio-short.json');
