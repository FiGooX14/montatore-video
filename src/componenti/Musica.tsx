import {Audio} from '@remotion/media';
import {interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {volumeMusica} from '../lib/audio.ts';
import type {Tratto} from '../lib/parole.ts';
import type {Progetto} from '../lib/progetto.ts';
import {CLAMP} from '../lib/stili.ts';

export const Musica: React.FC<{musica: NonNullable<Progetto['musica']>; tratti: Tratto[]; sfuma: boolean}> = ({musica, tratti, sfuma}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  // negli short niente sfumatura: il finale deve riagganciarsi all'inizio
  const coda = sfuma ? interpolate(frame, [durationInFrames - 1.5 * fps, durationInFrames - 1], [1, 0], CLAMP) : 1;
  const volume = volumeMusica({ms: (frame / fps) * 1000, tratti, pienoDb: musica.pienoDb, sottoVoceDb: musica.sottoVoceDb});
  return <Audio loop src={staticFile(musica.src)} volume={volume * coda} />;
};
