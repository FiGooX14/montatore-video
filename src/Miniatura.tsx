import {Video} from '@remotion/media';
import {AbsoluteFill, Freeze, Img, staticFile} from 'remotion';
import {FONT_TITOLI} from './lib/font.ts';
import {eImmagine} from './lib/progetto.ts';
import type {Progetto} from './lib/progetto.ts';

/** Miniatura 16:9: un soggetto, massimo 4 parole, angolo in basso a destra libero per la durata. */
export const Miniatura: React.FC<Progetto> = ({miniatura, colore}) => {
  if (!miniatura) {
    return (
      <AbsoluteFill style={{background: '#111111', color: 'white', fontSize: 60, justifyContent: 'center', alignItems: 'center'}}>
        Nel progetto manca il campo «miniatura»
      </AbsoluteFill>
    );
  }
  const {src, alSec, testo, fuoco, scala} = miniatura;
  // non oltre il margine creato dalla scala, altrimenti si vede il bordo nero
  const margine = ((scala - 1) / 2) * 100;
  const sposta = Math.max(-margine, Math.min(margine, miniatura.spostaX));
  const stile = {width: '100%', height: '100%', objectPosition: `${fuoco.x}% ${fuoco.y}%`} as const;
  const parole = testo.split(/\s+/).filter(Boolean);
  const corpo = Math.min(230, 1150 / (Math.max(4, ...parole.map((p) => p.length)) * 0.72));
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      <AbsoluteFill style={{filter: 'contrast(1.08) saturate(1.12)', scale: scala, translate: `${sposta}% 0`}}>
        {eImmagine(src) ? (
          <Img src={staticFile(src)} style={{...stile, objectFit: 'cover'}} />
        ) : (
          <Freeze frame={0}>
            <Video muted src={staticFile(src)} trimBefore={Math.round(alSec * 30)} objectFit="cover" style={stile} />
          </Freeze>
        )}
      </AbsoluteFill>
      {testo ? (
        <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0.7), rgba(0,0,0,0) 65%)', justifyContent: 'center', paddingLeft: 90}}>
          <div style={{fontFamily: FONT_TITOLI, fontWeight: 900, fontSize: corpo, lineHeight: 1, textTransform: 'uppercase', WebkitTextStroke: `${Math.round(corpo * 0.12)}px black`, paintOrder: 'stroke fill'}}>
            {parole.map((p, i) => (
              <div key={i} style={{color: i === parole.length - 1 ? colore : 'white'}}>{p}</div>
            ))}
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
