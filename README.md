# Montatore video

Trasforma OpenCode in un grafico e montatore video professionista. Scrivi cosa vuoi e lui lo fa: locandine, post, loghi, animazioni, short, video gaming e video YouTube.

**In breve: clona la repo, apri la cartella con OpenCode, scrivi cosa vuoi e lui sa già cosa fare.**

## Iniziare

Servono [Node.js](https://nodejs.org) 22.18 o successivo e [OpenCode](https://opencode.ai).

```bash
git clone git@github.com:FiGooX14/montatore-video.git
cd montatore-video
npm install
npm run installa-skill   # insegna a OpenCode a montare, da qualsiasi cartella
npm run demo             # crea i filmati di esempio, circa un minuto
opencode
```

Aprendo OpenCode in questa cartella trovi già attivo l'agente **grafico**. Scrivi normalmente:

```
fammi una locandina per il torneo di sabato 21 alle 22, squadre da 3
fammi un'animazione di 6 secondi per annunciare il nuovo video
prendi media/intervista.mp4 e fanne uno short sui tre errori più comuni
```

Filmati, foto e loghi vanno in `public/media/`. I lavori finiti escono in `out/`. Scegli un modello che sappia **vedere le immagini**: così controlla da solo il risultato.

## La skill

`montatore-video` insegna a OpenCode a lavorare come un montatore: studiare il materiale, costruire la storia, tagliare, rifinire e rivedere. OpenCode può caricarla da solo quando parli di video. Per richiamarla tu:

```
@montatore-video monta questa partita in un video di 5 minuti
```

Impara i tuoi gusti: quando dici «gli zoom così sono troppi, vale per sempre», lo scrive in `knowledge/05-preferenze.md` e lo rilegge la volta dopo.

## Comandi in OpenCode

| Comando | Cosa fa |
|---|---|
| `/nuovo-short` | Video verticale per Shorts, TikTok e Reels |
| `/nuovo-video-gaming` | Video gaming con highlight, zoom, rallenty e facecam |
| `/nuovo-video-lungo` | Video YouTube 16:9 con miniatura e sottotitoli |
| `/trova-highlight` | Cerca i momenti migliori in una registrazione |
| `/miniatura` | Crea la miniatura |
| `/controlla-video` | Rivede un montaggio e dice cosa migliorare |
| `/impara` | Ricorda un tuo gusto per i prossimi video |

Puoi anche scrivere normalmente, senza comandi.

## Cosa sa fare

- Locandine, post, loghi e animazioni create da zero, in PNG, JPG, PDF o MP4
- Trascrizione in italiano sul tuo computer, senza servizi esterni
- Taglio automatico delle pause, con sottotitoli che seguono i tagli
- Sottotitoli parola per parola (short, gaming) o a frase (video lunghi), più file SRT
- Zoom, rallenty, scossa, lampo, transizioni, b-roll, facecam agganciata al gioco
- Musica che si abbassa quando qualcuno parla e volume finale a -14 LUFS
- Effetti sonori propri, senza licenze di terzi
- Controllo automatico: file mancanti, testi troppo brevi, lampi pericolosi, zoom sgranati, musica senza licenza

## Usarla senza agente

```bash
npm run controlla  -- progetti/esempio-short.json
npm run fotogrammi -- progetti/esempio-short.json
npm run bozza      -- progetti/esempio-short.json
npm run finale     -- progetti/esempio-short.json
npm run studio
```

I video escono in `out/`.

## Com'è fatta

```
AGENTS.md            istruzioni per l'agente
opencode.json        configurazione di OpenCode
.opencode/agents/    l'agente grafico, attivo da solo
.opencode/skills/    la skill montatore-video
.opencode/commands/  i comandi con la barra
knowledge/           regole di montaggio con fonti, e le tue preferenze
grafiche/            un file per ogni grafica o animazione
progetti/            un file JSON per ogni video
public/media/        i tuoi filmati (non finiscono su GitHub)
public/suoni/        effetti sonori
scripts/             trascrizione, tagli, controlli, render
src/                 motore di montaggio in Remotion
```

## Da sapere

- La prima trascrizione scarica un modello da 0,5 a 1,5 GB. Su Mac servono gli strumenti da riga di comando: `xcode-select --install`.
- La ricerca degli highlight usa solo i picchi di volume: propone, non decide.
- La trascrizione può sbagliare nomi e numeri: rileggila sempre.
- **Licenza di Remotion:** gratis per privati e aziende fino a 3 persone; da 4 persone serve quella a pagamento. Dettagli su [remotion.dev/license](https://www.remotion.dev/license).
- Musica, giochi, font e filmati hanno licenze proprie: controllale prima di pubblicare.
