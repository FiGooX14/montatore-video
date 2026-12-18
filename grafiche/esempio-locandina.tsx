import {loadFont as caricaAnton} from '@remotion/google-fonts/Anton';
import {loadFont as caricaInter} from '@remotion/google-fonts/Inter';
import {AbsoluteFill} from 'remotion';
import {Grana, TestoPieno} from '../src/grafica/blocchi.tsx';

/** Post 4:5. Idea: il tabellone di una partita. Un colore forte, due font, un solo elemento enorme. */
export const formato = {width: 1080, height: 1350};

const {fontFamily: anton} = caricaAnton('normal', {weights: ['400'], subsets: ['latin', 'latin-ext']});
const {fontFamily: inter} = caricaInter('normal', {weights: ['600'], subsets: ['latin', 'latin-ext']});

const ROSSO = '#FF4B2B';
const NERO = '#14110F';
const CARTA = '#F6EFE4';
const M = 72;

export default function Locandina() {
  const etichetta = {fontFamily: inter, fontWeight: 600, fontSize: 32, lineHeight: 1.3} as const;
  return (
    <AbsoluteFill style={{background: ROSSO, color: NERO}}>
      <div style={{position: 'absolute', left: -190, top: 262, width: 1460, height: 680, background: NERO, rotate: '-7deg'}} />
      <Grana />
      <div style={{position: 'absolute', left: M, right: M, top: M, display: 'flex', justifyContent: 'space-between', ...etichetta}}>
        <div>Torneo amatoriale<br />di videogiochi</div>
        <div style={{textAlign: 'right'}}>Squadre da 3<br />Iscrizione gratuita</div>
      </div>
      <div style={{position: 'absolute', left: M, top: 352, rotate: '-7deg', color: CARTA}}>
        <TestoPieno larghezza={936} font={anton} peso={400}>TUTTA LA</TestoPieno>
        <TestoPieno larghezza={936} font={anton} peso={400} max={300} style={{color: ROSSO, marginTop: 14}}>NOTTE</TestoPieno>
      </div>
      <div style={{position: 'absolute', left: M, right: M, bottom: M, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end'}}>
        <div style={{fontFamily: anton, fontSize: 124, lineHeight: 1}}>SAB 21<br />ORE 22</div>
        <div style={{...etichetta, textAlign: 'right'}}>Nome del locale<br />Via e città</div>
      </div>
    </AbsoluteFill>
  );
}
