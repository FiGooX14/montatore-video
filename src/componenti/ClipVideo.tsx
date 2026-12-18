import {Video} from '@remotion/media';
import {AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {lineare} from '../lib/audio.ts';
import {trovaGrafica} from '../grafica/registro.ts';
import {eImmagine, nomeGrafica} from '../lib/progetto.ts';
import type {Clip, Progetto} from '../lib/progetto.ts';
import {CLAMP, CURVE} from '../lib/stili.ts';

const pieno = {width: '100%', height: '100%'} as const;

const Sorgente: React.FC<{clip: Clip; volume: number; adatta: 'cover' | 'contain'}> = ({clip, volume, adatta}) => {
  const {fps, width, height} = useVideoConfig();
  const objectPosition = `${clip.fuoco.x}% ${clip.fuoco.y}%`;
  const grafica = nomeGrafica(clip.src);
  if (grafica) {
    // disegnata alle sue misure e poi adattata alla tela
    const {Componente, formato} = trovaGrafica(grafica);
    const rapporti = [width / formato.width, height / formato.height];
    return (
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <Sequence
          from={-Math.round(clip.inizioSec * fps)}
          width={formato.width}
          height={formato.height}
          style={{position: 'relative', inset: 'auto', flexShrink: 0, width: formato.width, height: formato.height, scale: adatta === 'cover' ? Math.max(...rapporti) : Math.min(...rapporti)}}
        >
          <Componente />
        </Sequence>
      </AbsoluteFill>
    );
  }
  if (eImmagine(clip.src)) {
    return <Img src={staticFile(clip.src)} style={{...pieno, objectFit: adatta, objectPosition}} />;
  }
  return (
    <Video
      src={staticFile(clip.src)}
      trimBefore={Math.round(clip.inizioSec * fps)}
      playbackRate={clip.velocita}
      preservePitch
      muted={volume === 0}
      volume={volume}
      objectFit={adatta}
      style={{...pieno, objectPosition}}
    />
  );
};

const Facecam: React.FC<{clip: Clip; facecam: NonNullable<Progetto['facecam']>; volume: number}> = ({clip, facecam, volume}) => {
  const {fps, width, height} = useVideoConfig();
  if (clip.facecam === 'no') return null;
  const [verticale, lato] = facecam.angolo.split('-');
  const piena = clip.facecam === 'piena';
  const w = piena ? width : clip.facecam === 'grande' ? Math.round(width * 0.45) : facecam.larghezza;
  const h = piena ? height : Math.round((w * 9) / 16);
  const margine = piena ? 0 : 40;
  return (
    <div
      style={{
        position: 'absolute',
        width: w,
        height: h,
        [verticale === 'alto' ? 'top' : 'bottom']: margine,
        [lato === 'sinistra' ? 'left' : 'right']: margine,
        overflow: 'hidden',
        borderRadius: piena ? 0 : 16,
        boxShadow: piena ? undefined : '0 0 0 4px white, 0 12px 32px rgba(0,0,0,0.5)',
      }}
    >
      <Video
        src={staticFile(facecam.src)}
        trimBefore={Math.max(0, Math.round((clip.inizioSec + facecam.scartoSec) * fps))}
        playbackRate={clip.velocita}
        preservePitch
        muted={volume === 0}
        volume={volume}
        objectFit="cover"
        style={pieno}
      />
    </div>
  );
};

/** Un clip con zoom, scossa, lampo e facecam. Il frame parte da 0 dentro la sua Sequence. */
export const ClipVideo: React.FC<{clip: Clip; indice: number; voceSeparata: boolean; facecam: Progetto['facecam']}> = ({
  clip,
  indice,
  voceSeparata,
  facecam,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {zoom, scossaAlSec, lampoAlSec} = clip;

  let scala = zoom?.da ?? 1;
  if (zoom) {
    const da = zoom.alSec * fps;
    const durata = zoom.durataSec * fps;
    // durata zero = taglio secco sull'inquadratura stretta
    scala =
      durata < 1
        ? frame >= da ? zoom.a : zoom.da
        : interpolate(frame, [da, da + durata], [zoom.da, zoom.a], {
            ...CLAMP,
            easing: zoom.durataSec > 1 ? Easing.inOut(Easing.sin) : CURVE.entrata,
          });
  }

  let forza = 0;
  if (scossaAlSec !== null && frame >= scossaAlSec * fps) {
    forza = interpolate(frame, [scossaAlSec * fps, (scossaAlSec + 0.3) * fps], [14, 0], {...CLAMP, easing: Easing.out(Easing.cubic)});
  }
  const spinta = (asse: string) => (random(`${asse}-${indice}-${frame}`) - 0.5) * 2 * forza;
  // la scossa ingrandisce appena, così non si vedono i bordi neri
  const copri = 1 + (forza / 14) * 0.04;

  const lampo =
    lampoAlSec !== null && frame >= lampoAlSec * fps
      ? interpolate(frame, [lampoAlSec * fps, (lampoAlSec + 0.16) * fps], [0.6, 0], CLAMP)
      : 0;

  const volume = clip.volumeDb === null ? (voceSeparata ? 0 : 1) : lineare(clip.volumeDb);
  const volumeFacecam = !facecam || facecam.volumeDb === null ? (voceSeparata ? 0 : 1) : lineare(facecam.volumeDb);

  return (
    <AbsoluteFill style={{backgroundColor: 'black', overflow: 'hidden'}}>
      {clip.adatta === 'sfondo' ? (
        <AbsoluteFill style={{filter: 'blur(40px) brightness(0.5)', scale: 1.15}}>
          <Sorgente clip={clip} volume={0} adatta="cover" />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill
        style={{
          scale: scala * copri,
          translate: `${spinta('x')}px ${spinta('y')}px`,
          transformOrigin: `${clip.fuoco.x}% ${clip.fuoco.y}%`,
        }}
      >
        <Sorgente clip={clip} volume={volume} adatta={clip.adatta === 'sfondo' ? 'contain' : 'cover'} />
      </AbsoluteFill>
      {facecam ? <Facecam clip={clip} facecam={facecam} volume={volumeFacecam} /> : null}
      {lampo > 0 ? <AbsoluteFill style={{backgroundColor: 'white', opacity: lampo}} /> : null}
    </AbsoluteFill>
  );
};
