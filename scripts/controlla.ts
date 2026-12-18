/** npm run controlla -- progetti/x.json  ->  errori che bloccano il render e avvisi di montaggio */
import {existsSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {eImmagine, nomeGrafica} from '../src/lib/progetto.ts';
import type {Progetto} from '../src/lib/progetto.ts';
import {durataTotale, posizioni} from '../src/lib/timeline.ts';
import {infoMedia, leggiProgetto, pubblico, RADICE} from './comune.ts';
import type {Info} from './comune.ts';

export const controlla = async (p: Progetto) => {
  const errori: string[] = [];
  const avvisi: string[] = [];
  const info = new Map<string, Info>();
  const file = [
    ...p.clip.map((c) => c.src), ...p.broll.map((b) => b.src), ...p.suoni.map((s) => s.src),
    p.voce, p.musica?.src, p.facecam?.src, p.sottotitoli?.file, p.miniatura?.src,
  ].filter((f): f is string => Boolean(f));
  for (const f of new Set(file)) {
    const grafica = nomeGrafica(f);
    if (grafica) {
      if (!existsSync(path.join(RADICE, 'grafiche', `${grafica}.tsx`))) errori.push(`Grafica mancante: grafiche/${grafica}.tsx`);
    } else if (!existsSync(pubblico(f))) errori.push(`File mancante: public/${f}`);
    else if (!eImmagine(f) && !f.endsWith('.json')) {
      try {
        info.set(f, await infoMedia(pubblico(f)));
      } catch {
        errori.push(`File non leggibile: public/${f}`);
      }
    }
  }

  const pos = posizioni(p.clip, p.fps);
  const totale = durataTotale(p) / p.fps;
  const lampi: number[] = [];
  p.clip.forEach((c, i) => {
    const s = info.get(c.src);
    const n = `Clip ${i + 1}`;
    const visibile = pos[i].durata / p.fps;
    if (s) {
      if (c.inizioSec + c.durataSec > s.durataSec + 0.05) errori.push(`${n}: arriva a ${(c.inizioSec + c.durataSec).toFixed(1)} s ma il file dura ${s.durataSec.toFixed(1)} s`);
      if (c.velocita < 1 && s.fps * c.velocita < p.fps * 0.95)
        avvisi.push(`${n}: a ${c.velocita}x servono ${Math.round(p.fps / c.velocita)} fps, la sorgente ne ha ${Math.round(s.fps)}: il rallenty sarà meno fluido`);
      const ritaglio = p.formato === 'short' && c.adatta === 'riempi' ? Math.max(1080 / s.larghezza, 1920 / s.altezza) : Math.max(1920 / s.larghezza, 1080 / s.altezza);
      const ingrandimento = ritaglio * (c.zoom?.a ?? 1);
      if (c.adatta === 'riempi' && ingrandimento > (p.formato === 'short' ? 1.9 : 1.35)) avvisi.push(`${n}: ingrandito ${ingrandimento.toFixed(1)}x, può risultare morbido`);
    }
    if (p.formato === 'short' && visibile > 4 && !c.zoom) avvisi.push(`${n}: ${visibile.toFixed(1)} s senza cambi; negli short cambia qualcosa ogni 2-4 s`);
    if (c.zoom && c.zoom.alSec >= visibile) avvisi.push(`${n}: lo zoom parte dopo la fine del clip`);
    if (c.lampoAlSec !== null) lampi.push(pos[i].inizio / p.fps + c.lampoAlSec);
  });
  lampi.sort((a, b) => a - b);
  if (lampi.some((t, i) => lampi[i + 3] !== undefined && lampi[i + 3] - t <= 1)) errori.push('Più di 3 lampi in un secondo: rischio per chi è fotosensibile');

  if (p.formato === 'short') {
    if (totale > 180) errori.push(`Lo short dura ${totale.toFixed(0)} s: il massimo utile è 180`);
    else if (totale > 60) avvisi.push(`Dura ${totale.toFixed(0)} s: su YouTube oltre 60 s un brano rivendicato blocca il video`);
    if (p.endScreen) errori.push('Negli short non si usa endScreen');
    if (!p.testi.some((t) => t.stile === 'hook' && t.daSec <= 0.1)) avvisi.push('Manca il testo hook al secondo 0');
  }
  if (!p.promessa) avvisi.push('Manca la promessa: scrivi in una frase cosa ottiene chi guarda');
  for (const t of p.testi) {
    const minimo = t.testo.split(/\s+/).length * 0.3;
    if (t.durataSec < minimo) avvisi.push(`Testo «${t.testo}»: ${t.durataSec} s sono pochi, servono almeno ${minimo.toFixed(1)} s`);
    if (t.daSec + t.durataSec > totale + 0.05) avvisi.push(`Testo «${t.testo}»: finisce dopo la fine del video`);
  }
  for (const b of p.broll) {
    const s = info.get(b.src);
    if (s && b.inizioSec + b.durataSec > s.durataSec + 0.05) errori.push(`B-roll ${b.src}: il file è troppo corto`);
  }
  if (p.facecam) {
    const s = info.get(p.facecam.src);
    const scarto = p.facecam.scartoSec;
    if (s && p.clip.some((c) => c.facecam !== 'no' && (c.inizioSec + scarto < 0 || c.inizioSec + c.durataSec + scarto > s.durataSec + 0.05)))
      errori.push('La facecam non copre tutti i clip: controlla scartoSec o usa "facecam": "no"');
  }
  if (p.musica && !p.musica.licenza) avvisi.push('Musica senza licenza annotata: compila musica.licenza');
  if (p.musica && !p.sottotitoli && (p.voce || p.clip.some((c) => c.volumeDb === null)))
    avvisi.push('Senza sottotitoli la musica non si abbassa sotto la voce: trascrivi e, se non li vuoi vedere, usa "visibili": false');
  return {errori, avvisi, totale};
};

export const stampaControllo = async (p: Progetto) => {
  const {errori, avvisi, totale} = await controlla(p);
  console.log(`${p.nome}: ${p.formato}, ${totale.toFixed(1)} s, ${p.fps} fps, ${p.clip.length} clip`);
  avvisi.forEach((a) => console.log(`  ! ${a}`));
  errori.forEach((e) => console.log(`  ✗ ${e}`));
  if (errori.length > 0) process.exit(1);
  console.log(avvisi.length > 0 ? `✓ Nessun errore, ${avvisi.length} avvisi da valutare` : '✓ Nessun problema');
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await stampaControllo(leggiProgetto(process.argv[2]));
