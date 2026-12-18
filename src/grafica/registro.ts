import type {ComponentType} from 'react';

/** Ogni file in grafiche/ esporta un componente (default) e il suo formato. */
export type Formato = {
  width: number;
  height: number;
  /** assente = immagine ferma */
  durataSec?: number;
  fps?: 30 | 60;
};
type Modulo = {default: ComponentType; formato: Formato};
type Contesto = {keys: () => string[]; (id: string): Modulo};
declare const require: {context: (cartella: string, sotto: boolean, filtro: RegExp) => Contesto};

const contesto = require.context('../../grafiche', false, /\.tsx$/);

export const GRAFICHE = contesto.keys().map((k) => {
  const nome = k.replace(/^\.\//, '').replace(/\.tsx$/, '');
  const modulo = contesto(k);
  if (!modulo.default || !modulo.formato) throw new Error(`grafiche/${nome}.tsx deve esportare "formato" e un componente default`);
  return {nome, Componente: modulo.default, formato: modulo.formato};
});

export const trovaGrafica = (nome: string) => {
  const g = GRAFICHE.find((x) => x.nome === nome);
  if (!g) throw new Error(`Grafica non trovata: grafiche/${nome}.tsx`);
  return g;
};
