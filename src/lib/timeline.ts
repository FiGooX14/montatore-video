import type {Clip, Progetto} from './progetto.ts';

export type Posizione = {inizio: number; durata: number; transizione: number};

const SECONDI_TRANSIZIONE = {taglio: 0, dissolvenza: 0.4, scorrimento: 0.5} as const;

/** Posizione di ogni clip nel video, in fotogrammi. Le transizioni sovrappongono due clip. */
export const posizioni = (clip: Clip[], fps: number): Posizione[] => {
  const durate = clip.map((c) => Math.max(1, Math.round((c.durataSec / c.velocita) * fps)));
  const esito: Posizione[] = [];
  let fine = 0;
  clip.forEach((c, i) => {
    const durata = durate[i];
    const massima = i === 0 ? 0 : Math.floor(Math.min(durata, durate[i - 1]) / 3);
    const transizione = Math.min(massima, Math.round(SECONDI_TRANSIZIONE[c.transizione] * fps));
    const inizio = fine - transizione;
    esito.push({inizio, durata, transizione});
    fine = inizio + durata;
  });
  return esito;
};

export const durataTotale = (p: Pick<Progetto, 'clip' | 'fps' | 'endScreen'>) => {
  const ultima = posizioni(p.clip, p.fps).at(-1);
  const coda = p.endScreen ? Math.round(p.endScreen.durataSec * p.fps) : 0;
  return (ultima ? ultima.inizio + ultima.durata : 0) + coda;
};
