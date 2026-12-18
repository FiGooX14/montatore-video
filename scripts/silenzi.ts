import {infoMedia, misuraAudio, remotion} from './comune.ts';
import type {Tratto} from '../src/lib/parole.ts';

/** Tratti di parlato: complemento dei silenzi. La soglia si adatta al volume del file. */
export const trovaParlato = async (file: string, minimoSec: number): Promise<Tratto[]> => {
  const soglia = Number(misuraAudio(file).input_thresh);
  const totale = Math.round((await infoMedia(file)).durataSec * 1000);
  const testo = remotion(['ffmpeg', '-hide_banner', '-nostdin', '-i', file, '-map', '0:a:0', '-af', `silencedetect=noise=${soglia}dB:d=${minimoSec}`, '-f', 'null', '/dev/null']);
  const parlato: Tratto[] = [];
  let cursore = 0;
  for (const x of testo.matchAll(/silence_(start|end): (-?[\d.]+)/g)) {
    const ms = Math.max(0, Math.round(Number(x[2]) * 1000));
    if (x[1] === 'start' && ms > cursore) parlato.push({daMs: cursore, aMs: ms});
    cursore = x[1] === 'end' ? ms : Infinity;
  }
  if (cursore < totale) parlato.push({daMs: cursore, aMs: totale});
  return parlato;
};
