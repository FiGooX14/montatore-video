/** npm run installa-skill  ->  rende la skill disponibile in OpenCode da qualsiasi cartella */
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {homedir} from 'node:os';
import path from 'node:path';
import {errore, RADICE} from './comune.ts';

const SEGNO = 'la radice della repo che contiene questa skill.';
const testo = readFileSync(path.join(RADICE, '.opencode/skills/montatore-video/SKILL.md'), 'utf8');
if (!testo.includes(SEGNO)) errore('SKILL.md è cambiato: manca la riga con la cartella del motore');
const config = process.env.XDG_CONFIG_HOME ?? path.join(homedir(), '.config');
const uscita = path.join(config, 'opencode', 'skills', 'montatore-video', 'SKILL.md');
if (existsSync(uscita) && !readFileSync(uscita, 'utf8').includes('# Montatore video')) errore(`Esiste già un'altra skill in ${uscita}`);
mkdirSync(path.dirname(uscita), {recursive: true});
writeFileSync(uscita, testo.replace(SEGNO, `\`${RADICE}\``));
console.log(`✓ Skill installata: ${uscita}`);
console.log('Se sposti la repo o aggiorni la skill, rilancia questo comando. Poi riapri OpenCode.');
