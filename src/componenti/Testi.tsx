import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_TESTO, FONT_TITOLI} from '../lib/font.ts';
import type {Testo} from '../lib/progetto.ts';
import {CLAMP, CURVE} from '../lib/stili.ts';

const contorno = (corpo: number) =>
  ({
    WebkitTextStroke: `${Math.round(corpo * 0.16)}px black`,
    paintOrder: 'stroke fill',
    textShadow: '0 8px 24px rgba(0,0,0,0.5)',
  }) as const;

/** Corpo che diminuisce con la lunghezza, così il testo non esce dall'area. */
const corpoPer = (testo: string, larghezza: number, righe: number, max: number, min: number) => {
  const piuLunga = Math.max(...testo.split(/\s+/).map((p) => p.length));
  return Math.round(Math.max(min, Math.min(max, (larghezza * righe * 0.85) / (testo.length * 0.69), larghezza / (piuLunga * 0.72))));
};

export const TestoSchermo: React.FC<{dati: Testo; colore: string}> = ({dati, colore}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames, width, height} = useVideoConfig();
  const verticale = height > width;
  const t = frame / fps;
  const opacita = interpolate(frame, [durationInFrames - 0.2 * fps, durationInFrames], [1, 0], CLAMP);
  const {testo, sotto, stile} = dati;

  if (stile === 'hook') {
    // già leggibile al fotogramma 0: si muove soltanto la scala
    const larghezza = verticale ? 768 : 1500;
    const corpo = corpoPer(testo, larghezza - 72, 3, verticale ? 104 : 130, 60);
    return (
      <div
        style={{
          position: 'absolute',
          left: verticale ? 120 : (width - larghezza) / 2,
          top: verticale ? 300 : 110,
          width: larghezza,
          display: 'flex',
          justifyContent: 'center',
          opacity: opacita,
          scale: interpolate(t, [0, 0.2], [1.06, 1], {...CLAMP, easing: CURVE.entrata}),
        }}
      >
        <div
          style={{
            background: 'white',
            color: '#111111',
            borderRadius: 24,
            padding: '22px 36px',
            fontFamily: FONT_TITOLI,
            fontWeight: 900,
            fontSize: corpo,
            lineHeight: 1.08,
            textAlign: 'center',
            textWrap: 'balance',
            boxShadow: '0 16px 48px rgba(0,0,0,0.35)',
          }}
        >
          {testo}
        </div>
      </div>
    );
  }

  if (stile === 'urlo') {
    const corpo = corpoPer(testo, verticale ? 700 : 1400, 2, verticale ? 130 : 160, 72);
    return (
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: verticale ? 500 : 160, opacity: opacita}}>
        <div
          style={{
            maxWidth: verticale ? 740 : 1500,
            fontFamily: FONT_TITOLI,
            fontWeight: 900,
            fontSize: corpo,
            lineHeight: 1.05,
            color: colore,
            textAlign: 'center',
            textTransform: 'uppercase',
            ...contorno(corpo),
            scale: interpolate(t, [0, 0.12, 0.2], [0.8, 1.08, 1], CLAMP),
          }}
        >
          {testo}
        </div>
      </AbsoluteFill>
    );
  }

  if (stile === 'titolo') {
    const corpo = corpoPer(testo, verticale ? 700 : 1500, 2, verticale ? 100 : 130, 64);
    return (
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.55)', opacity: opacita}}>
        <div style={{maxWidth: verticale ? 740 : 1560, textAlign: 'center', fontFamily: FONT_TITOLI, fontWeight: 900, color: 'white'}}>
          <div
            style={{
              fontSize: corpo,
              lineHeight: 1.08,
              opacity: interpolate(t, [0, 0.25], [0, 1], CLAMP),
              translate: `0 ${interpolate(t, [0, 0.4], [40, 0], {...CLAMP, easing: CURVE.entrata})}px`,
            }}
          >
            {testo}
          </div>
          <div
            style={{
              height: 12,
              width: 220,
              margin: '32px auto 0',
              background: colore,
              scale: `${interpolate(t, [0.15, 0.55], [0, 1], {...CLAMP, easing: CURVE.entrata})} 1`,
            }}
          />
          {sotto ? <div style={{marginTop: 28, fontFamily: FONT_TESTO, fontWeight: 600, fontSize: 44}}>{sotto}</div> : null}
        </div>
      </AbsoluteFill>
    );
  }

  if (stile === 'nome') {
    return (
      <div
        style={{
          position: 'absolute',
          left: verticale ? 120 : 96,
          bottom: verticale ? 880 : 230,
          maxWidth: verticale ? 660 : 1000,
          background: 'rgba(0,0,0,0.78)',
          borderLeft: `14px solid ${colore}`,
          padding: '18px 34px',
          color: 'white',
          opacity: opacita * interpolate(t, [0, 0.15], [0, 1], CLAMP),
          translate: `${interpolate(t, [0, 0.4], [-60, 0], {...CLAMP, easing: CURVE.entrata})}px 0`,
        }}
      >
        <div style={{fontFamily: FONT_TITOLI, fontWeight: 900, fontSize: 50, lineHeight: 1.15}}>{testo}</div>
        {sotto ? <div style={{fontFamily: FONT_TESTO, fontWeight: 600, fontSize: 34, marginTop: 6}}>{sotto}</div> : null}
      </div>
    );
  }

  // etichetta: contatori e capitoli, in alto
  return (
    <div
      style={{
        position: 'absolute',
        left: verticale ? 120 : 64,
        top: verticale ? 290 : 56,
        maxWidth: verticale ? 768 : 1000,
        background: colore,
        color: '#111111',
        borderRadius: 14,
        padding: '12px 26px',
        fontFamily: FONT_TITOLI,
        fontWeight: 900,
        fontSize: verticale ? 50 : 42,
        opacity: opacita * interpolate(t, [0, 0.12], [0, 1], CLAMP),
        scale: interpolate(t, [0, 0.25], [0.85, 1], {...CLAMP, easing: CURVE.overshoot}),
        transformOrigin: '0% 50%',
      }}
    >
      {testo}
    </div>
  );
};
