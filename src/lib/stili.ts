import {Easing} from 'remotion';
import type {SpringConfig} from 'remotion';

export const MOLLE = {
  morbida: {damping: 200},
  scattante: {damping: 20, stiffness: 200},
  rimbalzo: {damping: 8, stiffness: 100},
  pop: {damping: 12, stiffness: 220, mass: 0.6},
  pesante: {damping: 15, stiffness: 80, mass: 2},
} satisfies Record<string, Partial<SpringConfig>>;

export const CURVE = {
  entrata: Easing.bezier(0.16, 1, 0.3, 1),
  uscita: Easing.bezier(0.7, 0, 0.84, 0),
  spostamento: Easing.bezier(0.65, 0, 0.35, 1),
  overshoot: Easing.bezier(0.34, 1.56, 0.64, 1),
};

export const CLAMP = {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
} as const;
