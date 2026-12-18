import type {Clip} from './progetto.ts';
import {posizioni} from './timeline.ts';

export type Parola = {testo: string; daMs: number; aMs: number};
export type Tratto = {daMs: number; aMs: number};
export type Blocco = Tratto & {parole: Parola[]};

/** Da token di trascrizione a parole: un token senza spazio iniziale continua la parola precedente. */
export const daCaptions = (captions: {text: string; startMs: number; endMs: number}[]): Parola[] => {
  const parole: Parola[] = [];
  for (const c of captions) {
    const testo = c.text.trim();
    if (!testo) continue;
    const ultima = parole.at(-1);
    if (ultima && !/^\s/.test(c.text)) {
      ultima.testo += testo;
      ultima.aMs = Math.max(ultima.aMs, c.endMs);
    } else {
      parole.push({testo, daMs: c.startMs, aMs: c.endMs});
    }
  }
  return parole;
};

/** Sposta le parole dai tempi della sorgente a quelli del montaggio, scartando ciò che è stato tagliato. */
export const rimappa = (parole: Parola[], clip: Clip[], sorgente: string, fps: number): Parola[] => {
  const esito: Parola[] = [];
  posizioni(clip, fps).forEach((pos, i) => {
    const c = clip[i];
    if (c.src !== sorgente) return;
    const da = c.inizioSec * 1000;
    const a = da + c.durataSec * 1000;
    const base = (pos.inizio / fps) * 1000;
    for (const p of parole) {
      const centro = (p.daMs + p.aMs) / 2;
      if (centro < da || centro >= a) continue;
      esito.push({
        testo: p.testo,
        daMs: Math.round(base + (Math.max(p.daMs, da) - da) / c.velocita),
        aMs: Math.round(base + (Math.min(p.aMs, a) - da) / c.velocita),
      });
    }
  });
  return esito.sort((x, y) => x.daMs - y.daMs);
};

/** Parole che non devono chiudere un blocco: articoli, preposizioni, ausiliari frequenti. */
const LEGATE = new Set(
  'il lo la i gli le un uno una di a da in con su per tra fra del dello della dei degli delle al allo alla ai agli alle dal dalla nel nella sul sulla e o che non è ho hai ha'.split(' '),
);

/** Raggruppa le parole in blocchi leggibili. */
export const raggruppa = (
  parole: Parola[],
  {maxParole, maxCaratteri, pausaMs = 300}: {maxParole: number; maxCaratteri: number; pausaMs?: number},
): Blocco[] => {
  const blocchi: Blocco[] = [];
  let corrente: Parola[] = [];
  const chiudi = () => {
    const prima = corrente[0];
    const ultima = corrente.at(-1);
    if (prima && ultima) blocchi.push({daMs: prima.daMs, aMs: ultima.aMs, parole: corrente});
    corrente = [];
  };
  for (const p of parole) {
    const ultima = corrente.at(-1);
    if (ultima) {
      const lungo = [...corrente, p].map((x) => x.testo).join(' ').length > maxCaratteri;
      const pausa = p.daMs - ultima.aMs > pausaMs;
      const frase = /[.!?…:]$/.test(ultima.testo);
      if (pausa || frase) {
        chiudi();
      } else if (lungo || corrente.length >= maxParole) {
        // non lasciare un articolo o una preposizione in fondo al blocco
        const orfana = corrente.length > 1 && LEGATE.has(ultima.testo.toLocaleLowerCase('it')) ? corrente.pop() : undefined;
        chiudi();
        if (orfana) corrente.push(orfana);
      }
    }
    corrente.push(p);
  }
  chiudi();
  return blocchi;
};

/** Spezza un testo in massimo due righe equilibrate. */
export const dueRighe = (testo: string, maxRiga = 42): string[] => {
  if (testo.length <= maxRiga) return [testo];
  const parole = testo.split(' ');
  let migliore = [testo];
  let scarto = Infinity;
  for (let i = 1; i < parole.length; i++) {
    const righe = [parole.slice(0, i).join(' '), parole.slice(i).join(' ')];
    const penale = LEGATE.has(parole[i - 1].toLocaleLowerCase('it')) ? 12 : 0;
    const fuori = Math.max(0, righe[0].length - maxRiga) + Math.max(0, righe[1].length - maxRiga);
    const s = Math.abs(righe[0].length - righe[1].length) + penale + fuori * 100;
    if (s < scarto) {
      scarto = s;
      migliore = righe;
    }
  }
  return migliore;
};

/** Tratti di parlato; le pause sotto 1 s non fanno risalire la musica. */
export const trattiParlato = (parole: Parola[], pausaMs = 1000): Tratto[] => {
  const tratti: Tratto[] = [];
  for (const p of parole) {
    const ultimo = tratti.at(-1);
    if (ultimo && p.daMs - ultimo.aMs < pausaMs) ultimo.aMs = Math.max(ultimo.aMs, p.aMs);
    else tratti.push({daMs: p.daMs, aMs: p.aMs});
  }
  return tratti;
};
