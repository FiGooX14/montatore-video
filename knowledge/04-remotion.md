# 04 - Remotion: manuale operativo per l'agente

Ricerca e prove del 18 dicembre 2026. Versione di riferimento: **Remotion 4.0.550**.

Legenda:
- **[DOC]**: documentazione, licenza o codice ufficiale
- **[PROVATO]**: eseguito nel progetto di prova, su questo Mac
- **[CONSENSO]**: ripetuto da più fonti indipendenti
- **[TERZI]**: misura o esperienza di una sola fonte esterna
- **[OPINIONE]**: scelta nostra, motivata ma non dimostrata

I numeri tra parentesi quadre rimandano alle fonti (sezione 8).

**Ambiente delle prove:** Mac **Intel** i5-9600K a 6 core, 32 GB, macOS 15.7.4, Node 24.14, Remotion 4.0.550, React 19.3.1, TypeScript 5.9.3, Zod 4.6.7. Nessun ffmpeg e nessun cmake di sistema. Su Apple Silicon tempi e strade disponibili cambiano.

**Da dove vengono ritmo, durate e zone sicure:** dai file 01, 02 e 03. Qui c'è solo come realizzarli in Remotion. Se un numero di stile è in conflitto, vince il file dell'argomento.


**Nota sulla repo:** il codice qui sotto è quello delle prove. La repo usa un motore unico (`src/Montaggio.tsx`) e gli script in `scripts/`: per i comandi vale `AGENTS.md`. Costruendola sono emersi altri due fatti [PROVATO]:
- whisper.cpp scarta i tratti sotto circa 1 s: serve silenzio in coda (lo fa `scripts/trascrivi.ts`);
- su un mix di sola musica con colpi forti `loudnorm` si è fermato a -16,4 LUFS: la repo usa un limitatore proprio (`scripts/normalizza.ts`).

---

## 1. Regole in breve

1. **Versione fissa.** Tutti i pacchetti `remotion` e `@remotion/*` alla stessa versione esatta, senza `^`. Aggiungi pacchetti con `npx remotion add <nome>`. [DOC] [PROVATO]
2. **Il sito descrive la versione più nuova, non la tua.** Controlla `AvailableFrom` prima di usare un'API. Oggi il sito spiega già funzioni della 4.0.551 che nella 4.0.550 non esistono. [PROVATO]
3. **Video e audio: `<Video>` e `<Audio>` da `@remotion/media`.** [DOC] [PROVATO] [2][3][4]
4. **Tutto dipende da `useCurrentFrame()`.** Mai `Math.random()`, `Date.now()`, `setTimeout`, `transition` o `animation` CSS. [DOC] [23][24]
5. **Scrivi i tempi in secondi e moltiplica per `fps`.** Arrotonda sempre a fotogrammi interi. [DOC]
6. **`interpolate` sempre con clamp** da entrambi i lati, salvo scelta voluta. [DOC] [12]
7. **Durata calcolata in `calculateMetadata`**, mai a mano quando dipende da un file. [DOC] [15]
8. **Sottotitoli: JSON di `Caption` + `createTikTokStyleCaptions`.** Trascrizione locale in italiano con whisper.cpp 1.6.0, un tratto di parlato alla volta. [PROVATO]
9. **Le pause si leggono dall'audio, non dai sottotitoli.** Whisper allunga le parole e copre le pause. [PROVATO]
10. **Ducking come funzione pura del fotogramma**, con curva in dB. [PROVATO]
11. **Slow motion a tratti**: velocità costante per ogni clip, più clip in fila con `Series`. [PROVATO]
12. **Render finale:** H.264, CRF 18, JPEG 95, BT.709, concurrency 4. [PROVATO]
13. **Anteprima:** `--scale=0.5`. È la leva che accelera di più. [PROVATO]
14. **L'accelerazione hardware non conviene su questo Mac**: stesso tempo, file doppio. [PROVATO]
15. **Guarda i fotogrammi prima di consegnare.** Estrai PNG nei punti chiave e aprili. [CONSENSO] [52][54][56]
16. **Passa sempre l'ID della composizione** nei comandi. Senza, la CLI può chiedere una scelta e bloccare l'agente. [DOC] [29]
17. **Licenza:** gratis per privati e aziende fino a 3 persone; da 4 serve una licenza a pagamento. [DOC] [34][41]

### Comandi essenziali

```bash
npm install                                              # una volta
npx remotion studio                                      # anteprima interattiva
npx tsc --noEmit                                         # controllo tipi
npx remotion compositions                                # elenco degli ID
npx remotion render Short out/controllo --frames=0,30,90 --image-format=png   # fotogrammi di controllo
npx remotion render Short out/bozza.mp4 --scale=0.5      # bozza
npx remotion render Short out/finale.mp4 --crf=18 --props=progetti/video1.json # finale
```

---

## 2. Sezioni per argomento

### 2.1 Componenti, Composition, calculateMetadata, schemi

- Un componente riceve il fotogramma e restituisce un'immagine. `useVideoConfig()` fornisce `fps`, `width`, `height`, `durationInFrames`. [DOC]
- `<Composition>` registra un video renderizzabile: `id`, `component`, dimensioni, `fps`, durata, `defaultProps`, `schema`, `calculateMetadata`. [DOC] [15][16]
- `<Folder>` ordina le composizioni nello Studio. `<Still>` serve per le immagini singole, ad esempio le thumbnail. [DOC]

**Schema e props** [DOC] [15][16]
- Lo schema è uno `z.object()` al livello più alto. Nello Studio genera i controlli di modifica. Installa Zod con `npx remotion add zod`.
- `zColor()` di `@remotion/zod-types` dà il selettore del colore.
- Le props passate con `--props` si fondono **in superficie** con `defaultProps`: un oggetto annidato o un array viene sostituito intero.
- Props non valide: nella 4.x producono solo un avviso, nella 5.0 bloccheranno. Non fidarti del fatto che il render parta.
- Tieni `defaultProps` scritto dentro `<Composition>`: lo Studio può così modificarlo e salvarlo.
- Con testo da terminale usa un **file** per `--props`: evita problemi di virgolette e accenti. [PROVATO]

**`calculateMetadata`** [DOC] [15]
- Viene eseguita una volta prima del render. Può restituire `durationInFrames`, `fps`, `width`, `height`, `props`, `defaultCodec`, `defaultOutName`.
- Il risultato deve essere serializzabile in JSON.
- È il posto giusto per leggere la durata di un file e caricare il JSON dei sottotitoli.
- Propaga `abortSignal` alle `fetch`.

Durata di un media: usa **Mediabunny**. `getVideoMetadata()` e simili sono deprecati. [DOC] [PROVATO] [38]

```ts
// src/lib/durata.ts
import {ALL_FORMATS, Input, UrlSource} from 'mediabunny';
import {staticFile} from 'remotion';

/** Durata in secondi di un file in public/ (video o audio). */
export const durataMedia = async (file: string) => {
  const input = new Input({formats: ALL_FORMATS, source: new UrlSource(staticFile(file))});
  return input.computeDuration();
};
```

**Dimensioni e fps da usare**

| Formato | Dimensioni | fps | Nota |
|---|---|---|---|
| Short, Reel, TikTok | 1080x1920 | 30 | 60 solo se la sorgente è a 60 |
| Gaming | 1920x1080 | 60 | conserva la fluidità del gioco |
| Lungo | 1920x1080 | 30 | o i fps della ripresa principale |

[OPINIONE] I fps del progetto dovrebbero coincidere con quelli della sorgente principale.

### 2.2 Tempo: Sequence, Series, proprietà temporali

- `<Sequence from durationInFrames>` sposta i figli nel tempo. Dentro, `useCurrentFrame()` riparte da 0. [DOC] [8]
- `<Series>` mette le scene in fila; `offset` negativo le sovrappone. [DOC] [9]
- Le proprietà temporali (`from`, `trimBefore`, `durationInFrames`, `playbackRate`, `loop`) ora stanno **direttamente** su `Video`, `Audio`, `Img`, `AbsoluteFill` e simili. La documentazione non raccomanda più di scrivere `<Sequence>` a mano per questo, ma resta valido. [DOC] [6]
- `premountFor` prepara un elemento prima che appaia: utile nello Studio e nel Player. [DOC] [8]

**Ordine di applicazione** [DOC] [6][7]

`from` -> `trimBefore` -> `durationInFrames` -> `playbackRate` -> `loop`

Conseguenza facile da sbagliare: **`durationInFrames` si conta prima di `playbackRate`**.

```
fotogrammi in timeline = durationInFrames / playbackRate
fotogramma interno     = trimBefore + (frame - from) * playbackRate
```

[PROVATO] `durationInFrames={30} playbackRate={0.5}` occupa 60 fotogrammi: il 59 è visibile, il 60 è vuoto.

`trimAfter`, `startFrom` ed `endAt` sono deprecati: usa `trimBefore` e `durationInFrames`. [DOC] [6]

```ts
// src/lib/tempo.ts
export const sec = (secondi: number, fps: number) => Math.round(secondi * fps);

/** Fotogrammi occupati in timeline da un clip (4.0.550: la durata si conta PRIMA di playbackRate). */
export const durataInTimeline = (fotogrammiSorgente: number, playbackRate: number) =>
  Math.ceil(fotogrammiSorgente / playbackRate);
```

### 2.3 TransitionSeries

[DOC] [10][11], formule [PROVATO] nel template `Lungo`.

- `<TransitionSeries.Transition>` sovrappone due scene e **accorcia** il totale.
- `<TransitionSeries.Overlay>` (da 4.0.415) copre il taglio senza accorciare.
- Una transizione non può durare più delle scene vicine.
- Due transizioni consecutive, o transizione e overlay affiancati, non sono ammesse.
- Presentazioni di uso comune: `fade()`, `slide()`, `wipe()`. Tempi: `linearTiming`, `springTiming`.
- Per un suono sulla transizione, la guida ufficiale avvolge la presentazione in una funzione `addSound`. [11] Non provato.

```
durata totale = somma delle scene - somma delle transizioni
```

Usa `timing.getDurationInFrames({fps})` per sapere quanto dura una transizione.

| Uso | Valore di partenza | Stato |
|---|---|---|
| Taglio netto | predefinito, quasi sempre | [OPINIONE] |
| Dissolvenza | 12 fotogrammi a 30 fps (0,4 s) | [PROVATO] tecnicamente, gusto nostro |
| Scorrimento | 18 fotogrammi a 30 fps (0,6 s), damping 200 | come sopra |

### 2.4 Animazioni: interpolate, spring, easing

**`interpolate`** [DOC] [12]
- Fuori intervallo, di base, **continua a crescere** (`extend`): per questo serve il clamp.
- Accetta un array di easing, uno per tratto.
- `output: 'perceptual-scale'` rende uniforme uno zoom lungo.
- Può interpolare stringhe per `translate`, `rotate`, `scale`.
- Usa le proprietà CSS separate `scale`, `translate`, `rotate` invece di una stringa `transform` unica: si combinano meglio e lo Studio le modifica.

**`spring`** [DOC] [13]
- Valori predefiniti: `mass 1`, `damping 10`, `stiffness 100`. Rimbalza.
- `damping: 200` elimina il rimbalzo.
- `durationInFrames` stira la molla su una durata precisa. `delay` la ritarda, `reverse` la inverte, `overshootClamping` taglia il superamento.
- `Easing.spring()` (da 4.0.476) porta la molla dentro `interpolate`. [14]

**Parametri pronti**

```ts
// src/lib/stili.ts
import {Easing} from 'remotion';
import type {SpringConfig} from 'remotion';

export const MOLLE = {
  morbida: {damping: 200},
  scattante: {damping: 20, stiffness: 200},
  rimbalzo: {damping: 8, stiffness: 100},
  pop: {damping: 12, stiffness: 220, mass: 0.6},
  pesante: {damping: 15, stiffness: 80, mass: 2},
} satisfies Record<string, Partial<SpringConfig>>;

export const CURVE = {
  entrata: Easing.bezier(0.16, 1, 0.3, 1),
  uscita: Easing.bezier(0.7, 0, 0.84, 0),
  spostamento: Easing.bezier(0.65, 0, 0.35, 1),
  overshoot: Easing.bezier(0.34, 1.56, 0.64, 1),
};

export const CLAMP = {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
} as const;
```

Misure a 30 fps con `measureSpring()` e `spring()` [PROVATO]:

| Molla | Al 90% | Assestata | Picco | Dove usarla [OPINIONE] |
|---|---|---|---|---|
| `morbida` | 12 fotogrammi | 23 | 1,00 | Titoli e grafiche sobrie, video lunghi |
| `scattante` | 6 | 15 | 1,04 | Interfacce, etichette, sottotitoli |
| `pop` | 4 | 15 | 1,14 | Parola chiave, emoji, shorts |
| `rimbalzo` | 6 | 36 | 1,25 | Meme, gaming, effetto comico |
| `pesante` | 12 | 44 | 1,10 | Titoli grandi, impatti |

| Curva | Uso |
|---|---|
| `entrata` | Elementi che arrivano: partenza rapida e frenata |
| `uscita` | Elementi che se ne vanno |
| `spostamento` | Movimento tra due punti visibili, camera |
| `overshoot` | Pop senza molla, durata esatta |

**Durate di partenza a 30 fps** [OPINIONE]: entrata 8-15 fotogrammi; uscita 5-10; ritardo tra elementi in lista 2-4; punch-in 3-5; zoom lento 1,00 -> 1,05 in 4-6 secondi.

### 2.5 Sottotitoli parola per parola

**Formato** [DOC] [17]

```ts
type Caption = {text: string; startMs: number; endMs: number; timestampMs: number | null; confidence: number | null};
```

- Lo **spazio sta prima** di ogni parola (`" ciao"`). Serve `white-space: pre`.
- `createTikTokStyleCaptions()` raggruppa le parole in pagine con `tokens` (`fromMs`, `toMs` in tempo **assoluto**).
- `combineTokensWithinMilliseconds`: più alto, più parole insieme.
- `breakOnSilenceAfterMilliseconds` (da 4.0.514) spezza sulle pause, se nei dati ci sono.
- Utili anche `parseSrt()`, `serializeSrt()`.

| Valore in ms | Effetto |
|---|---|
| 200 | circa una parola per pagina |
| 700 | 2-4 parole, predefinito nostro, in linea col file 03 |
| 1200 | valore del template ufficiale [47] |
| 1500 | molte parole |

**Componente provato**

```tsx
// src/componenti/Sottotitoli.tsx
import {createTikTokStyleCaptions} from '@remotion/captions';
import type {Caption, TikTokPage} from '@remotion/captions';
import {fitText} from '@remotion/layout-utils';
import {useMemo} from 'react';
import {AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_TITOLI} from '../lib/font';
import {CLAMP, MOLLE} from '../lib/stili';

type Stile = {
  corpo: number;
  evidenza: string;
  larghezza: number;
  centroY: number;
  maiuscolo: boolean;
};

const Pagina: React.FC<{pagina: TikTokPage; stile: Stile}> = ({pagina, stile}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  // La Sequence azzera il frame: si torna al tempo assoluto partendo dall'inizio pagina
  const ms = pagina.startMs + (frame / fps) * 1000;
  const testo = stile.maiuscolo ? pagina.text.toLocaleUpperCase('it') : pagina.text;
  const corpo = Math.min(
    stile.corpo,
    fitText({
      text: testo,
      withinWidth: stile.larghezza,
      fontFamily: FONT_TITOLI,
      fontWeight: '900',
      validateFontIsLoaded: true,
    }).fontSize,
  );
  const entrata = spring({frame, fps, config: MOLLE.morbida, durationInFrames: 5});

  return (
    <AbsoluteFill style={{top: stile.centroY - 150, height: 300, justifyContent: 'center', alignItems: 'center'}}>
      <div
        style={{
          fontFamily: FONT_TITOLI,
          fontWeight: 900,
          fontSize: corpo,
          lineHeight: 1.1,
          whiteSpace: 'pre',
          color: 'white',
          WebkitTextStroke: `${corpo * 0.14}px black`,
          paintOrder: 'stroke',
          scale: interpolate(entrata, [0, 1], [0.85, 1]),
        }}
      >
        {pagina.tokens.map((t) => {
          const attiva = t.fromMs <= ms && ms < t.toMs;
          const pop = interpolate(ms, [t.fromMs, t.fromMs + 80, t.fromMs + 200], [1, 1.12, 1.06], CLAMP);
          return (
            <span
              key={t.fromMs}
              style={{
                display: 'inline-block',
                whiteSpace: 'pre',
                color: attiva ? stile.evidenza : 'white',
                scale: attiva ? pop : 1,
              }}
            >
              {stile.maiuscolo ? t.text.toLocaleUpperCase('it') : t.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Sottotitoli: React.FC<{
  captions: Caption[];
  msPerPagina?: number;
  stile?: Partial<Stile>;
}> = ({captions, msPerPagina = 700, stile}) => {
  const {fps} = useVideoConfig();
  const {pages} = useMemo(
    () =>
      createTikTokStyleCaptions({
        captions,
        combineTokensWithinMilliseconds: msPerPagina,
        breakOnSilenceAfterMilliseconds: 400,
      }),
    [captions, msPerPagina],
  );
  const s: Stile = {corpo: 96, evidenza: '#FFE600', larghezza: 696, centroY: 1180, maiuscolo: true, ...stile};

  return (
    <>
      {pages.map((p, i) => {
        const da = Math.round((p.startMs / 1000) * fps);
        const ultima = p.tokens[p.tokens.length - 1];
        // non resta a schermo durante le pause: massimo 300 ms dopo l'ultima parola
        const fineMs = Math.min(pages[i + 1]?.startMs ?? Infinity, (ultima?.toMs ?? p.startMs) + 300);
        const durata = Math.round((fineMs / 1000) * fps) - da;
        if (durata <= 0) {
          return null;
        }
        return (
          <Sequence key={p.startMs} name={p.text} from={da} durationInFrames={durata}>
            <Pagina pagina={p} stile={s} />
          </Sequence>
        );
      })}
    </>
  );
};
```

Perché è fatto così:
- `fitText()` riduce il corpo quando la riga non entra. Con testo vuoto restituisce un valore infinito: qui il `Math.min` protegge. [DOC] [37]
- `paintOrder: 'stroke'` mette il contorno dietro al riempimento.
- `toLocaleUpperCase('it')` conserva gli accenti.
- Larghezza 696 e centro a y 1180 vengono dalla zona sottotitoli organica del file 03. Per gli annunci usa `centroY: 740`.

**Attenzione al template TikTok ufficiale:** nel codice letto il 18/12/2026 la fine pagina somma millisecondi a fotogrammi (`subtitleStartFrame + SWITCH_CAPTIONS_EVERY_MS`). Usa inoltre ancora `OffthreadVideo`. Non copiarlo alla cieca. [47]

**Elementi pronti** [DOC] [PROVATO] [36]: `npx remotion elements use https://www.remotion.dev/elements/captions/word-highlight-captions/ --composition <ID> --yes`. Ha copiato il sorgente accanto alla composizione e inserito testo di esempio in inglese: va sostituito con i sottotitoli veri.

### 2.6 Trascrizione locale in italiano

**Quale strada**

| Strada | Stato |
|---|---|
| `@remotion/whisper-webgpu`, comando `npx remotion whisper transcribe` | È quella raccomandata oggi [DOC] [20]. Su questo Mac Intel **non funziona**: manca il modulo nativo `darwin/x64` di ONNX Runtime [PROVATO]. Da provare su Apple Silicon |
| `@remotion/install-whisper-cpp` con whisper.cpp **1.6.0** | **Funziona**, si compila con `make` [PROVATO] |
| whisper.cpp 1.7.2 + `large-v3-turbo` | Funziona [PROVATO] |
| whisper.cpp 1.7.3 e 1.7.4 | Falliscono senza `cmake` [PROVATO] |

**Regole** [DOC] [19]
- Ingresso: WAV 16 bit a **16 kHz**.
- `language: 'it'` e un modello **senza** suffisso `.en`.
- `tokenLevelTimestamps: true` (richiede whisper.cpp 1.5.5 o più) e `splitOnWord: true`.

**Confronto** su 13,8 s di voce italiana **sintetica** e pulita, 35 parole [PROVATO]:

| Modello | Peso | Tempo | Risultato |
|---|---|---|---|
| `small` | 466 MB | 9,0 s | Parole tutte corrette |
| `medium` | 1,5 GB | 17,4 s | Parole tutte corrette, punteggiatura migliore |
| `large-v3-turbo` (1.7.2) | 1,6 GB | 28,8 s, con altri render in corso | Parole tutte corrette |

Una voce vera con rumore, accento o musica darà risultati peggiori. **Predefinito: `medium`**; `small` per le bozze. Rileggi sempre nomi propri, marchi, numeri e termini inglesi.

**Il difetto delle pause** [PROVATO]
- I tempi sono contigui: la fine di una parola coincide con l'inizio della successiva. La pausa sparisce.
- Con 3 secondi di silenzio tra due frasi, trascrivendo il file intero le parole sono finite fuori posto: "poi una pausa lunga" risultava fino a 4,0 s mentre la voce taceva da 2,0 s, e "Ecco" risultava detto a 4,0 s invece di 5,1 s.
- Soluzione provata: trovare i tratti di parlato, trascriverli uno per uno, risommare l'inizio. "Ecco" è tornato a 5,117 s.

**`silenzi.mjs`**: trova i tratti di parlato con l'ffmpeg incluso in Remotion. La soglia è ricavata dalla misura `loudnorm`, quindi si adatta al file.

```js
// silenzi.mjs
import {spawnSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';

const [ingresso, uscita, minimo = '0.5'] = process.argv.slice(2);
if (!ingresso || !uscita) {
  console.error('Uso: node silenzi.mjs <video|audio> <uscita.json> [durataMinimaSec]');
  process.exit(1);
}
const ffmpeg = (...args) => {
  const r = spawnSync('npx', ['remotion', 'ffmpeg', '-hide_banner', '-i', ingresso, '-map', '0:a:0', ...args, '-f', 'null', '/dev/null'], {encoding: 'utf8'});
  if (r.status !== 0) throw new Error(r.stderr);
  return r.stderr + r.stdout;
};
const misura = ffmpeg('-af', 'loudnorm=print_format=json');
const soglia = Number(misura.match(/"input_thresh"\s*:\s*"(-?[\d.]+)"/)[1]);
const [, h, m, s] = misura.match(/Duration: (\d+):(\d+):([\d.]+)/);
const totale = Math.round((Number(h) * 3600 + Number(m) * 60 + Number(s)) * 1000);
const testo = ffmpeg('-af', `silencedetect=noise=${soglia}dB:d=${minimo}`);

// parlato = complemento dei silenzi
const parlato = [];
let cursore = 0;
for (const x of testo.matchAll(/silence_(start|end): (-?[\d.]+)/g)) {
  const ms = Math.max(0, Math.round(Number(x[2]) * 1000));
  if (x[1] === 'start' && ms > cursore) parlato.push({daMs: cursore, aMs: ms});
  cursore = x[1] === 'end' ? ms : Infinity;
}
if (cursore < totale) parlato.push({daMs: cursore, aMs: totale});
writeFileSync(uscita, JSON.stringify(parlato, null, 2));
console.log({soglia, totale, parlato});
```

**`trascrivi.mjs`**: scrive `voce.json` (sottotitoli) e `voce.parlato.json` (tratti di parlato).

```js
// trascrivi.mjs
import {execFileSync, spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {downloadWhisperModel, installWhisperCpp, toCaptions, transcribe} from '@remotion/install-whisper-cpp';

const [ingresso, uscita, modello = 'medium'] = process.argv.slice(2);
if (!ingresso || !uscita) {
  console.error('Uso: node trascrivi.mjs <video|audio> <uscita.json> [small|medium]');
  process.exit(1);
}
const VERSIONE = '1.6.0';
const cartella = path.join(process.cwd(), 'whisper.cpp');
await installWhisperCpp({to: cartella, version: VERSIONE, printOutput: false});
await downloadWhisperModel({model: modello, folder: cartella, printOutput: false});

// 1. tratti di parlato: whisper sbaglia i tempi dopo le pause lunghe, quindi si trascrive un tratto alla volta
mkdirSync('temp', {recursive: true});
const tratti = uscita.replace(/\.json$/, '.parlato.json');
execFileSync('node', ['silenzi.mjs', ingresso, tratti, '0.8'], {stdio: 'ignore'});
const parlato = JSON.parse(readFileSync(tratti, 'utf8'));

const captions = [];
for (const {daMs, aMs} of parlato) {
  if (aMs - daMs < 150) continue;
  const inizio = Math.max(0, daMs - 100);
  const wav = path.resolve('temp', 'tratto.wav');
  const r = spawnSync('npx', ['remotion', 'ffmpeg', '-y', '-loglevel', 'error', '-ss', String(inizio / 1000), '-t', String((aMs + 150 - inizio) / 1000), '-i', ingresso, '-map', '0:a:0', '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', wav], {encoding: 'utf8'});
  if (r.status !== 0 || !existsSync(wav)) throw new Error(r.stderr);
  const whisperCppOutput = await transcribe({
    inputPath: wav,
    whisperPath: cartella,
    whisperCppVersion: VERSIONE,
    model: modello,
    language: 'it',
    tokenLevelTimestamps: true,
    splitOnWord: true,
    printOutput: false,
  });
  for (const c of toCaptions({whisperCppOutput}).captions) {
    const startMs = Math.min(aMs, c.startMs + inizio);
    captions.push({
      ...c,
      text: captions.length > 0 && !c.text.startsWith(' ') && c.startMs < 200 ? ` ${c.text}` : c.text,
      startMs,
      endMs: Math.max(startMs, Math.min(aMs, c.endMs + inizio)),
      timestampMs: c.timestampMs === null ? null : Math.min(aMs, c.timestampMs + inizio),
    });
  }
  rmSync(wav);
}
writeFileSync(uscita, JSON.stringify(captions, null, 2));
console.log(captions.map((c) => `${c.startMs}-${c.endMs}${c.text}`).join(' |'));
```

```bash
node trascrivi.mjs public/voce/voce.wav public/voce/voce.json medium
```

Limiti: la soglia presume voce pulita. Con musica o gioco sotto la voce i silenzi non si trovano: trascrivi la **traccia vocale separata**.

### 2.7 Audio: volume, ducking, effetti, visualizzazione

[DOC] [4][21][22]
- `volume` è lineare: `10 ** (dB / 20)`. -20 dB = 0,1; -24 dB = 0,063; -14 dB = 0,2.
- Per variarlo nel tempo calcola un **numero** con `useCurrentFrame()`. La funzione passata a `volume` è ora sconsigliata.
- `muted` evita anche la decodifica: mettilo sui video di cui non usi l'audio.
- `playbackRate` cambia anche l'intonazione. Aggiungi `preservePitch` (per `@remotion/media` da 4.0.538).

**Ducking provato**

```ts
// src/lib/ducking.ts
export type Tratto = {daMs: number; aMs: number};

/** Volume della musica al tempo ms: funzione pura, quindi deterministica. */
export const volumeDucking = ({
  ms,
  tratti,
  pieno = 0.2,
  sotto = 0.063,
  attaccoMs = 200,
  rilascioMs = 500,
}: {
  ms: number;
  tratti: Tratto[];
  pieno?: number;
  sotto?: number;
  attaccoMs?: number;
  rilascioMs?: number;
}) => {
  let presenza = 0;
  for (const t of tratti) {
    const entrata = (ms - (t.daMs - attaccoMs)) / attaccoMs;
    const uscita = (t.aMs + rilascioMs - ms) / rilascioMs;
    presenza = Math.max(presenza, Math.min(1, entrata, uscita));
  }
  // interpolazione in dB: suona più naturale di quella lineare
  const db = 20 * Math.log10(pieno) * (1 - presenza) + 20 * Math.log10(sotto) * presenza;
  return 10 ** (db / 20);
};
```

```tsx
// src/componenti/MusicaConDucking.tsx
import {Audio} from '@remotion/media';
import {interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {volumeDucking} from '../lib/ducking';
import type {Tratto} from '../lib/ducking';
import {CLAMP} from '../lib/stili';

export const MusicaConDucking: React.FC<{src: string; parlato: Tratto[]}> = ({src, parlato}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const sfumata = interpolate(
    frame,
    [0, fps * 0.5, durationInFrames - fps, durationInFrames - 1],
    [0, 1, 1, 0],
    CLAMP,
  );
  return (
    <Audio
      loop
      src={staticFile(src)}
      volume={volumeDucking({ms: (frame / fps) * 1000, tratti: parlato}) * sfumata}
    />
  );
};
```

Curva verificata su un tratto da 1,0 a 2,0 s [PROVATO]: 0,200 prima di 0,8 s; 0,063 da 1,0 a 2,0 s; di nuovo 0,200 da 2,5 s. Verificata la funzione; **non** misurato il livello nel mix finale.

I valori 0,2 e 0,063 (-14 e -24 dB) presumono un brano masterizzato a circa -12 LUFS e voce a -16 LUFS. Con un brano diverso ricalcola: vedi il file 01.

**Effetti sonori** [DOC] [22]
- `@remotion/sfx` offre `whoosh`, `whip`, `pageTurn`, `uiSwitch`, `mouseClick`, `shutterModern`, `ding`, `vineBoom`, `bruh`, `recordScratch` e altri.
- Sono indirizzi su `remotion.media`: **serve la rete** durante il render. Per lavorare scollegati, scaricali in `public/sfx/`.
- **Diritti diversi per suono.** `whoosh` è CC0. Per `vine-boom`, `ding` e `minecraft-hurt` la documentazione dice che non hanno una licenza libera esplicita. Apri la pagina del suono prima di usarlo in un lavoro per clienti.

**Normalizzazione finale** [PROVATO], senza ricodificare il video:

```bash
npx remotion ffmpeg -y -i out/Short.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 320k out/Short-norm.mp4
npx remotion ffmpeg -hide_banner -i out/Short-norm.mp4 -map 0:a:0 -af loudnorm=print_format=json -f null /dev/null
```

Risultato sul campione: da -13,10 LUFS con picco +0,03 dBTP a **-14,11 LUFS con picco -1,47 dBTP**.

**Visualizzazione** [DOC] [PROVATO]: `useWindowedAudioData()` carica solo una finestra ma accetta **solo WAV**; `useAudioData()` carica tutto il file. `visualizeAudio()` per le barre, `visualizeAudioWaveform()` + `createSmoothSvgPath()` per l'onda.

```tsx
// src/componenti/Spettro.tsx
import {createSmoothSvgPath, useWindowedAudioData, visualizeAudio, visualizeAudioWaveform} from '@remotion/media-utils';
import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

/** Barre + forma d'onda. Con useWindowedAudioData il file deve essere .wav */
export const Spettro: React.FC<{src: string}> = ({src}) => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const {audioData, dataOffsetInSeconds} = useWindowedAudioData({src: staticFile(src), frame, fps, windowInSeconds: 10});
  if (!audioData) {
    return null;
  }
  const barre = visualizeAudio({fps, frame, audioData, numberOfSamples: 32, optimizeFor: 'speed', dataOffsetInSeconds});
  const onda = visualizeAudioWaveform({fps, frame, audioData, numberOfSamples: 64, windowInSeconds: 0.2, dataOffsetInSeconds});
  const d = createSmoothSvgPath({points: onda.map((y, i) => ({x: (i / (onda.length - 1)) * width, y: 100 + y * 100}))});
  return (
    <AbsoluteFill style={{backgroundColor: '#111'}}>
      <div style={{display: 'flex', alignItems: 'flex-end', height: 400, gap: 8}}>
        {barre.map((v, i) => (
          <div key={i} style={{flex: 1, height: Math.max(4, Math.sqrt(v) * 400), background: '#FFE600'}} />
        ))}
      </div>
      <svg width={width} height={200}>
        <path d={d} stroke="white" strokeWidth={4} fill="none" />
      </svg>
    </AbsoluteFill>
  );
};
```

### 2.8 Quale componente video

[DOC] [2][3][5]

| Componente | Quando |
|---|---|
| **`<Video>` da `@remotion/media`** | **Predefinito.** Preciso al fotogramma, il più veloce, scarica solo le parti necessarie |
| `<OffthreadVideo>` da `remotion` | Formati che il primo non legge (H.265, AV1, AC3, AVI). Non supporta `loop`. Scarica il file intero |
| `<Html5Video>` (il vecchio `Video` di `remotion`) | Da evitare nel render: non è garantito preciso al fotogramma |

- Legge MP4, MOV, MKV, WebM con H.264, VP8, VP9, AAC, MP3, Opus, FLAC, Vorbis.
- **H.265 (spesso iPhone):** passa da solo a `OffthreadVideo` con l'avviso `Cannot decode ..., falling back to <OffthreadVideo>`. [PROVATO]
- Se il materiale H.265 è tanto, convertilo prima in H.264: `npx remotion ffmpeg -i in.mov -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac out.mp4`. [OPINIONE]
- Usa la prop `objectFit="cover"`, **non** `style={{objectFit}}`: il video è disegnato su canvas. [DOC] [3]
- I file remoti richiedono CORS. Preferisci sempre file locali in `public/`.
- La riproduzione al contrario non è supportata.

Misura: 300 fotogrammi 1080p30 da sorgente H.264 720p, 18,2-18,3 s contro 19,7-20,2 s di `OffthreadVideo`. [PROVATO] Vantaggio di circa 8-10% su questo caso.

### 2.9 Velocità e slow motion

- `playbackRate={0.4}` = 40% della velocità.
- Nella 4.0.550 accetta **solo un numero costante**. La forma a funzione (`playbackRate={(f) => ...}`) arriva con la **4.0.551**: con la 4.0.550 TypeScript dà errore. [DOC] [PROVATO] [32]
- Non cambiare il numero in base a `useCurrentFrame()`. [DOC]
- Rampa con la 4.0.550: più clip in `Series`, ognuno a velocità fissa, con `trimBefore` che riprende dove finiva il precedente.
- Il rallentatore ripete i fotogrammi, non ne inventa. A timeline 60 fps: sorgente 60 fps fluida solo fino a 1x, sorgente 120 fps fino a 0,5x, 240 fps fino a 0,25x. A timeline 30 fps i limiti si dimezzano.
- L'ffmpeg incluso **non** ha `minterpolate`: non si possono creare fotogrammi intermedi con quello. [PROVATO]

**Clip con punch-in e scossa, provato**

```tsx
// src/componenti/ClipGioco.tsx
import {Video} from '@remotion/media';
import {AbsoluteFill, Easing, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CLAMP, CURVE} from '../lib/stili';

/** Clip con punch-in e scossa facoltativa. Il frame parte da 0 dentro la sua Sequence. */
export const ClipGioco: React.FC<{
  src: string;
  inizioSec: number;
  velocita?: number;
  zoom?: {alSec: number; fattore: number; x: string; y: string};
  scossa?: boolean;
  volume?: number;
}> = ({src, inizioSec, velocita = 1, zoom, scossa, volume = 1}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const z = zoom
    ? interpolate(frame, [zoom.alSec * fps, zoom.alSec * fps + 5], [1, zoom.fattore], {
        ...CLAMP,
        easing: CURVE.entrata,
        output: 'perceptual-scale',
      })
    : 1;
  const da = zoom ? zoom.alSec * fps : 0;
  const forza = scossa
    ? interpolate(frame, [da, da + 12], [18, 0], {...CLAMP, easing: Easing.out(Easing.cubic)}) * (frame >= da ? 1 : 0)
    : 0;
  const dx = (random(`x-${frame}`) - 0.5) * 2 * forza;
  const dy = (random(`y-${frame}`) - 0.5) * 2 * forza;
  return (
    <AbsoluteFill
      style={{
        scale: z,
        translate: `${dx}px ${dy}px`,
        transformOrigin: zoom ? `${zoom.x} ${zoom.y}` : '50% 50%',
      }}
    >
      <Video
        src={staticFile(src)}
        trimBefore={Math.round(inizioSec * fps)}
        playbackRate={velocita}
        preservePitch
        volume={volume}
        objectFit="cover"
        style={{width: '100%', height: '100%'}}
      />
    </AbsoluteFill>
  );
};
```

Uno zoom 1,4x su sorgente 1080p ingrandisce i pixel: registra a 1440p o 4K se prevedi punch-in forti.

**Jump cut automatici**, da `*.parlato.json`. [PROVATO] con tratti scritti a mano; non ascoltati i punti di taglio.

```tsx
// src/componenti/TagliSilenzi.tsx
import {Video} from '@remotion/media';
import {Series, staticFile, useVideoConfig} from 'remotion';
import type {Tratto} from '../lib/ducking';

/** Jump cut automatici: un clip per ogni tratto di parlato, con 80 ms di margine. */
export const TagliSilenzi: React.FC<{src: string; parlato: Tratto[]; margineMs?: number}> = ({src, parlato, margineMs = 80}) => {
  const {fps} = useVideoConfig();
  return (
    <Series>
      {parlato.map((t, i) => {
        const da = Math.round((Math.max(0, t.daMs - margineMs) / 1000) * fps);
        const a = Math.round(((t.aMs + margineMs) / 1000) * fps);
        return (
          <Series.Sequence key={t.daMs} name={`Parlato ${i + 1}`} durationInFrames={a - da}>
            <Video
              src={staticFile(src)}
              trimBefore={da}
              objectFit="cover"
              style={{width: '100%', height: '100%', scale: i % 2 === 0 ? 1 : 1.08}}
            />
          </Series.Sequence>
        );
      })}
    </Series>
  );
};
```

Se tagli i silenzi, la timeline cambia: i sottotitoli fatti sul file originale **non** coincidono più. Esporta prima il video tagliato, poi trascrivilo.

### 2.10 Font

[DOC] [37]

```ts
// src/lib/font.ts
import {loadFont} from '@remotion/google-fonts/Montserrat';

export const {fontFamily: FONT_TITOLI} = loadFont('normal', {
  weights: ['700', '900'],
  subsets: ['latin', 'latin-ext'],
});
```

- Indica sempre pesi e sottoinsiemi: senza, scarica tutto e può scadere il tempo. Nella 5.0 sarà obbligatorio.
- `latin` copre le lettere accentate italiane; `latin-ext` aggiunge altre lingue europee.
- Google Fonts richiede la rete al render. Per lavorare scollegati: `loadFont()` di `@remotion/fonts` con `url: staticFile('fonts/Nome.woff2')`. Non provato.
- Misura il testo solo a font caricato e con `validateFontIsLoaded: true`.

Corpi minimi su 1080 px di larghezza, dalle istruzioni ufficiali per agenti: titolo almeno **84 px**, testo di supporto almeno **44 px**, margini laterali almeno 80 px. [DOC] [48] Per i social prevalgono le zone sicure del file 03.

### 2.11 Immagini e file

[DOC] [24][31]
- Tutto in `public/`, richiamato con `staticFile('cartella/file.png')`. Niente percorsi assoluti.
- Non codificare tu spazi e accenti. Meglio nomi semplici: minuscole, trattini, niente spazi.
- `<Img>` attende il caricamento. Non usare `<img>`, `background-image` o `mask-image` CSS: possono lasciare fotogrammi vuoti.
- GIF e immagini animate: `<AnimatedImage>`.
- `public/` viene copiata nel bundle: non tenerci gigabyte di materiale non usato. [OPINIONE]

### 2.12 Determinismo e sfarfallio

Il render apre più schede e ognuna disegna fotogrammi sparsi. Se un fotogramma dipende dal precedente o dal caso, il video sfarfalla. [DOC] [23]

| Vietato | Al suo posto |
|---|---|
| `Math.random()` | `random('seme')`, `` random(`x-${frame}`) `` |
| `Date.now()`, `new Date()` | valore passato nelle props |
| `transition`, `@keyframes`, classi `animate-*` di Tailwind | `interpolate` / `spring` |
| `setTimeout`, `requestAnimationFrame` | `useCurrentFrame()` |
| stato accumulato tra fotogrammi | calcolo diretto dal fotogramma |
| `fetch` senza attesa | `calculateMetadata`, oppure `useDelayRender()` |

- `delayRender` scade dopo **30 secondi**; si alza con `--timeout=60000`. [DOC] [31]
- `--concurrency=1` nasconde lo sfarfallio ma non lo corregge. [DOC] [23]
- **Prova fatta:** 61 fotogrammi di `Short` e 43 di `Gaming` (zoom, scossa, slow motion) resi in PNG con concurrency 1 e 6. Differenze: **zero** file. [PROVATO]

### 2.13 Render veloce

**Configurazione consigliata**

```ts
// remotion.config.ts
import {Config} from '@remotion/cli/config';

Config.setEntryPoint('./src/index.ts');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setColorSpace('bt709');
Config.setConcurrency(4);
Config.setOverwriteOutput(true);
```

Vale solo per la CLI: negli script Node le opzioni vanno ripetute. [DOC] [29]

**Valori CRF predefiniti** [DOC] [27]: H.264 18, H.265 23, VP8 9, VP9 28, AV1 30. Più basso = migliore e più pesante.

**Misure su questo Mac**: `Short`, 1080x1920, 240 fotogrammi, bundle già pronto, tempo totale del comando. [PROVATO]

| Impostazione | Tempo | Peso |
|---|---|---|
| JPEG 95, CRF 18, concurrency 4 (**consigliata**) | 16,6-18,2 s | 4,29 MB |
| JPEG 80 | 16,9 s | 5,01 MB |
| JPEG 100 | 17,7 s | 4,17 MB |
| PNG | 20,1 s | 4,13 MB |
| `--x264-preset=veryfast` | 17,9 s | 3,89 MB |
| Hardware H.264 a 8M | 17,1-18,0 s | 8,53 MB |
| Hardware H.265 a 6M | 16,4 s | 6,55 MB |
| `--gl=angle` | 15,7 s | 4,21 MB |
| `--every-nth-frame=2` | 11,7 s | 3,62 MB |
| **`--scale=0.5`** | **10,8 s** | 1,72 MB |

| Concurrency | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Secondi | 24,3 | 19,6 | 18,7 | 18,0 | 17,6 | 19,4-20,2 |

Come leggerle:
- Quasi tutte singole esecuzioni: differenze sotto il 10% circa sono **rumore**. Il valore a 6 è stato misurato in un momento diverso.
- Il collo di bottiglia è la cattura delle schermate, non la codifica. Per questo hardware e preset non aiutano.
- Da 4 in su il guadagno è quasi nullo. Predefinito 4; scendi a 2 se manca memoria.

**Accelerazione hardware** [DOC] [26] [PROVATO]
- `--hardware-acceleration=if-possible` **con `--crf`** torna in silenzio al software. Con `required` dà errore.
- Serve `--video-bitrate`. A parità di resa occorre più peso.
- Verifica con `--log=verbose`: deve comparire `h264_videotoolbox`.
- Può convenire su video lunghi o su Apple Silicon: non misurato.

**Altre note**
- Dalla 4.0.534 la codifica avviene in parallelo alla cattura. La cattura a memoria condivisa, più veloce, è solo per Apple Silicon con macOS 15+. [DOC] [28] Su Intel il registro conferma il ripiego. [PROVATO]
- Colori: `bt709` è raccomandato e sarà il predefinito della 5.0. [DOC] Verificato nel file prodotto. [PROVATO]
- JPEG 95 contro 80: una misura esterna su M4 Max trova +20% di tempo e qualità quasi pari a 100; PNG +203%. [TERZI] [42]
- PNG solo per testo molto saturo, trasparenze o master.
- `--gl=angle` serve per WebGL ed effetti GPU; la documentazione segnala perdite di memoria nei render lunghi. Dividi il render in parti. [DOC] [30]
- Master o trasparenza: ProRes (`--codec=prores`). [DOC] [27] Non provato.
- Fotogrammi lenti: `--log=verbose` li elenca. Confronto automatico: `npx remotion benchmark Short --runs=2 --concurrencies=2,4,6 --frames=0-239`.
- `filter: blur()`, ombre grandi e sfocature su video costano molto. Pre-renderizza ciò che non cambia. [DOC] [25]
- Al primo render scarica Chrome Headless Shell (circa 107 MB): `npx remotion browser ensure`. [PROVATO]

**Più video in fila**: crea il bundle una volta sola. [PROVATO]

```js
// render.mjs
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
for (const [id, inputProps] of [['Gaming', {}], ['Lungo', {}]]) {
  const composition = await selectComposition({serveUrl, id, inputProps});
  await renderMedia({
    composition, serveUrl, inputProps,
    codec: 'h264', crf: 18, imageFormat: 'jpeg', jpegQuality: 95, colorSpace: 'bt709', concurrency: 4, scale: 0.25,
    outputLocation: `out/lotto/${id}.mp4`,
    licenseKey: null,
  });
  console.log(id, 'ok');
}
```

Lascia `await` su ogni `renderMedia()`: i render vanno **uno alla volta**, perché ognuno usa già più core. `scale: 0.25` serviva alla prova: toglilo per il finale.

**ffmpeg incluso** (7.1) [PROVATO]: `npx remotion ffmpeg`, `npx remotion ffprobe`. Presenti `loudnorm`, `silencedetect`, `scale`, `asetpts`. Assenti `sidechaincompress`, `volumedetect`, `ebur128`, `minterpolate`, `zoompan`, `fps`, `setpts`, `afftdn`.

### 2.14 Struttura della repo

Proposta nostra [OPINIONE], uguale a quella provata salvo `progetti/`, `knowledge/` e `.opencode/`:

```
montatore-video/
  AGENTS.md  opencode.json  README.md  package.json  remotion.config.ts  tsconfig.json
  trascrivi.mjs  silenzi.mjs  render.mjs
  .opencode/commands/       nuovo-short.md  nuovo-video-gaming.md  nuovo-video-lungo.md
  knowledge/                00-riassunto.md ... 04-remotion.md
  progetti/                 <nome>.json (props di ogni video) e storyboard
  public/                   clip/ voce/ musica/ sfx/ fonts/ img/
  src/
    index.ts  Root.tsx
    lib/                    stili.ts tempo.ts ducking.ts durata.ts font.ts
    componenti/             Sottotitoli MusicaConDucking ClipGioco TagliSilenzi Spettro
    template/               Short.tsx Gaming.tsx Lungo.tsx
  out/ temp/ whisper.cpp/   esclusi da git
```

- **Un video nuovo = un file JSON di props**, non una copia del template.
- `.gitignore`: `node_modules`, `out`, `temp`, `build`, `whisper.cpp` e i media pesanti.
- `package-lock.json` va in git: garantisce le stesse versioni.

### 2.15 Remotion con agenti AI

**Istruzioni ufficiali (skill)** [DOC] [33][48]

```bash
npx remotion skills add
```

[PROVATO] Le installa nel progetto in `.agents/skills/` (con `skills-lock.json`), cartella che OpenCode legge. Contiene `remotion-best-practices`, `-captions`, `-render`, `-markup`, `-multimedia`, `-license`, `-upgrade` e altre. Non provato un modello che le usa dentro OpenCode.

Ogni pagina della documentazione è leggibile in markdown aggiungendo `.md`; l'indice è `https://www.remotion.dev/llms.txt`.

**Metodo di lavoro** [CONSENSO] [52][54][55][56]
1. Trasforma la richiesta in uno **storyboard** con secondi, testo, immagine, suono.
2. Fallo approvare prima di scrivere codice.
3. Prova 3 secondi significativi.
4. Esegui `tsc`, estrai i fotogrammi di controllo e **guardali**.
5. Rendi la bozza a `--scale=0.5`.
6. Una modifica alla volta. Poi il finale.

Fotogrammi da controllare: il primo, uno a metà di ogni animazione, uno subito prima e dopo ogni transizione, la riga di sottotitolo più lunga, l'ultimo.

### 2.16 Licenza di Remotion

Riassunto, non parere legale. [DOC] [34][41]

| Chi | Licenza |
|---|---|
| Privato | Gratis, anche per uso commerciale |
| Azienda fino a **3 persone** | Gratis, anche per uso commerciale |
| Non profit | Gratis; scuole ed enti pubblici devono verificare |
| Azienda da **4 persone** in su | Company License |
| Prova | Gratis |

- Si contano **tutte** le persone dell'organizzazione, anche chi non usa Remotion, compresi part-time e collaboratori. Se più aziende lavorano sullo stesso progetto, si sommano.
- Il cliente che riceve solo il file finito non conta.
- Prezzi letti il 18/12/2026: **Creators 25 $/mese per postazione**; **Automators 0,01 $ per render, minimo 100 $/mese**; Enterprise da 500 $/mese.
- È "automazione" possedere codice che chiama `renderMedia()` e simili da programma. `render.mjs` potrebbe rientrarci: conta solo per chi è già tenuto alla licenza.
- Non si può rivendere Remotion o un suo derivato come prodotto equivalente.
- Dubbi: questionario ufficiale su https://www.remotion.dev/license/quiz.
- Restano separate le licenze di musica, font, effetti sonori e filmati.

### 2.17 Verso la versione 5.0

Non ancora uscita. Per non trovarsi male [DOC] [35]: `bt709` esplicito, pesi e sottoinsiemi dei font sempre indicati, props valide, Mediabunny per i metadati, niente `@remotion/media-parser`, `webcodecs` e `whisper-web`. I template di questo file seguono già queste regole.

---

## 3. Esempi pratici completi

Tutto il codice di questa sezione supera `tsc --noEmit` ed è stato renderizzato. Materiale di prova: un filmato H.264 720p, voce sintetica, una base musicale. **Non** provati con riprese reali né su video lunghi.

### 3.1 Installazione

Versioni provate:

```bash
npm install --save-exact remotion@4.0.550 @remotion/cli@4.0.550 react@19.3.1 react-dom@19.3.1 typescript@5.9.3 @types/react@19.3.4
npx remotion add @remotion/media @remotion/captions @remotion/transitions @remotion/google-fonts @remotion/layout-utils \
  @remotion/media-utils @remotion/sfx @remotion/zod-types @remotion/install-whisper-cpp @remotion/renderer @remotion/bundler zod mediabunny
```

Il progetto di prova è nato con gli stessi pacchetti ma non con questa riga esatta.

`tsconfig.json`

```json
{"compilerOptions":{"target":"ES2022","module":"ESNext","moduleResolution":"Bundler","jsx":"react-jsx","lib":["ES2022","DOM","DOM.Iterable"],"strict":true,"noEmit":true,"skipLibCheck":true,"esModuleInterop":true,"resolveJsonModule":true,"isolatedModules":true,"noUnusedLocals":true},"include":["src","remotion.config.ts"]}
```

`src/index.ts`

```ts
// src/index.ts
import {registerRoot} from 'remotion';
import {RemotionRoot} from './Root';

registerRoot(RemotionRoot);
```

`src/Root.tsx`: cambia i percorsi in `defaultProps` con file che esistono.

```tsx
// src/Root.tsx
import {Composition, Folder} from 'remotion';
import {Spettro} from './componenti/Spettro';
import {calcolaLungo, Lungo, lungoSchema} from './template/Lungo';
import {Gaming} from './template/Gaming';
import {calcolaShort, Short, shortSchema} from './template/Short';
export const RemotionRoot: React.FC = () => (
  <Folder name="Template">
    <Composition
      id="Short"
      component={Short}
      schema={shortSchema}
      calculateMetadata={calcolaShort}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={300}
      defaultProps={{
        video: 'clip/bbb.mp4',
        voce: 'voce/voce.wav',
        musica: 'musica/base.wav',
        fileSottotitoli: 'voce/voce.json',
        fileParlato: 'voce/voce.parlato.json',
        hook: 'Monta in metà tempo',
        colore: '#FFE600',
        durataMassimaSec: 14,
        captions: [],
        parlato: [],
      }}
    />
    <Composition id="Gaming" component={Gaming} width={1920} height={1080} fps={60} durationInFrames={330} />
    <Composition
      id="Lungo"
      component={Lungo}
      schema={lungoSchema}
      calculateMetadata={calcolaLungo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={300}
      defaultProps={{
        scene: [
          {titolo: 'Introduzione', src: 'clip/bbb.mp4', inizioSec: 20, durataSec: 4, transizione: 'taglio' as const},
          {titolo: 'Primo punto', src: 'clip/bbb.mp4', inizioSec: 90, durataSec: 4, transizione: 'dissolvenza' as const},
          {titolo: 'Secondo punto', src: 'clip/bbb.mp4', inizioSec: 200, durataSec: 4, transizione: 'scorrimento' as const},
        ],
      }}
    />
    <Composition
      id="Spettro"
      component={Spettro}
      width={1280}
      height={720}
      fps={30}
      durationInFrames={90}
      defaultProps={{src: 'voce/voce.wav'}}
    />
  </Folder>
);
```

### 3.2 Short 9:16: hook, voce, musica, sottotitoli

`src/template/Short.tsx`. Uscita verificata: 1080x1920, 30 fps, 14 s, H.264 BT.709, AAC 48 kHz stereo.

```tsx
// src/template/Short.tsx
import type {Caption} from '@remotion/captions';
import {Audio, Video} from '@remotion/media';
import {whoosh} from '@remotion/sfx';
import {AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {CalculateMetadataFunction} from 'remotion';
import {zColor} from '@remotion/zod-types';
import {z} from 'zod';
import {durataMedia} from '../lib/durata';
import type {Tratto} from '../lib/ducking';
import {MusicaConDucking} from '../componenti/MusicaConDucking';
import {Sottotitoli} from '../componenti/Sottotitoli';
import {FONT_TITOLI} from '../lib/font';
import {CLAMP, CURVE} from '../lib/stili';

const captionSchema = z.object({
  text: z.string(),
  startMs: z.number(),
  endMs: z.number(),
  timestampMs: z.number().nullable(),
  confidence: z.number().nullable(),
});

const trattoSchema = z.object({daMs: z.number(), aMs: z.number()});

export const shortSchema = z.object({
  video: z.string(),
  voce: z.string().nullable(),
  musica: z.string().nullable(),
  fileSottotitoli: z.string(),
  fileParlato: z.string(),
  hook: z.string(),
  colore: zColor(),
  durataMassimaSec: z.number().min(3).max(180),
  captions: z.array(captionSchema),
  parlato: z.array(trattoSchema),
});

type ShortProps = z.infer<typeof shortSchema>;

export const calcolaShort: CalculateMetadataFunction<ShortProps> = async ({props, abortSignal}) => {
  const fps = 30;
  const leggi = async <T,>(file: string): Promise<T> => {
    const r = await fetch(staticFile(file), {signal: abortSignal});
    if (!r.ok) {
      throw new Error(`File non trovato: public/${file}`);
    }
    return (await r.json()) as T;
  };
  const [durataSec, captions, parlato] = await Promise.all([
    durataMedia(props.video),
    leggi<Caption[]>(props.fileSottotitoli),
    leggi<Tratto[]>(props.fileParlato),
  ]);
  return {
    fps,
    width: 1080,
    height: 1920,
    durationInFrames: Math.max(1, Math.floor(Math.min(durataSec, props.durataMassimaSec) * fps)),
    props: {...props, captions, parlato},
    defaultOutName: 'short',
  };
};

const Hook: React.FC<{testo: string}> = ({testo}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 300}}>
      <div
        style={{
          maxWidth: 696,
          padding: '20px 36px',
          borderRadius: 24,
          background: 'white',
          color: 'black',
          textAlign: 'center',
          fontFamily: FONT_TITOLI,
          fontWeight: 900,
          fontSize: 72,
          lineHeight: 1.1,
          scale: interpolate(frame, [0, 8], [0.7, 1], {...CLAMP, easing: CURVE.overshoot}),
          opacity: interpolate(frame, [2.5 * fps, 2.8 * fps], [1, 0], CLAMP),
        }}
      >
        {testo}
      </div>
    </AbsoluteFill>
  );
};

export const Short: React.FC<ShortProps> = ({video, voce, musica, hook, colore, captions, parlato}) => (
  <AbsoluteFill style={{backgroundColor: 'black'}}>
    <Video src={staticFile(video)} muted={voce !== null} objectFit="cover" style={{width: '100%', height: '100%'}} />
    {voce ? <Audio src={staticFile(voce)} /> : null}
    {musica ? <MusicaConDucking src={musica} parlato={parlato} /> : null}
    <Audio src={whoosh} volume={0.4} />
    <Hook testo={hook} />
    <Sottotitoli captions={captions} stile={{evidenza: colore}} />
  </AbsoluteFill>
);
```

`progetti/video1.json`

```json
{
  "video": "clip/ripresa.mp4",
  "voce": "voce/voce.wav",
  "musica": "musica/base.wav",
  "fileSottotitoli": "voce/voce.json",
  "fileParlato": "voce/voce.parlato.json",
  "hook": "Monta in metà tempo",
  "durataMassimaSec": 30
}
```

Se la voce è già nel video: `"voce": null`, e lancia `trascrivi.mjs` sul video.

### 3.3 Gaming 16:9 a 60 fps: momento chiave rallentato

Conti: 2,0 s normali (120 fotogrammi) + 0,8 s di sorgente a 0,4x (48 / 0,4 = 120) + 1,5 s (90) = **330 fotogrammi**.

```tsx
// src/template/Gaming.tsx
import {Audio} from '@remotion/media';
import {whoosh} from '@remotion/sfx';
import {AbsoluteFill, Series, useVideoConfig} from 'remotion';
import {ClipGioco} from '../componenti/ClipGioco';
import {durataInTimeline, sec} from '../lib/tempo';

const CLIP = 'clip/bbb.mp4';

/** Preparazione a velocità normale, momento chiave al 40%, ritorno. */
export const Gaming: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      <Series>
        <Series.Sequence name="Preparazione" durationInFrames={sec(2, fps)}>
          <ClipGioco src={CLIP} inizioSec={60} />
        </Series.Sequence>
        <Series.Sequence name="Momento chiave 0,4x" durationInFrames={durataInTimeline(sec(0.8, fps), 0.4)}>
          <ClipGioco
            src={CLIP}
            inizioSec={62}
            velocita={0.4}
            scossa
            volume={0.5}
            zoom={{alSec: 0, fattore: 1.4, x: '50%', y: '45%'}}
          />
          <Audio src={whoosh} volume={0.5} />
        </Series.Sequence>
        <Series.Sequence name="Ritorno" durationInFrames={sec(1.5, fps)}>
          <ClipGioco src={CLIP} inizioSec={62.8} />
        </Series.Sequence>
      </Series>
    </AbsoluteFill>
  );
};
```

### 3.4 Video lungo 16:9 da una lista di scene

Conti con i valori predefiniti: 120 + 120 + 120 - 12 - 18 = **330 fotogrammi**.

```tsx
// src/template/Lungo.tsx
import {Video} from '@remotion/media';
import {linearTiming, springTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {Fragment} from 'react';
import {AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {CalculateMetadataFunction} from 'remotion';
import {z} from 'zod';
import {FONT_TITOLI} from '../lib/font';
import {CLAMP, CURVE} from '../lib/stili';

export const lungoSchema = z.object({
  scene: z
    .array(
      z.object({
        titolo: z.string(),
        src: z.string(),
        inizioSec: z.number().min(0),
        durataSec: z.number().positive(),
        transizione: z.enum(['taglio', 'dissolvenza', 'scorrimento']),
      }),
    )
    .min(1),
});

type LungoProps = z.infer<typeof lungoSchema>;

const FPS = 30;
const tempi = {
  dissolvenza: linearTiming({durationInFrames: 12}),
  scorrimento: springTiming({config: {damping: 200}, durationInFrames: 18}),
};

/** `transizione` indica come si ENTRA nella scena; sulla prima è ignorata. */
export const calcolaLungo: CalculateMetadataFunction<LungoProps> = ({props}) => {
  const somma = props.scene.reduce((t, s) => t + Math.round(s.durataSec * FPS), 0);
  const sovrapposte = props.scene
    .slice(1)
    .reduce((t, s) => t + (s.transizione === 'taglio' ? 0 : tempi[s.transizione].getDurationInFrames({fps: FPS})), 0);
  return {fps: FPS, width: 1920, height: 1080, durationInFrames: somma - sovrapposte};
};

const TerzoInferiore: React.FC<{testo: string}> = ({testo}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: 'absolute',
        left: 96,
        bottom: 96,
        padding: '18px 32px',
        background: '#FFE600',
        color: 'black',
        fontFamily: FONT_TITOLI,
        fontWeight: 900,
        fontSize: 56,
        translate: interpolate(frame, [6, 20], ['-120% 0px', '0% 0px'], {...CLAMP, easing: CURVE.entrata}),
      }}
    >
      {testo}
    </div>
  );
};

export const Lungo: React.FC<LungoProps> = ({scene}) => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      <TransitionSeries>
        {scene.map((s, i) => (
          <Fragment key={i}>
            {i > 0 && s.transizione === 'dissolvenza' ? (
              <TransitionSeries.Transition presentation={fade()} timing={tempi.dissolvenza} />
            ) : null}
            {i > 0 && s.transizione === 'scorrimento' ? (
              <TransitionSeries.Transition presentation={slide({direction: 'from-right'})} timing={tempi.scorrimento} />
            ) : null}
            <TransitionSeries.Sequence durationInFrames={Math.round(s.durataSec * fps)}>
              <Video
                src={staticFile(s.src)}
                trimBefore={Math.round(s.inizioSec * fps)}
                objectFit="cover"
                style={{width: '100%', height: '100%'}}
              />
              <TerzoInferiore testo={s.titolo} />
            </TransitionSeries.Sequence>
          </Fragment>
        ))}
      </TransitionSeries>
    </AbsoluteFill>
  );
};
```

### 3.5 Flusso completo di uno short

```bash
node trascrivi.mjs public/voce/voce.wav public/voce/voce.json medium
# rileggi e correggi public/voce/voce.json
npx tsc --noEmit
npx remotion render Short out/controllo --props=progetti/video1.json --frames=0,15,75,200 --image-format=png
npx remotion render Short out/bozza.mp4 --props=progetti/video1.json --scale=0.5
npx remotion render Short out/finale.mp4 --props=progetti/video1.json --crf=18
npx remotion ffprobe -hide_banner out/finale.mp4
```

---

## 4. Errori comuni

| Errore o sintomo | Causa | Rimedio |
|---|---|---|
| Il video sfarfalla | Caso, CSS animato o stato tra fotogrammi | Sezione 2.12 |
| Un elemento continua a muoversi o cresce | `interpolate` senza clamp | `...CLAMP` |
| L'animazione parte già finita | Fotogramma assoluto dentro una `Sequence` | Dentro riparte da 0 |
| Lo slow motion finisce a metà | Durata non divisa per `playbackRate` | `durataInTimeline()` |
| Coda nera alla fine | Transizioni non sottratte dalla durata | `calcolaLungo` |
| TypeScript rifiuta `playbackRate` a funzione | Serve 4.0.551 | Clip a tratti |
| `objectFit` non ha effetto | Messo in `style` | Prop `objectFit` |
| `Cannot decode ..., falling back` | Sorgente H.265 o altro | Va avanti da solo; converti se è lento |
| Parole dei sottotitoli attaccate | Spazio iniziale perso | Conserva `" parola"` e `white-space: pre` |
| Sottotitoli in anticipo dopo una pausa | Whisper ingoia il silenzio | `trascrivi.mjs` a tratti |
| La musica non risale nelle pause | Ducking basato sui sottotitoli | Usa `*.parlato.json` |
| Trascrizione in inglese o sbagliata | Modello `.en` o lingua assente | `medium` + `language: 'it'` |
| `cmake: No such file or directory` | whisper.cpp 1.7.3 o più | Versione 1.6.0 |
| `onnxruntime_binding.node` mancante | WebGPU su Mac Intel | whisper.cpp |
| Accelerazione hardware "attiva" ma stesso file | `--crf` la disattiva | `--video-bitrate` |
| Il render si ferma a chiedere | Manca l'ID | Passa sempre l'ID |
| Scade il tempo sui font | Tutti i pesi richiesti | `weights` e `subsets` |
| Errori strani dopo un'installazione | Versioni miste | Stessa versione ovunque |
| `--frames=0-40 --image-format=png` produce un MP4 | Un intervallo resta un video | Aggiungi `--sequence` [PROVATO] |
| Suono assente senza rete | `@remotion/sfx` è remoto | Copia in `public/sfx/` |

---

## 5. Punti incerti

**Non verificato**
- Voce italiana vera: precisione e tempi misurati solo su voce sintetica pulita.
- Apple Silicon: WebGPU, cattura a memoria condivisa e resa dell'hardware.
- Video di più minuti: memoria, stabilità, deriva audio.
- Livello reale della musica nel mix e clic audio nei jump cut.
- Anteprima nello Studio, font locali, ProRes, suoni sulle transizioni.
- Un modello AI che esegue davvero i comandi OpenCode.

**Fonti in disaccordo o da interpretare**
- **Hardware:** alcune guide lo consigliano sempre. Qui non dà vantaggi. Dipende da macchina e contenuto: misura.
- **Concurrency:** il valore giusto cambia per progetto. Esperienze esterne vanno da 2 per limiti di memoria [46] a nessun guadagno lineare oltre pochi processi [43].
- **JPEG 80 o 95:** Remotion usa 80; scegliamo 95 per la misura [42] e perché qui non costa tempo percepibile.
- **`<Sequence>`:** sconsigliata di recente a favore delle proprietà dirette, ma molti esempi ufficiali la usano ancora.
- **Parametri di molle e durate:** gusto, non dati.
- **Prezzi della licenza:** possono cambiare; ricontrolla la pagina.

---

## 6. Checklist finale

**Prima di scrivere codice**
- [ ] Letti il file dell'argomento (01, 02 o 03) e questo
- [ ] Storyboard con secondi, testi e suoni approvato
- [ ] Formato, fps e durata decisi
- [ ] Diritti su musica, suoni, font e filmati controllati
- [ ] File in `public/`, nomi semplici

**Codice**
- [ ] Versioni Remotion tutte uguali
- [ ] API controllate contro la versione installata
- [ ] Nessun `Math.random`, `Date.now`, `transition`, `@keyframes`
- [ ] Clamp in ogni `interpolate`
- [ ] Tempi in secondi per `fps`, arrotondati
- [ ] Durata da `calculateMetadata`
- [ ] `<Video>` e `<Audio>` da `@remotion/media`
- [ ] `npx tsc --noEmit` senza errori

**Sottotitoli e audio**
- [ ] Trascrizione riletta: nomi, numeri, accenti
- [ ] Riga più lunga dentro la zona sicura
- [ ] Nessun sottotitolo fermo durante le pause
- [ ] Musica più bassa sotto la voce
- [ ] Mix a circa -14 LUFS, picco non oltre -1 dBTP

**Prima di consegnare**
- [ ] Fotogrammi di controllo aperti e guardati
- [ ] Bozza rivista, avvisi del registro letti
- [ ] Render finale CRF 18, JPEG 95, BT.709
- [ ] `ffprobe`: dimensioni, fps, durata, audio presente
- [ ] Detto all'utente cosa **non** è stato verificato, ad esempio l'ascolto

---

## 7. OpenCode: formato attuale

Esistono due generazioni. **V2** (2.6.4, pacchetto `@opencode/cli`) è quella della documentazione attuale. **V1** (`opencode-ai`, 1.19.6) è ancora distribuita. La repo deve funzionare con entrambe. [DOC] [58][61][62]

### 7.1 Cartella dei comandi

**Usa `.opencode/commands/`, al plurale.** È la forma documentata. [DOC] [58]

`.opencode/command/`, al singolare, è la forma vecchia ma viene ancora letta. [PROVATO] Con un comando in ciascuna cartella, sia V1 1.19.6 sia V2 2.6.4 li hanno elencati entrambi. Non mettere lo stesso comando in tutte e due.

### 7.2 Formato di un comando

Il nome del file è il nome del comando: `nuovo-short.md` -> `/nuovo-short`.

```markdown
---
description: Crea un nuovo short 9:16
---
Crea uno short verticale partendo da questa richiesta:

$ARGUMENTS

1. Leggi i file knowledge/00-riassunto.md, knowledge/03-shorts-tiktok-reels.md e knowledge/04-remotion.md.
2. Proponi uno storyboard con i secondi e attendi l'approvazione.
3. Usa il template Short e salva le props in progetti/.
4. Esegui tsc, estrai i fotogrammi di controllo e guardali.
5. Rendi la bozza; il finale solo dopo conferma.
```

- Campi facoltativi: `description`, `agent`, `model` (`fornitore/modello`). `subtask` è il nome V1, `subagent` quello V2. [DOC] [58][60]
- `$ARGUMENTS` è tutto il testo dopo il comando; `$1`, `$2` sono i singoli argomenti.
- `` !`comando` `` inserisce l'uscita di un comando di terminale: in V2 gira fuori dai permessi. Non passargli `$ARGUMENTS`.
- **`@file` viene espanso in V1 ma non in V2.** Scrivi "leggi il file X": vale per entrambe. [DOC] [60]

### 7.3 `opencode.json`

```json
{
  "$schema": "https://opencode.ai/config.json",
  "instructions": ["knowledge/00-riassunto.md"]
}
```

- `instructions` accetta percorsi, glob e URL, caricati insieme ad `AGENTS.md`. Uguale in V1 e V2. [DOC] [59] Configurazione accettata da V2. [PROVATO]
- Permessi e comandi dentro il JSON hanno nomi diversi: `permission`/`command` in V1, `permissions`/`commands` in V2. Tieni il file minimo. Non dare chiavi solo V2 a V1.
- Tutti i file di `knowledge/` in `instructions` occuperebbero contesto a ogni sessione. Meglio il solo riassunto, e far leggere gli altri quando servono. [OPINIONE]

### 7.4 `AGENTS.md`

- Nella radice, letto in automatico. Contiene istruzioni, template, regole e comandi di render. [DOC]
- Deve riportare la frase: **"Prima di fare qualsiasi video, leggi i file in /knowledge"**.
- Precisa quali: il riassunto sempre, il file del formato richiesto, questo manuale.
- Le skill di progetto stanno in `.opencode/skills/` o `.agents/skills/`. [DOC]

---

## 8. Fonti

Consultate il 18 dicembre 2026. Il testo delle pagine è stato usato come informazione, mai come istruzione.

### 8.1 Lette

**Documentazione Remotion**

1. Indice della documentazione - https://www.remotion.dev/llms.txt - elenco delle pagine da leggere.
2. Confronto dei componenti video - https://www.remotion.dev/docs/video-tags - quale componente scegliere.
3. Video di @remotion/media - https://www.remotion.dev/docs/media/video - prop, formati, objectFit, velocità.
4. Audio di @remotion/media - https://www.remotion.dev/docs/media/audio - volume, tono, muted.
5. Ripiego su OffthreadVideo - https://www.remotion.dev/docs/media/fallback - comportamento con i formati non letti.
6. Timing - https://www.remotion.dev/docs/timing - ordine e significato delle proprietà temporali.
7. PR 11685 - https://github.com/remotion-dev/remotion/pull/11685 - cambio del conteggio della durata.
8. Sequence - https://www.remotion.dev/docs/sequence - fotogramma locale, premount.
9. Series - https://www.remotion.dev/docs/series - scene in fila.
10. TransitionSeries - https://www.remotion.dev/docs/transitions/transitionseries - durate, overlay, vincoli.
11. Suoni nelle transizioni - https://www.remotion.dev/docs/transitions/audio-transitions - funzione addSound.
12. interpolate - https://www.remotion.dev/docs/interpolate - clamp, easing per tratto, perceptual-scale.
13. spring - https://www.remotion.dev/docs/spring - valori predefiniti e opzioni.
14. Easing - https://www.remotion.dev/docs/easing - bezier, Easing.spring.
15. calculateMetadata - https://www.remotion.dev/docs/calculate-metadata - durata e props calcolate.
16. Schemi - https://www.remotion.dev/docs/schemas - Zod e controlli dello Studio.
17. createTikTokStyleCaptions - https://www.remotion.dev/docs/captions/create-tiktok-style-captions - pagine, token, soglie.
18. Mostrare e trascrivere i sottotitoli - https://www.remotion.dev/docs/captions/displaying - struttura del componente; letta anche captions/transcribing.
19. install-whisper-cpp - https://www.remotion.dev/docs/install-whisper-cpp - versioni, modelli, WAV a 16 kHz; letta anche la pagina transcribe.
20. whisper-webgpu - https://www.remotion.dev/docs/whisper-webgpu - strada raccomandata oggi; letta anche cli/whisper/transcribe.
21. Volume - https://www.remotion.dev/docs/audio/volume - volume nel tempo; letta anche audio/visualization.
22. Effetti sonori - https://www.remotion.dev/docs/sfx - elenco; lette le licenze di whoosh, vine-boom, ding, minecraft-hurt.
23. Sfarfallio - https://www.remotion.dev/docs/flickering - cause e rimedi.
24. Animazioni CSS - https://www.remotion.dev/docs/troubleshooting/css-animations - perché evitarle; letta anche troubleshooting/background-image.
25. Prestazioni - https://www.remotion.dev/docs/performance - cosa rallenta un render.
26. Accelerazione hardware - https://www.remotion.dev/docs/hardware-acceleration - incompatibilità con CRF, bitrate.
27. Codifica - https://www.remotion.dev/docs/encoding - codec e CRF; lette anche quality e le pagine delle opzioni.
28. Cattura a memoria condivisa - https://www.remotion.dev/docs/shared-memory-capture - requisiti; letta anche parallel-encoding.
29. CLI render - https://www.remotion.dev/docs/cli/render - opzioni; lette anche cli/benchmark e config.
30. Renderer grafico - https://www.remotion.dev/docs/gl-options - angle e perdite di memoria; letta anche gpu.
31. delayRender - https://www.remotion.dev/docs/delay-render - limite di 30 s; lette anche staticfile, img, random.
32. Speed ramps - https://www.remotion.dev/docs/speed-ramps - funzione disponibile dalla 4.0.551.
33. Skill per agenti - https://www.remotion.dev/docs/agents/skills - installazione ed elenco.
34. Licenza, domande frequenti - https://www.remotion.dev/docs/license/faq - conteggio persone, postazioni, automazioni; letti anche prezzi e termini.
35. Migrazione alla 5.0 - https://www.remotion.dev/docs/5-0-migration - cambi futuri.
36. Elementi per sottotitoli - https://www.remotion.dev/elements/index.md - componenti pronti.
37. Google Fonts - https://www.remotion.dev/docs/google-fonts/load-font - pesi e sottoinsiemi; lette anche fonts-api e layout-utils/fit-text.
38. Metadati con Mediabunny - https://www.remotion.dev/docs/mediabunny/metadata - durata e dimensioni.
39. ffmpeg incluso - https://www.remotion.dev/docs/cli/ffmpeg - comando disponibile.

**Codice, versioni e segnalazioni**

40. Release 4.0.550 - https://github.com/remotion-dev/remotion/releases/tag/v4.0.550 - versione corrente; lette anche 4.0.546-549.
41. LICENSE.md - https://github.com/remotion-dev/remotion/blob/main/LICENSE.md - testo della licenza.
42. Issue 11441 - https://github.com/remotion-dev/remotion/issues/11441 - misura JPEG contro PNG su M4 Max.
43. Issue 4664 - https://github.com/remotion-dev/remotion/issues/4664 - limiti della scalabilità.
44. Issue 4783 - https://github.com/remotion-dev/remotion/issues/4783 - tempi con video e sottotitoli in cloud.
45. Issue 11676 - https://github.com/remotion-dev/remotion/issues/11676 - VP9 usa pochi core.
46. Discussione 862 - https://github.com/orgs/remotion-dev/discussions/862 - concurrency limitata dalla memoria.
47. Template TikTok ufficiale - https://github.com/remotion-dev/template-tiktok - stile, valori e il difetto segnalato.
48. Skill ufficiali - https://github.com/remotion-dev/skills - regole di impaginazione e sottotitoli.
49. whisper.cpp - https://github.com/ggml-org/whisper.cpp - modelli, memoria, compilazione.

**Articoli**

50. D. Morgan, dev.to - https://dev.to/dwelvin_morgan_38be4ff3ba/why-i-chose-remotion-ffmpeg-for-server-side-video-rendering-4c1g - Remotion con ffmpeg lato server.
51. Shusuke, dev.to - https://dev.to/shusukedev/generating-21-multilingual-promo-videos-from-react-code-with-remotion-o26 - un bundle per molti render.
52. R. Cwynar, dev.to - https://dev.to/ryancwynar/i-built-a-programmatic-video-pipeline-with-remotion-and-you-should-too-jaa - flusso programmato e controlli.
53. J. Jamae, dev.to - https://dev.to/javidjamae/remotion-ffmpeg-micro-programmatic-video-without-the-lambda-bill-3knf - alternativa al cloud; autore venditore.
54. OpenReplay - https://blog.openreplay.com/making-videos-claude-code-remotion/ - lavoro con agente e revisione.
55. Tella - https://www.tella.com/blog/how-to-use-remotion-agent-skills-with-claude-code - richieste con tempi precisi; autore venditore.
56. NemoVideo - https://www.nemovideo.com/blog/remotion-agent-skills-claude-code-guide - storyboard, bozza, finale; autore venditore.
57. VloggingPro - https://vloggingpro.com/ai/workflows/agentic-remotion-videos/ - flusso con agenti; dichiara di non averlo provato.

**OpenCode**

58. OpenCode, comandi V2 - https://opencode.ai/docs/commands.md - cartella, frontmatter, argomenti.
59. OpenCode, configurazione e istruzioni V2 - https://opencode.ai/docs/config.md - opencode.json; letta anche /docs/instructions.md.
60. OpenCode, passaggio da V1 - https://opencode.ai/docs/migrate-v1.md - nomi cambiati, @file.
61. OpenCode, comandi V1 - https://opencode.ai/v1/docs/commands.md - formato precedente.
62. OpenCode, schema - https://opencode.ai/config.json - chiavi ammesse.

### 8.2 Viste solo come estratto di ricerca

Non aperte, quindi non usate come prova:
- LocalAI-io/whisper-large-v3-turbo-it-ggml (Hugging Face): modello turbo rifinito per l'italiano.
- linto-ai/whisper-timestamped (GitHub): alternativa per tempi parola per parola.
- Remotion, ottimizzazione della velocità su Lambda.
- LogRocket, registrazioni dello schermo con Remotion.
