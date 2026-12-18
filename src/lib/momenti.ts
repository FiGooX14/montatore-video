/** Trova i picchi di volume: candidati highlight, da guardare prima di usarli. */
export type Momento = {inizioSec: number; durataSec: number; piccoSec: number; sopraDb: number};

const mediana = (v: number[]) => {
  const o = [...v].sort((a, b) => a - b);
  return o.length === 0 ? 0 : o[Math.floor(o.length / 2)];
};

export const trovaMomenti = (
  livelliDb: number[],
  {passoSec = 0.5, sogliaDb = 8, finestraSec = 60, unisciSec = 10, primaSec = 10, dopoSec = 5} = {},
): Momento[] => {
  const raggio = Math.round(finestraSec / passoSec / 2);
  const picchi: {sec: number; db: number}[] = [];
  livelliDb.forEach((db, i) => {
    const sopra = db - mediana(livelliDb.slice(Math.max(0, i - raggio), i + raggio + 1));
    if (sopra >= sogliaDb && db > -50) picchi.push({sec: i * passoSec, db: sopra});
  });
  const gruppi: {sec: number; db: number}[][] = [];
  for (const p of picchi) {
    const g = gruppi.at(-1);
    if (g && p.sec - g[g.length - 1].sec < unisciSec) g.push(p);
    else gruppi.push([p]);
  }
  const totale = livelliDb.length * passoSec;
  return gruppi
    .map((g) => {
      const max = g.reduce((a, b) => (b.db > a.db ? b : a));
      const inizioSec = Math.max(0, g[0].sec - primaSec);
      const fine = Math.min(totale, g[g.length - 1].sec + passoSec + dopoSec);
      return {inizioSec, durataSec: fine - inizioSec, piccoSec: max.sec, sopraDb: Math.round(max.db * 10) / 10};
    })
    .sort((a, b) => b.sopraDb - a.sopraDb);
};
