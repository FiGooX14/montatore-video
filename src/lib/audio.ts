import type {Tratto} from './parole.ts';

export const lineare = (db: number) => 10 ** (db / 20);

/** Volume lineare della musica al tempo ms: scende prima della voce e risale dopo. */
export const volumeMusica = ({
  ms,
  tratti,
  pienoDb,
  sottoVoceDb,
  attaccoMs = 250,
  rilascioMs = 600,
}: {
  ms: number;
  tratti: Tratto[];
  pienoDb: number;
  sottoVoceDb: number;
  attaccoMs?: number;
  rilascioMs?: number;
}) => {
  let presenza = 0;
  for (const t of tratti) {
    const entrata = (ms - (t.daMs - attaccoMs)) / attaccoMs;
    const uscita = (t.aMs + rilascioMs - ms) / rilascioMs;
    presenza = Math.max(presenza, Math.min(1, entrata, uscita));
  }
  return lineare(pienoDb + (sottoVoceDb - pienoDb) * presenza);
};

/**
 * Alza il volume e abbassa solo i picchi che supererebbero il tetto, con 5 ms di anticipo.
 * Canali alternati (interleaved), campioni tra -1 e 1. Modifica l'array ricevuto.
 */
export const limita = (v: Float32Array, canali: number, hz: number, guadagnoDb: number, tettoDb: number) => {
  const guadagno = lineare(guadagnoDb);
  const tetto = lineare(tettoDb);
  const anticipo = Math.round(hz * 0.005);
  const rilascio = Math.exp(-1 / (hz * 0.08));
  const n = Math.floor(v.length / canali);
  const serve = new Float32Array(n + anticipo).fill(1);
  for (let i = 0; i < n; i++) {
    let picco = 0;
    for (let c = 0; c < canali; c++) picco = Math.max(picco, Math.abs(v[i * canali + c]) * guadagno);
    serve[i] = picco > tetto ? tetto / picco : 1;
  }
  // minimo sui prossimi 5 ms, rilascio graduale, poi media mobile: nessun gradino udibile
  const coda: number[] = [];
  let testa = 0;
  let livello = 1;
  const curva = new Float32Array(n);
  for (let i = 0; i < n + anticipo; i++) {
    while (coda.length > testa && serve[coda[coda.length - 1]] >= serve[i]) coda.pop();
    coda.push(i);
    if (coda[testa] < i - anticipo) testa++;
    if (i >= anticipo) {
      const minimo = serve[coda[testa]];
      livello = minimo < livello ? minimo : Math.min(minimo, 1 - (1 - livello) * rilascio);
      curva[i - anticipo] = livello;
    }
  }
  let somma = anticipo;
  for (let i = 0; i < n; i++) {
    somma += curva[i] - (i >= anticipo ? curva[i - anticipo] : 1);
    for (let c = 0; c < canali; c++) v[i * canali + c] *= guadagno * Math.min(1, somma / anticipo);
  }
  return v;
};
