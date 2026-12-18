import {Audio, Video} from '@remotion/media';
import {linearTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {Fragment, useMemo} from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useVideoConfig} from 'remotion';
import type {CalculateMetadataFunction} from 'remotion';
import {ClipVideo} from './componenti/ClipVideo.tsx';
import {EndScreen} from './componenti/EndScreen.tsx';
import {Musica} from './componenti/Musica.tsx';
import {Sottotitoli} from './componenti/Sottotitoli.tsx';
import {TestoSchermo} from './componenti/Testi.tsx';
import {lineare} from './lib/audio.ts';
import {daCaptions, rimappa, trattiParlato} from './lib/parole.ts';
import {DIMENSIONI, eImmagine, progettoSchema} from './lib/progetto.ts';
import type {Progetto} from './lib/progetto.ts';
import {durataTotale, posizioni} from './lib/timeline.ts';

/** Legge i sottotitoli, li allinea ai tagli e calcola la durata. */
export const calcola: CalculateMetadataFunction<Progetto> = async ({props, abortSignal}) => {
  const p = progettoSchema.parse(props);
  let parole = p.parole;
  if (p.sottotitoli) {
    const risposta = await fetch(staticFile(p.sottotitoli.file), {signal: abortSignal});
    if (!risposta.ok) throw new Error(`Sottotitoli non trovati: public/${p.sottotitoli.file}`);
    parole = daCaptions(await risposta.json());
    if (p.sottotitoli.tempi === 'clip') parole = rimappa(parole, p.clip, p.sottotitoli.sorgente || p.clip[0].src, p.fps);
  }
  return {...DIMENSIONI[p.formato], fps: p.fps, durationInFrames: durataTotale(p), props: {...p, parole}, defaultOutName: p.nome};
};

export const Montaggio: React.FC<Progetto> = (p) => {
  const {fps} = useVideoConfig();
  const pos = posizioni(p.clip, fps);
  const ultima = pos[pos.length - 1];
  const fineClip = ultima.inizio + ultima.durata;
  const tratti = useMemo(() => trattiParlato(p.parole), [p.parole]);
  const f = (secondi: number) => Math.round(secondi * fps);

  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      <Sequence name="Clip" durationInFrames={fineClip}>
        <TransitionSeries>
          {p.clip.map((c, i) => (
            <Fragment key={i}>
              {pos[i].transizione > 0 ? (
                <TransitionSeries.Transition
                  presentation={c.transizione === 'scorrimento' ? slide({direction: 'from-right'}) : fade()}
                  timing={linearTiming({durationInFrames: pos[i].transizione})}
                />
              ) : null}
              <TransitionSeries.Sequence name={`Clip ${i + 1}`} durationInFrames={pos[i].durata}>
                <ClipVideo clip={c} indice={i} voceSeparata={p.voce !== null} facecam={p.facecam} />
              </TransitionSeries.Sequence>
            </Fragment>
          ))}
        </TransitionSeries>
      </Sequence>

      {p.broll.map((b, i) => (
        <Sequence key={i} name={`B-roll ${i + 1}`} from={f(b.daSec)} durationInFrames={Math.max(1, f(b.durataSec))}>
          <AbsoluteFill>
            {eImmagine(b.src) ? (
              <Img src={staticFile(b.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            ) : (
              <Video muted src={staticFile(b.src)} trimBefore={f(b.inizioSec)} objectFit="cover" style={{width: '100%', height: '100%'}} />
            )}
          </AbsoluteFill>
        </Sequence>
      ))}

      {p.endScreen ? (
        <Sequence name="End screen" from={fineClip}>
          <EndScreen testo={p.endScreen.testo} colore={p.colore} />
        </Sequence>
      ) : null}

      {p.testi.map((t, i) => (
        <Sequence key={i} name={`Testo: ${t.testo}`} from={f(t.daSec)} durationInFrames={Math.max(1, f(t.durataSec))}>
          <TestoSchermo dati={t} colore={p.colore} />
        </Sequence>
      ))}

      {/* sopra ai testi: i titoli a tutto schermo non devono scurirli */}
      {p.sottotitoli?.visibili ? <Sottotitoli parole={p.parole} formato={p.formato} colore={p.colore} annuncio={p.annuncio} /> : null}

      {p.voce ? <Audio src={staticFile(p.voce)} /> : null}
      {p.musica ? <Musica musica={p.musica} tratti={tratti} sfuma={p.formato !== 'short'} /> : null}
      {p.suoni.map((s, i) => (
        <Sequence key={i} name={`Suono: ${s.src}`} from={f(s.alSec)}>
          <Audio src={staticFile(s.src)} volume={lineare(s.volumeDb)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
