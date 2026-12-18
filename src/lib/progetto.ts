import {z} from 'zod';

/** Schema unico dei file in progetti/. I tempi sono in secondi, i volumi in dB. */

const colore = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'usa un colore tipo #FFD600');
const punto = z.object({x: z.number().min(0).max(100), y: z.number().min(0).max(100)});

export const clipSchema = z.object({
  /** percorso dentro public/, es. media/partita.mp4. Anche immagini, oppure "grafica:nome" per grafiche/nome.tsx */
  src: z.string().min(1),
  inizioSec: z.number().min(0).default(0),
  /** secondi di SORGENTE: a velocita 0.5 occupano il doppio nel video */
  durataSec: z.number().positive(),
  velocita: z.number().min(0.1).max(8).default(1),
  /** null = 0 dB, oppure muto se il progetto ha una voce separata */
  volumeDb: z.number().max(6).nullable().default(null),
  /** punto da tenere al centro dell'interesse, in percentuale */
  fuoco: punto.default({x: 50, y: 50}),
  zoom: z
    .object({
      da: z.number().min(1).max(3).default(1),
      a: z.number().min(1).max(3),
      alSec: z.number().min(0).default(0),
      durataSec: z.number().min(0).default(0.2),
    })
    .nullable()
    .default(null),
  /** secondo del clip, già nel tempo del video, in cui parte l'effetto */
  scossaAlSec: z.number().min(0).nullable().default(null),
  lampoAlSec: z.number().min(0).nullable().default(null),
  /** come si ENTRA in questo clip; ignorata sul primo */
  transizione: z.enum(['taglio', 'dissolvenza', 'scorrimento']).default('taglio'),
  /** "sfondo" mostra il clip intero con il resto sfocato dietro */
  adatta: z.enum(['riempi', 'sfondo']).default('riempi'),
  facecam: z.enum(['angolo', 'grande', 'piena', 'no']).default('angolo'),
});

export const testoSchema = z.object({
  testo: z.string().min(1),
  sotto: z.string().default(''),
  daSec: z.number().min(0),
  durataSec: z.number().positive(),
  stile: z.enum(['hook', 'titolo', 'urlo', 'nome', 'etichetta']),
});

export const progettoSchema = z.object({
  formato: z.enum(['short', 'gaming', 'lungo']),
  nome: z.string().regex(/^[a-z0-9-]+$/, 'solo minuscole, numeri e trattini'),
  /** la frase che riassume cosa ottiene chi guarda */
  promessa: z.string().default(''),
  fps: z.union([z.literal(30), z.literal(60)]).default(30),
  colore: colore.default('#FFD600'),
  clip: z.array(clipSchema).min(1),
  broll: z
    .array(
      z.object({
        src: z.string().min(1),
        daSec: z.number().min(0),
        durataSec: z.number().positive(),
        inizioSec: z.number().min(0).default(0),
      }),
    )
    .default([]),
  testi: z.array(testoSchema).default([]),
  suoni: z
    .array(z.object({src: z.string().min(1), alSec: z.number().min(0), volumeDb: z.number().max(6).default(-12)}))
    .default([]),
  facecam: z
    .object({
      src: z.string().min(1),
      /** tempo facecam meno tempo gioco */
      scartoSec: z.number().default(0),
      angolo: z.enum(['alto-sinistra', 'alto-destra', 'basso-sinistra', 'basso-destra']).default('basso-sinistra'),
      larghezza: z.number().min(200).max(960).default(384),
      volumeDb: z.number().max(6).nullable().default(null),
    })
    .nullable()
    .default(null),
  voce: z.string().nullable().default(null),
  musica: z
    .object({
      src: z.string().min(1),
      /** da dove viene il brano e con quale licenza */
      licenza: z.string().default(''),
      pienoDb: z.number().max(0).default(-14),
      sottoVoceDb: z.number().max(0).default(-24),
    })
    .nullable()
    .default(null),
  sottotitoli: z
    .object({
      /** JSON prodotto da npm run trascrivi */
      file: z.string().min(1),
      /** "clip" = tempi del file di origine, rimappati sui tagli; "video" = tempi del montaggio */
      tempi: z.enum(['clip', 'video']).default('video'),
      /** con tempi "clip": quale sorgente è stata trascritta */
      sorgente: z.string().default(''),
      visibili: z.boolean().default(true),
    })
    .nullable()
    .default(null),
  /** true = video sponsorizzato: sottotitoli nella zona sicura degli annunci */
  annuncio: z.boolean().default(false),
  endScreen: z
    .object({durataSec: z.number().min(5).max(20).default(15), testo: z.string().default('Guarda anche')})
    .nullable()
    .default(null),
  miniatura: z
    .object({
      src: z.string().min(1),
      alSec: z.number().min(0).default(0),
      testo: z.string().default(''),
      /** ingrandisce l'immagine: serve margine per poterla spostare */
      scala: z.number().min(1).max(3).default(1),
      /** sposta il soggetto a destra (+) o a sinistra (-), in % della larghezza */
      spostaX: z.number().min(-50).max(50).default(0),
      fuoco: punto.default({x: 50, y: 50}),
    })
    .nullable()
    .default(null),
  /** riempito da calculateMetadata: non scriverlo a mano */
  parole: z
    .array(z.object({testo: z.string(), daMs: z.number(), aMs: z.number()}))
    .default([]),
});

export type Progetto = z.output<typeof progettoSchema>;
export type ProgettoGrezzo = z.input<typeof progettoSchema>;
export type Clip = z.output<typeof clipSchema>;
export type Testo = z.output<typeof testoSchema>;

export const DIMENSIONI = {
  short: {width: 1080, height: 1920},
  gaming: {width: 1920, height: 1080},
  lungo: {width: 1920, height: 1080},
} as const;

export const COMPOSIZIONE = {short: 'Short', gaming: 'Gaming', lungo: 'Lungo'} as const;

/** "grafica:nome" -> "nome", altrimenti null */
export const nomeGrafica = (src: string) => src.match(/^grafica:([a-z0-9-]+)$/)?.[1] ?? null;

export const eImmagine = (src: string) => /\.(png|jpe?g|webp|avif)$/i.test(src);
