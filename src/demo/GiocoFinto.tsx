import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';

/** Finto videogioco: serve a provare i template senza usare filmati di altri. Colpo al secondo 6. */
export const GiocoFinto: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const colpo = t >= 6;
  const bersaglio = {x: 960 + Math.sin(t * 1.3) * 260, y: 520 + Math.cos(t * 1.7) * 80};
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#26356b, #7a4b94 55%, #1c1730 55%, #0d0b17)', fontFamily: 'sans-serif', color: 'white'}}>
      {Array.from({length: 14}, (_, i) => {
        const z = ((random(`z${i}`) * 10 + t) % 10) / 10;
        const lato = random(`l${i}`) > 0.5 ? 1 : -1;
        return (
          <div
            key={i}
            style={{
              position: 'absolute', left: 960 + lato * z * z * 1300 - 60 * z, top: 594 - 380 * z, width: 40 + 130 * z, height: 60 + 560 * z,
              background: `hsl(${250 + random(`h${i}`) * 60} 45% ${18 + 22 * z}%)`,
            }}
          />
        );
      })}
      <div
        style={{
          position: 'absolute', left: bersaglio.x - 60, top: bersaglio.y - 60, width: 120, height: 120, borderRadius: 60, background: '#ff5a4d',
          border: '10px solid white', scale: colpo ? interpolate(t, [6, 6.3], [1, 3.4], {extrapolateRight: 'clamp'}) : 1,
          opacity: colpo ? interpolate(t, [6, 6.5], [1, 0], {extrapolateRight: 'clamp'}) : 1,
        }}
      />
      <div style={{position: 'absolute', left: 930, top: 538, width: 60, height: 4, background: 'white'}} />
      <div style={{position: 'absolute', left: 958, top: 510, width: 4, height: 60, background: 'white'}} />
      <div style={{position: 'absolute', right: 60, top: 50, fontSize: 48, fontWeight: 800}}>PUNTI {colpo ? 1 : 0}</div>
      <div style={{position: 'absolute', right: 60, bottom: 50, width: 360, height: 34, background: '#00000088'}}>
        <div style={{width: '22%', height: '100%', background: '#39ff14'}} />
      </div>
    </AbsoluteFill>
  );
};

/** Finta facecam: un volto disegnato che si stupisce al secondo 6. */
export const FacecamFinta: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const stupore = interpolate(t, [6.2, 6.5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const occhi = 34 + stupore * 22;
  return (
    <AbsoluteFill style={{background: '#2f6f6a', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'relative', width: 420, height: 460, borderRadius: 210, background: '#f2c9a0', translate: `0 ${Math.sin(t * 3) * 8 - stupore * 30}px`}}>
        {[110, 270].map((x) => (
          <div key={x} style={{position: 'absolute', left: x, top: 160, width: occhi, height: occhi, borderRadius: 60, background: '#222222'}} />
        ))}
        <div style={{position: 'absolute', left: 165, top: 310, width: 90, height: 14 + stupore * 90, borderRadius: 50, background: '#7a2020'}} />
      </div>
    </AbsoluteFill>
  );
};
