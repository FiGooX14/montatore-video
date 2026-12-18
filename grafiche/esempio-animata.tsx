import {loadFont} from '@remotion/google-fonts/Archivo';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Entra, TestoPieno} from '../src/grafica/blocchi.tsx';
import {CLAMP, CURVE} from '../src/lib/stili.ts';

/** Tipografia animata 9:16. Idea: le parole fanno quello che dicono. Testo nella zona sicura x 120-888. */
export const formato = {width: 1080, height: 1920, durataSec: 6, fps: 30 as const};

const {fontFamily: archivo} = loadFont('normal', {weights: ['900'], subsets: ['latin', 'latin-ext']});
const BLU = '#1B2BFF';
const LIME = '#D6FF3D';
const L = 768;

export default function Animata() {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cambio = interpolate(t, [2.3, 2.75], [0, 1], {...CLAMP, easing: CURVE.spostamento});
  const barre = [0.35, 0.8, 0.5, 1, 0.6, 0.9, 0.45];
  return (
    <AbsoluteFill style={{background: BLU, color: 'white'}}>
      <div style={{position: 'absolute', left: 120, top: 420, width: L}}>
        <Entra da="maschera" alSec={-0.3} esceAlSec={2.2}><TestoPieno larghezza={L} font={archivo} spaziatura="-0.04em">Taglia</TestoPieno></Entra>
        <Entra da="maschera" alSec={0.35} esceAlSec={2.25}><TestoPieno larghezza={L} font={archivo} spaziatura="-0.04em">quello che</TestoPieno></Entra>
        <Entra da="maschera" alSec={0.7} esceAlSec={2.3}><TestoPieno larghezza={L} font={archivo} spaziatura="-0.04em" style={{color: LIME}}>non serve</TestoPieno></Entra>
      </div>
      <AbsoluteFill style={{background: LIME, color: BLU, clipPath: `inset(${(1 - cambio) * 100}% 0 0 0)`}}>
        <div style={{position: 'absolute', left: 120, top: 360, width: L}}>
          <Entra da="maschera" alSec={2.4}><TestoPieno larghezza={L} font={archivo} spaziatura="-0.04em">Resta</TestoPieno></Entra>
          <Entra da="maschera" alSec={2.6}><TestoPieno larghezza={L} font={archivo} spaziatura="-0.04em">il ritmo</TestoPieno></Entra>
        </div>
        <div style={{position: 'absolute', left: 120, top: 840, width: 660, height: 408, display: 'flex', alignItems: 'flex-end', gap: 18}}>
          {barre.map((b, i) => {
            const su = interpolate(t, [2.8 + i * 0.06, 3.3 + i * 0.06], [0, 1], {...CLAMP, easing: CURVE.entrata});
            const pulsa = 0.75 + 0.25 * Math.sin(t * Math.PI * 4 + i * 1.1);
            return <div key={i} style={{flex: 1, height: `${b * su * pulsa * 100}%`, background: BLU}} />;
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
