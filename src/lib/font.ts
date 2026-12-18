import {loadFont as caricaInter} from '@remotion/google-fonts/Inter';
import {loadFont as caricaMontserrat} from '@remotion/google-fonts/Montserrat';

export const {fontFamily: FONT_TITOLI} = caricaMontserrat('normal', {weights: ['900'], subsets: ['latin', 'latin-ext']});
export const {fontFamily: FONT_TESTO} = caricaInter('normal', {weights: ['600'], subsets: ['latin', 'latin-ext']});
