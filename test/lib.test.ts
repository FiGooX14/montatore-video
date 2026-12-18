import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {limita, lineare, volumeMusica} from '../src/lib/audio.ts';
import {trovaMomenti} from '../src/lib/momenti.ts';
import {daCaptions, dueRighe, raggruppa, rimappa, trattiParlato} from '../src/lib/parole.ts';
import {clipSchema, progettoSchema} from '../src/lib/progetto.ts';
import {durataTotale, posizioni} from '../src/lib/timeline.ts';

const clip = (dati: object) => clipSchema.parse({src: 'a.mp4', durataSec: 2, ...dati});
const parola = (testo: string, daMs: number, aMs: number) => ({testo, daMs, aMs});

test('il rallenty allunga il clip', () => {
  assert.deepEqual(posizioni([clip({}), clip({velocita: 0.5})], 30), [
    {inizio: 0, durata: 60, transizione: 0},
    {inizio: 60, durata: 120, transizione: 0},
  ]);
});

test('le transizioni sovrappongono i clip, mai sul primo', () => {
  const p = posizioni([clip({transizione: 'dissolvenza'}), clip({transizione: 'dissolvenza'})], 30);
  assert.equal(p[0].transizione, 0);
  assert.deepEqual(p[1], {inizio: 48, durata: 60, transizione: 12});
});

test('una transizione non supera un terzo di un clip cortissimo', () => {
  assert.equal(posizioni([clip({durataSec: 0.2}), clip({transizione: 'scorrimento'})], 30)[1].transizione, 2);
});

test("l'end screen si somma alla durata", () => {
  assert.equal(durataTotale({clip: [clip({})], fps: 30, endScreen: {durataSec: 10, testo: ''}}), 360);
});

test('i token senza spazio continuano la parola', () => {
  const c = [[' per', 0, 100], ['ché', 100, 200], [' no', 300, 400]].map(([text, startMs, endMs]) => ({text, startMs, endMs}) as {text: string; startMs: number; endMs: number});
  assert.deepEqual(daCaptions(c), [parola('perché', 0, 200), parola('no', 300, 400)]);
});

test('i sottotitoli seguono tagli, riordino e velocità', () => {
  const parole = [parola('uno', 1000, 1400), parola('tagliata', 3000, 3400), parola('due', 5000, 5400)];
  const esito = rimappa(parole, [clip({inizioSec: 4.5, durataSec: 1}), clip({inizioSec: 0.5, durataSec: 1, velocita: 0.5})], 'a.mp4', 30);
  assert.deepEqual(esito, [parola('due', 500, 900), parola('uno', 2000, 2800)]);
});

test('i clip di altri file non prendono sottotitoli', () => {
  assert.deepEqual(rimappa([parola('x', 0, 100)], [clip({src: 'b.mp4'})], 'a.mp4', 30), []);
});

test('i blocchi rispettano i limiti e non perdono parole', () => {
  const parole = 'Questa è la prova di una frase lunga con il testo da spezzare'.split(' ').map((t, i) => parola(t, i * 300, i * 300 + 300));
  const blocchi = raggruppa(parole, {maxParole: 4, maxCaratteri: 22});
  assert.deepEqual(blocchi.flatMap((b) => b.parole), parole);
  assert.ok(blocchi.every((b) => b.parole.length <= 4));
  assert.ok(blocchi.slice(0, -1).every((b) => !['il', 'una', 'di', 'la'].includes(b.parole.at(-1)!.testo)));
});

test('pause e punti chiudono il blocco', () => {
  const b = raggruppa([parola('Ciao.', 0, 300), parola('Vai', 300, 600), parola('ora', 2000, 2300)], {maxParole: 4, maxCaratteri: 40});
  assert.deepEqual(b.map((x) => x.parole.length), [1, 1, 1]);
});

test('due righe entro 42 caratteri', () => {
  const righe = dueRighe('Questo sottotitolo è abbastanza lungo da richiedere due righe');
  assert.equal(righe.length, 2);
  assert.ok(righe.every((r) => r.length <= 42));
});

test('la musica scende sotto la voce e risale dopo', () => {
  const v = (ms: number) => volumeMusica({ms, tratti: [{daMs: 2000, aMs: 4000}], pienoDb: -14, sottoVoceDb: -24});
  assert.ok(Math.abs(v(0) - lineare(-14)) < 1e-9);
  assert.ok(Math.abs(v(2000) - lineare(-24)) < 1e-9);
  assert.ok(Math.abs(v(6000) - lineare(-14)) < 1e-9);
  assert.equal(trattiParlato([parola('a', 0, 500), parola('b', 1200, 1500), parola('c', 4000, 4200)]).length, 2);
});

test('il limitatore rispetta il tetto e non tocca le parti basse', () => {
  const v = Float32Array.from({length: 48000}, (_, i) => (i > 20000 && i < 20200 ? 0.9 : 0.1) * Math.sin(i / 5));
  const basso = v[2000];
  limita(v, 1, 48000, 6, -2);
  assert.ok(v.every((x) => Math.abs(x) <= lineare(-2) + 1e-4));
  assert.ok(Math.abs(v[2000] - basso * lineare(6)) < 1e-4);
});

test('trova il picco di volume e lo ritaglia 10 s prima e 5 dopo', () => {
  const livelli = Array.from({length: 240}, (_, i) => (i === 100 ? -10 : -30));
  const [m, ...altri] = trovaMomenti(livelli);
  assert.equal(altri.length, 0);
  assert.deepEqual([m.piccoSec, m.inizioSec, m.durataSec], [50, 40, 15.5]);
});

test('tutti i progetti della repo sono validi', () => {
  const cartella = path.resolve(import.meta.dirname, '../progetti');
  for (const f of readdirSync(cartella).filter((x) => x.endsWith('.json'))) {
    const esito = progettoSchema.safeParse(JSON.parse(readFileSync(path.join(cartella, f), 'utf8')));
    assert.ok(esito.success, `${f}: ${esito.error?.message}`);
  }
});
