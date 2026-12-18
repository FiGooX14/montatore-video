import {Composition, Folder, Still} from 'remotion';
import esempioGaming from '../progetti/esempio-gaming.json';
import esempioLungo from '../progetti/esempio-lungo.json';
import esempioShort from '../progetti/esempio-short.json';
import {FacecamFinta, GiocoFinto} from './demo/GiocoFinto.tsx';
import {DIMENSIONI, progettoSchema} from './lib/progetto.ts';
import {Miniatura} from './Miniatura.tsx';
import {calcola, Montaggio} from './Montaggio.tsx';

const short = progettoSchema.parse(esempioShort);
const gaming = progettoSchema.parse(esempioGaming);
const lungo = progettoSchema.parse(esempioLungo);

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Template">
      <Composition id="Short" component={Montaggio} schema={progettoSchema} calculateMetadata={calcola} defaultProps={short} fps={30} durationInFrames={300} {...DIMENSIONI.short} />
      <Composition id="Gaming" component={Montaggio} schema={progettoSchema} calculateMetadata={calcola} defaultProps={gaming} fps={60} durationInFrames={300} {...DIMENSIONI.gaming} />
      <Composition id="Lungo" component={Montaggio} schema={progettoSchema} calculateMetadata={calcola} defaultProps={lungo} fps={30} durationInFrames={300} {...DIMENSIONI.lungo} />
      <Still id="Miniatura" component={Miniatura} schema={progettoSchema} defaultProps={lungo} width={1920} height={1080} />
    </Folder>
    <Folder name="Demo">
      <Composition id="GiocoFinto" component={GiocoFinto} width={1920} height={1080} fps={60} durationInFrames={720} />
      <Composition id="FacecamFinta" component={FacecamFinta} width={1280} height={720} fps={60} durationInFrames={720} />
    </Folder>
  </>
);
