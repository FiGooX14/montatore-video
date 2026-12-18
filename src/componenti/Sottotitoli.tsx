import {fitText} from '@remotion/layout-utils';
import {useMemo} from 'react';
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_TESTO, FONT_TITOLI} from '../lib/font.ts';
import {dueRighe, raggruppa} from '../lib/parole.ts';
import type {Blocco, Parola} from '../lib/parole.ts';
import type {Progetto} from '../lib/progetto.ts';
import {CLAMP, CURVE} from '../lib/stili.ts';

const maiuscole = (t: string) => t.toLocaleUpperCase('it');

/** Stile parola per parola: short e gaming. */
const BloccoAnimato: React.FC<{blocco: Blocco; colore: string; corpoMax: number; larghezza: number; centroY: number}> = ({
  blocco,
  colore,
  corpoMax,
  larghezza,
  centroY,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ms = blocco.daMs + (frame / fps) * 1000;
  const righe = dueRighe(maiuscole(blocco.parole.map((p) => p.testo).join(' ')), 12);
  const corpo = Math.floor(
    Math.min(
      corpoMax,
      ...righe.map((text) => fitText({text, withinWidth: larghezza, fontFamily: FONT_TITOLI, fontWeight: '900', validateFontIsLoaded: true}).fontSize),
    ),
  );
  const attiva = blocco.parole.findLastIndex((p) => p.daMs <= ms + 1);
  const primaRiga = righe[0].split(' ').length;
  const gruppi = [blocco.parole.slice(0, primaRiga), blocco.parole.slice(primaRiga)].filter((g) => g.length > 0);
  const entrata = interpolate(frame, [0, 0.12 * fps], [0.92, 1], {...CLAMP, easing: CURVE.entrata});

  return (
    <AbsoluteFill style={{top: centroY - 200, height: 400, justifyContent: 'center', alignItems: 'center'}}>
      <div
        style={{
          fontFamily: FONT_TITOLI,
          fontWeight: 900,
          fontSize: corpo,
          lineHeight: 1.12,
          textAlign: 'center',
          WebkitTextStroke: `${Math.round(corpo * 0.19)}px black`,
          paintOrder: 'stroke fill',
          textShadow: '0 6px 16px rgba(0,0,0,0.55)',
          scale: entrata,
        }}
      >
        {gruppi.map((gruppo, r) => (
          <div key={r} style={{whiteSpace: 'nowrap', display: 'flex', justifyContent: 'center', gap: '0.26em'}}>
            {gruppo.map((p, i) => {
              const accesa = i + (r === 0 ? 0 : primaRiga) === attiva;
              return (
                <span
                  key={p.daMs}
                  style={{
                    color: accesa ? colore : 'white',
                    scale: accesa ? interpolate(ms, [p.daMs, p.daMs + 80, p.daMs + 180], [1, 1.08, 1], CLAMP) : 1,
                  }}
                >
                  {maiuscole(p.testo)}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Stile classico a frase: video lunghi. */
const BloccoFrase: React.FC<{blocco: Blocco}> = ({blocco}) => (
  <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 90}}>
    <div
      style={{
        fontFamily: FONT_TESTO,
        fontWeight: 600,
        fontSize: 56,
        lineHeight: 1.25,
        color: 'white',
        textAlign: 'center',
        background: 'rgba(0,0,0,0.7)',
        padding: '10px 24px',
        borderRadius: 10,
      }}
    >
      {dueRighe(blocco.parole.map((p) => p.testo).join(' ')).map((riga) => (
        <div key={riga} style={{whiteSpace: 'nowrap'}}>
          {riga}
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

export const GRUPPI = {
  short: {maxParole: 4, maxCaratteri: 22},
  gaming: {maxParole: 3, maxCaratteri: 22},
  lungo: {maxParole: 16, maxCaratteri: 80},
} as const;

export const Sottotitoli: React.FC<{parole: Parola[]; formato: Progetto['formato']; colore: string; annuncio: boolean}> = ({
  parole,
  formato,
  colore,
  annuncio,
}) => {
  const {fps} = useVideoConfig();
  const blocchi = useMemo(() => raggruppa(parole, GRUPPI[formato]), [parole, formato]);
  const coda = formato === 'lungo' ? 500 : 300;
  return blocchi.map((b, i) => {
    const da = Math.round((b.daMs / 1000) * fps);
    const fineMs = Math.min(blocchi[i + 1]?.daMs ?? Infinity, b.aMs + coda);
    const durata = Math.round((fineMs / 1000) * fps) - da;
    if (durata <= 0) return null;
    return (
      <Sequence key={`${b.daMs}-${i}`} name={`Sottotitolo: ${b.parole[0].testo}…`} from={da} durationInFrames={durata}>
        {formato === 'lungo' ? (
          <BloccoFrase blocco={b} />
        ) : formato === 'short' ? (
          <BloccoAnimato blocco={b} colore={colore} corpoMax={84} larghezza={680} centroY={annuncio ? 740 : 1180} />
        ) : (
          <BloccoAnimato blocco={b} colore={colore} corpoMax={72} larghezza={1000} centroY={900} />
        )}
      </Sequence>
    );
  });
};
