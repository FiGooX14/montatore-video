import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_TITOLI} from '../lib/font.ts';
import {CLAMP, CURVE} from '../lib/stili.ts';

/** Solo lo sfondo: video consigliato e iscrizione si aggiungono in YouTube Studio sopra i riquadri. */
export const EndScreen: React.FC<{testo: string; colore: string}> = ({testo, colore}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const entra = interpolate(frame, [0, 0.5 * fps], [0, 1], {...CLAMP, easing: CURVE.entrata});
  return (
    <AbsoluteFill style={{backgroundColor: '#111111'}}>
      <div
        style={{
          position: 'absolute', left: 110, top: 300, width: 860, color: 'white', fontFamily: FONT_TITOLI, fontWeight: 900,
          fontSize: 112, lineHeight: 1.05, opacity: entra, translate: `${(1 - entra) * -50}px 0`,
        }}
      >
        {testo}
        <div style={{height: 14, width: 240, background: colore, marginTop: 40}} />
      </div>
      <div style={{position: 'absolute', left: 1080, top: 200, width: 720, height: 405, borderRadius: 20, border: `6px solid ${colore}`, opacity: entra}} />
      <div style={{position: 'absolute', left: 1340, top: 700, width: 200, height: 200, borderRadius: 100, border: '6px solid white', opacity: entra}} />
    </AbsoluteFill>
  );
};
