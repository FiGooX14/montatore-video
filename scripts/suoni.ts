/** Crea gli effetti sonori da zero: nessuna licenza di terzi. */
import {pubblico, scriviWav} from './comune.ts';

const HZ = 48000;
let seme = 7;
const rumore = () => {
  seme = (seme * 1664525 + 1013904223) >>> 0;
  return seme / 2 ** 31 - 1;
};
const crea = (sec: number, f: (t: number, p: number) => number) =>
  Float64Array.from({length: Math.round(sec * HZ)}, (_, i) => f(i / HZ, i / (sec * HZ)));
/** rumore filtrato con taglio variabile */
const soffio = (taglio: (p: number) => number) => {
  let y = 0;
  return (p: number) => (y += taglio(p) * (rumore() - y));
};

const whoosh = soffio((p) => 0.02 + 0.25 * Math.sin(Math.PI * p) ** 2);
const colpo = soffio((p) => 0.3 * (1 - p) ** 4 + 0.005);
const salita = soffio((p) => 0.01 + 0.3 * p ** 2);
let faseRiser = 0;

const SUONI = {
  whoosh: crea(0.45, (_, p) => 1.5 * whoosh(p) * Math.sin(Math.PI * p) ** 2),
  pop: crea(0.12, (t, p) => 0.7 * Math.sin(2 * Math.PI * (420 + 500 * p) * t) * Math.exp(-28 * t) * Math.min(1, t * 400)),
  click: crea(0.05, (t) => 0.5 * Math.sin(2 * Math.PI * 1900 * t) * Math.exp(-140 * t) * Math.min(1, t * 1500)),
  impatto: crea(1, (t, p) => (0.8 * Math.sin(2 * Math.PI * (38 * t + 7 * (1 - Math.exp(-t * 14)))) * Math.exp(-4.5 * t) + 0.6 * colpo(p) * Math.exp(-9 * t)) * Math.min(1, t * 800) * Math.min(1, (1 - p) * 10)),
  riser: crea(1.5, (_, p) => {
    faseRiser += (2 * Math.PI * (120 + 700 * p ** 2)) / HZ;
    return (0.25 * Math.sin(faseRiser) + 0.9 * salita(p)) * p ** 2 * Math.min(1, (1 - p) * 80);
  }),
};

for (const [nome, v] of Object.entries(SUONI)) {
  const picco = v.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
  scriviWav(pubblico(`suoni/${nome}.wav`), v.map((x) => (x / picco) * 0.89));
  console.log(`✓ public/suoni/${nome}.wav`);
}
