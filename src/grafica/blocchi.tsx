import {fitText} from '@remotion/layout-utils';
import type {CSSProperties, ReactNode} from 'react';
import {interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {CLAMP, CURVE} from '../lib/stili.ts';

/** Testo su una riga che riempie esattamente la larghezza data: non esce mai dal bordo. */
export const TestoPieno: React.FC<{
  children: string;
  larghezza: number;
  font: string;
  peso?: number;
  max?: number;
  spaziatura?: string;
  style?: CSSProperties;
}> = ({children, larghezza, font, peso = 900, max = 2000, spaziatura, style}) => {
  const {fontSize} = fitText({text: children, withinWidth: larghezza, fontFamily: font, fontWeight: String(peso), letterSpacing: spaziatura, validateFontIsLoaded: true});
  return (
    <div style={{fontFamily: font, fontWeight: peso, letterSpacing: spaziatura, whiteSpace: 'nowrap', lineHeight: 0.95, ...style, fontSize: Math.min(max, fontSize)}}>
      {children}
    </div>
  );
};

/** Entrata animata (e uscita facoltativa). Nelle immagini ferme mostra il contenuto già arrivato. */
export const Entra: React.FC<{
  children: ReactNode;
  alSec?: number;
  durataSec?: number;
  esceAlSec?: number;
  da?: 'basso' | 'alto' | 'sinistra' | 'destra' | 'scala' | 'maschera';
  style?: CSSProperties;
}> = ({children, alSec = 0, durataSec = 0.5, esceAlSec, da = 'basso', style}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  if (durationInFrames <= 1) return <div style={style}>{children}</div>;
  const t = frame / fps;
  const p = interpolate(t, [alSec, alSec + durataSec], [0, 1], {...CLAMP, easing: CURVE.entrata});
  const esce = esceAlSec === undefined ? 0 : interpolate(t, [esceAlSec, esceAlSec + 0.25], [0, 1], {...CLAMP, easing: CURVE.uscita});
  if (da === 'maschera') {
    return (
      // margine sotto: le lettere che scendono (g, p, q) non vengono tagliate
      <div style={{overflow: 'hidden', paddingBottom: '6%', marginBottom: '-6%', ...style}}>
        <div style={{translate: `0 ${(1 - p) * 140 - esce * 140}%`}}>{children}</div>
      </div>
    );
  }
  const d = (1 - p) * 70;
  const spostamento = {basso: `0 ${d}px`, alto: `0 ${-d}px`, sinistra: `${-d}px 0`, destra: `${d}px 0`, scala: '0 0'}[da];
  return (
    <div style={{...style, opacity: Math.min(p * 1.5, 1) * (1 - esce), translate: spostamento, scale: da === 'scala' ? 0.8 + 0.2 * p : 1}}>
      {children}
    </div>
  );
};

/** Grana leggera sopra gli sfondi piatti. Sempre uguale a ogni render. */
export const Grana: React.FC<{opacita?: number; seme?: string}> = ({opacita = 0.12, seme = 'grana'}) => (
  <svg style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: opacita, mixBlendMode: 'overlay'}}>
    <filter id={seme}>
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={Math.round(random(seme) * 100)} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter={`url(#${seme})`} />
  </svg>
);
