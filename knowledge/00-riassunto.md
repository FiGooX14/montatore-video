# 00 - Riassunto: le regole d'oro

Da leggere prima di ogni video. Ricerca del 18 dicembre 2026, basata sui quattro file di dettaglio, dove stanno fonti e prove:

| File | Quando leggerlo |
|---|---|
| `01-video-lunghi-youtube.md` | video 16:9 lunghi, titoli, miniature, end screen |
| `02-video-gaming.md` | highlight, fail, momenti epici, facecam, copyright dei giochi |
| `03-shorts-tiktok-reels.md` | qualsiasi video verticale |
| `04-remotion.md` | prima di modificare il codice in `src/` |
| `06-grafica.md` | locandine, post, loghi e animazioni create da zero |
| `05-preferenze.md` | sempre: gusti dell'utente, vincono sulle regole generali |

**Se i file si contraddicono:** vale questo riassunto, poi il file dell'argomento. Per le API di Remotion vale sempre il file 04.

**Quanto sono solidi i numeri:** zone sicure pubblicitarie, specifiche di caricamento e limiti delle piattaforme vengono in gran parte da documenti ufficiali. Zoom, dimensioni dei font, durate delle animazioni e tagli al minuto sono pratica di mestiere: punti di partenza da correggere guardando il risultato. Non presentarli all'utente come leggi.

---

## 1. Le 12 regole d'oro

1. **Una promessa sola.** Scrivi in una frase cosa ottiene chi guarda. Titolo, miniatura, hook e finale devono dire la stessa cosa.
2. **Parti dal momento più forte.** Niente saluti, sigle, loghi o dissolvenze dal nero.
3. **Conta la novità, non il numero di tagli.** Ogni taglio, zoom o testo deve aggiungere informazione o emozione. Se non sai dire perché c'è, toglilo.
4. **Alterna tensione e respiro.** Se tutto è forte, niente è forte.
5. **La voce vince su tutto.** Musica circa 20 dB sotto, effetti mai sopra le parole.
6. **Un accento grande per momento:** slow motion oppure scossa oppure lampo.
7. **Deve capirsi anche senza audio,** ma va progettato per l'audio acceso.
8. **Testo corto, grande, nella zona sicura,** mai sopra volti o HUD importante.
9. **Mantieni la promessa e chiudi.** Nessun "per concludere".
10. **Solo materiale con licenza.** Nessuna soglia di secondi rende sicuro un brano o una clip.
11. **Mai più di 3 lampi al secondo.**
12. **Guarda i fotogrammi prima di consegnare.** Un render riuscito non è un video riuscito.

---

## 2. Valori predefiniti per formato

| | Short 9:16 | Gaming 16:9 | Lungo 16:9 |
|---|---|---|---|
| Tela | 1080x1920 | 1920x1080 | 1920x1080 |
| Fps | 30 (60 se la sorgente è a 60) | 60 | 30 (60 se la sorgente è a 60) |
| Durata | 30-45 s per un file unico; mai oltre 180 s | quella della storia | quella della promessa, senza allungare |
| Hook | chiaro a 1 s, promessa entro 3 s | cosa, perché e come entro 30 s; cold open 8-12 s | promessa entro 5 s, posta entro 15 s |
| Ritmo | un cambio visivo ogni 2-4 s | 10-25 tagli/min; 6-12 nei combattimenti | un evento visivo ogni 5-10 s all'inizio, poi ogni 10-30 s |
| Riaggancio | tra il 40% e il 65% | onda: tensione, picco, 2-4 s di calma | ogni 2-3 min, i maggiori vicino a 3:00 e 6:00 |
| Testo parlato | 2-4 parole, 84 px, Montserrat 900 | 1-3 parole d'effetto, 64-84 px | 2 righe da 42 caratteri, 56 px, Inter o Roboto 600 |
| Finale | si riaggancia al primo fotogramma | reazione, poi taglio | un video consigliato, end screen negli ultimi 5-20 s |

### Zona sicura 9:16 (px)

```
Testo importante, vale per tutte:  x 120-888, y 288-840   poi   x 120-780, y 840-1248
Sottotitoli, solo post normali:    x 192-888, centro y 1180, mai oltre y 1498
Sottotitoli, se sarà un annuncio:  x 192-888, centro y 740,  mai oltre y 840
```

La prima zona deriva dai margini per gli **annunci**. Per i post normali non sono stati trovati margini ufficiali. Non copre gli annunci TikTok con anchor: vedi file 03.

### Colori comuni

Testo `#FFFFFF`, parola attiva `#FFD600`, contorno `#000000`, positivo `#39FF14`, negativo `#FF3B30`. Se il progetto ha colori di marca, usa quelli e controlla il contrasto (almeno 4,5:1).

---

## 3. Audio

| Elemento | Obiettivo |
|---|---|
| Voce, in lavorazione | circa -16 LUFS, picchi tra -12 e -6 dBFS |
| Musica sotto la voce | 20 dB sotto la voce (tra 18 e 24) |
| Musica senza voce | 8-12 dB sotto il livello della voce |
| Ducking | circa 10 dB; giù in 0,15-0,3 s prima della parola, su in 0,4-0,8 s dopo |
| Pause sotto 1 s | la musica non risale |
| Effetti | tra -18 e -10 dBFS; il picco cade sul fotogramma dell'azione |
| Mix finale | -14 LUFS (±1), picco massimo -1 dBTP |

- **Non confondere le misure.** "20 dB sotto la voce" è una distanza, "-18 dBFS" un livello, "10 dB di ducking" la differenza tra musica da sola e musica sotto la voce.
- In Remotion `volume` è lineare: `10 ** (dB / 20)`. Misura prima il brano: due brani possono differire molto.
- Togli la musica per 0,3-0,5 s prima della frase o del colpo più importante.

---

## 4. Movimento

| Effetto | Valore | Durata |
|---|---|---|
| Punch-in normale | 1,00 -> 1,08-1,15 | 0,13-0,33 s, ease-out |
| Punch-in forte | fino a 1,20-1,35 | 0-0,2 s, raro |
| Spinta lenta | 1,00 -> 1,05-1,15 | 2-4 s |
| Scossa | 8-16 px, decrescente | 0,2-0,3 s |
| Slow motion | 0,5x | 1-2 s attorno al colpo |
| B-roll | taglio netto | 2-5 s |

- **Slow motion fluido:** fps sorgente = fps del video / velocità. 0,5x a 60 fps richiede 120 fps registrati. Se mancano, usa 0,6-0,75x o un fermo immagine.
- Zooma verso ciò di cui si parla. Una sorgente 1080p in un video 1080p perde qualità a ogni zoom: di norma resta sotto 1,25x.
- Taglio netto quasi sempre; al massimo un tipo di transizione speciale per video.

---

## 5. Gaming in breve

1. Trova i momenti con voce, viso, chat ed eventi di gioco insieme; mai con la sola immagine.
2. Ritaglio grezzo da 10 s prima a 5 s dopo il picco, poi stringi.
3. Ogni momento: posta in gioco, azione, reazione, taglio.
4. **Fail:** certezza, crepa, silenzio, impatto, reazione, taglio.
5. **Epico:** posta, pressione, contrasto, colpo, prova, reazione.
6. Facecam 384x216 nell'angolo senza HUD; 480x270 se servirà anche il verticale.
7. Massimo un meme ogni 45-60 s.
8. Controlla la policy video dell'editore del gioco e annota la data.

---

## 6. Remotion in breve

- Versione fissa **4.0.550** per tutti i pacchetti. Il sito descrive già la 4.0.551: controlla da quale versione esiste ogni API.
- **Velocità variabile:** nella 4.0.550 `playbackRate` come funzione dà errore, anche se il file 02 la cita. Usa più clip a velocità costante dentro `Series`.
- Video e audio: `<Video>` e `<Audio>` di `@remotion/media`.
- Tutto dipende da `useCurrentFrame()`. Mai `Math.random()`, `Date.now()` o animazioni CSS.
- Tempi in secondi x `fps`, arrotondati. `interpolate` sempre con clamp.
- Durate da file in `calculateMetadata`.
- Trascrizione italiana in locale con whisper.cpp, un tratto di parlato alla volta. Rileggi sempre nomi, numeri e accenti.
- **Render:** usa `npm run bozza` e `npm run finale`, non `npx remotion render` a mano. Il finale è H.264, CRF 18, JPEG 95, BT.709, concurrency 4, con audio portato a -14 LUFS.
- **Attenzione:** esempi e nomi di file dentro `04-remotion.md` (`trascrivi.mjs`, `template/Short.tsx`) vengono dalle prove di ricerca. Nella repo valgono i comandi di `AGENTS.md`.
- **Licenza:** gratis per privati e aziende fino a 3 persone, a pagamento da 4 in su.

---

## 7. Scelte fatte dove le fonti non concordano

| Tema | Disaccordo | Scelta |
|---|---|---|
| Velocità dei tagli | le guide dicono veloce; alcuni dati e MrBeast favoriscono un ritmo più calmo | conta la novità; i numeri sono limiti, non obiettivi |
| Durata degli short | lunghi meglio per le visualizzazioni TikTok, brevi per le interazioni | 30-45 s; a parità di canale cambia poco |
| Sottotitoli parola per parola | diffusissimi, ma senza prove che trattengano di più di quelli a frase | sì negli short, solo frasi chiave nei lunghi |
| Volti in miniatura | comuni nei video riusciti, ma in media non cambiano il risultato | solo se il volto racconta qualcosa |
| Timeline gaming | 30 o 60 fps | 60 |

---

## 8. Checklist prima di consegnare

- [ ] La promessa si dice in una frase ed è mantenuta
- [ ] Primo fotogramma già interessante, senza nero né logo
- [ ] Ogni taglio, zoom, testo ed effetto ha un motivo
- [ ] Testi nella zona sicura e leggibili su un telefono
- [ ] Sottotitoli riletti: nomi, numeri, accenti
- [ ] Voce chiara, musica circa 20 dB sotto, mix a -14 LUFS e picco sotto -1 dBTP
- [ ] Nessun fotogramma nero, vuoto o tremolante ai tagli
- [ ] Mai più di 3 lampi al secondo
- [ ] Licenze annotate per musica, effetti, font, immagini e gameplay
- [ ] `npm run controlla` senza errori e avvisi valutati uno per uno
- [ ] Fotogrammi di controllo aperti e guardati: inizio, metà, finale, ogni grafica
- [ ] Durata, fps, dimensioni e peso adatti alla piattaforma
