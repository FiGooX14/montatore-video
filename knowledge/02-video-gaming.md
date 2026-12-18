# 02 - Video gaming: regole di montaggio

Per l'agente che monta con Remotion. Ricerca aggiornata al 18 dicembre 2026. Formato di riferimento: 1920x1080, 60 fps. Per hook generali, Shorts e API Remotion vedi gli altri file di `/knowledge`.

**Come leggere le prove**
- `[DATI]` studio, misura pubblicata o documentazione ufficiale. Vale nel contesto indicato, non ovunque.
- `[CONSENSO]` almeno due fonti indipendenti dicono la stessa cosa. È pratica condivisa, non una misura.
- `[OPINIONE]` una sola fonte, oppure scelta pratica di questo file (senza numero di fonte). È un punto di partenza: si può cambiare guardando il risultato.
- "Calcolo" = aritmetica fatta qui a partire dai valori indicati.
- `[n]` rimanda alla sezione 7.

**Attenzione:** per zoom, shake, memi e tagli al minuto nel gaming non sono stati trovati studi controllati. I numeri vengono da editor e guide. Non presentarli all'utente come leggi.

---

## 1. Regole in breve

1. **Prima la chiarezza, poi l'effetto.** Un effetto sottolinea un momento che già interessa; se confonde l'azione, va tolto. [CONSENSO] [9][13][56]
2. **Parti da una lista di momenti, non dalla timeline.** Segnali, poi candidati, poi scelta umana o dell'agente, poi montaggio. [CONSENSO] [13][18][20]
3. **Il picco non è l'inizio.** Chat e reazioni arrivano dopo l'evento: il taglio d'ingresso va spostato indietro. Ritaglio grezzo: 10 s prima e 5 s dopo. [DATI] [1][2]
4. **Un momento = posta in gioco, azione, reazione, uscita.** Taglia via menu, attese e camminate. [CONSENSO] [17][19][20]
5. **Punch-in: +8-15% in meno di 12 frame**; fino a +20-35% solo per un momento forte. [OPINIONE] [43][S7]
6. **Slow motion solo su 1-2 s attorno al colpo**, di solito a 0,5x. [OPINIONE] [15]
7. **Fps sorgente = fps timeline / velocità.** 0,5x fluido a 60 fps richiede 120 fps registrati (calcolo).
8. **Voce prima di tutto:** voce -12/-6 dB di picco, effetti -15/-10, musica -25/-18. [OPINIONE, voce CONSENSO] [41][42]
9. **Memi ed effetti rari.** Tre fonti diverse avvertono che troppi stancano. [CONSENSO] [47][54][13]
10. **Flash: mai più di 3 al secondo**, e in pratica 2-3 in tutto il video. [DATI] [44] per il primo limite, [OPINIONE] [S2] per il secondo.
11. **Facecam nell'angolo senza HUD**, larga 15-20% dello schermo; più grande se servirà anche il verticale. [OPINIONE] [14][16]
12. **Musica e audio dei memi: solo con licenza.** Content ID può reagire anche a pochi secondi. [DATI] [28]

---

## 2. Regole per sottotema

### 2.1 Scegliere gli highlight

**Segnali misurabili e quanto valgono**

| Segnale | Cosa dicono le prove | Uso pratico |
|---|---|---|
| Chat Twitch | Il picco di messaggi funziona per i primi 3 momenti, poi peggiora. Aggiungere *messaggi brevi* e *simili tra loro* migliora la scelta. Nei primi 5 momenti: inizio corretto (con 10 s di tolleranza) nel 90,6% dei casi e fine nel 71,9%, in una prova su soli 7 video di Dota 2 [DATI] [1] | Finestra di 25 s [1]; punteggio da numero, brevità e somiglianza |
| Viso + audio dello streamer | 74% dei ritagli trovati era interessante, contro 77% usando anche il gioco [DATI] [2] | Miglior coppia se c'è la facecam |
| Solo audio | 56%: gli spari creano falsi positivi [DATI] [2]. Nei tornei con telecronaca l'audio è invece il migliore tra i segnali singoli [DATI] [3] | Analizza la traccia voce, non il mix |
| Solo viso | 52%, più adatto a momenti buffi e social [DATI] [2] | Per fail e reazioni |
| Solo immagine di gioco | 29%: trova l'azione, non capisce se interessa [DATI] [2] | Mai da solo |
| Eventi di gioco (kill, vittoria, timer) | Utili, ma sovrastimano le multi-kill e perdono le giocate lente [DATI, prova piccola] [4] | Conferma, non verdetto |
| Trascrizione | Non vede un 1v3 giocato in silenzio [OPINIONE] [18] | Per battute e commento |
| Marcatori dal vivo | `/marker` su Twitch, capitoli con tasto rapido in OBS Hybrid MP4 [CONSENSO] [18][25] | Il segnale più economico: chiedili all'utente |

Limiti: [2] usa circa 5 ore di streaming PUBG e [4] ha interpellato pochi streamer, che hanno dato 3/10 e 5/10 alla qualità. Un sistema automatico propone; non decide.

**Procedura**

1. Estrai la voce. Calcola il volume RMS ogni 0,5 s e confrontalo con la mediana mobile di 60 s. Segna i punti oltre +8 dB per almeno 0,3 s. [OPINIONE: soglia iniziale, da tarare su ogni registrazione]
2. Aggiungi chat, eventi, marcatori e trascrizione, se esistono.
3. Unisci i picchi distanti meno di 10 s. [OPINIONE]
4. Ritaglia da **10 s prima** del primo picco a **5 s dopo** l'ultimo. [DATI: schema usato in] [2]
5. Per i picchi di **chat** cerca l'inizio più indietro. Lo studio sottrae un ritardo costante imparato dai dati e cita 20 s come *esempio*, non come valore universale. [1]
6. Dai un voto 0-2 a ogni voce: [OPINIONE]
   - si capisce senza conoscere il gioco;
   - c'è una posta in gioco;
   - l'esito sorprende;
   - la reazione è autentica;
   - aggiunge qualcosa di nuovo al video.
7. Tieni da 7/10 in su. Se due momenti si somigliano, tieni il migliore.

Nei dataset gli highlight duravano 5-50 s (Dota 2) e 2-81 s (LoL) [DATI] [1]. Nelle partite battle royale studiate il 92% dei momenti d'azione cadeva nella seconda metà [DATI] [2]: guarda prima il finale. Non estendere questo dato ad altri generi.

**Test dello spettatore esterno:** chi non conosce il gioco deve poter dire cosa è successo. Se no, aggiungi una riga con la posta in gioco: "Sono tutti morti. Ha 14 HP." invece di "1v4 retake". [OPINIONE] [19]

### 2.2 Struttura e ritmo

- **Primi 30 secondi:** cosa succede, perché, come. [CONSENSO] [47][48][50] YouTube misura proprio la quota rimasta dopo 30 s e consiglia di anticipare i contenuti forti che oggi arrivano tardi. [DATI] [30]
- **Cold open:** 2-3 momenti, 8-12 s in totale. Mostra la tensione, non la risoluzione. [OPINIONE, idea da] [50]
- **Niente battute private o chiacchiere tra amici in apertura:** escludono chi non vi conosce. [OPINIONE] [48]
- **Non crollare dopo l'intro:** riduci gli effetti gradualmente. [CONSENSO] [48][50]
- **Onda:** tensione, picco, respiro, tensione più alta. Dopo una battaglia, 2-4 s calmi con solo ambiente. [CONSENSO sul principio] [50][56]; [OPINIONE sui secondi]
- **Regola di Julian Doyle (Monty Python):** se il pubblico non vuole sapere cosa succede dopo, taglia veloce; se lo vuole sapere, rallenta. [OPINIONE] [5]
- **Novità, non velocità:** conta quanto spesso arriva informazione utile. [OPINIONE] [9] MrBeast, che non fa solo gaming, è passato da 38 a 23 tagli in un minuto campione. È un solo minuto per video e non dimostra un rapporto causa-effetto. [DATI] [10]

**Bersagli di ritmo** (tagli reali al minuto; zoom e testi non contano). [OPINIONE]

| Tipo di sezione | Tagli/min | Durata media inquadratura |
|---|---:|---:|
| Storia o sfida con voce fuori campo | 10-20 | 3-6 s |
| Commedia con amici | 12-25 | 2,4-5 s |
| Combattimento leggibile | 6-12 | 5-10 s |
| Horror, attesa | 2-6 | 10-30 s |
| Montage a tempo di musica | 25-45 | 1,3-2,4 s |
| Respiro dopo un picco | 0-6 | 10 s o più |

Riferimento: un consiglio riportato di seconda mano parla di un taglio ogni 5-10 s negli highlight [S1]; un editor horror cerca un intervento ogni 5 s nell'intro, salvo scene intense [49]. Nessuno dei due è uno standard.

### 2.3 Zoom e punch-in

Il **punch-in** è un taglio secco su un'inquadratura più stretta; lo **zoom** è un movimento continuo. Il primo è diretto, il secondo carica tensione. [CONSENSO] [8][49]

| Uso | Scala | Durata | 30 fps | 60 fps | Easing |
|---|---|---|---:|---:|---|
| Accento su parola o reazione | 1,00 -> 1,08-1,15 | 0,13-0,33 s | 4-10 | 8-20 | ease-out |
| Battuta forte o colpo | 1,00 -> 1,20-1,35 | 0-0,20 s | 0-6 | 0-12 | taglio o ease-out |
| Spinta lenta, suspense | 1,00 -> 1,08-1,15 | 2-4 s | 60-120 | 120-240 | ease-in-out |
| Crash zoom comico | 1,00 -> 1,50-2,00 | 0,10-0,20 s | 3-6 | 6-12 | ease-in |
| Ritorno al totale | -> 1,00 | taglio, oppure 0,20 s | 0-6 | 0-12 | ease-out |

Fonti: 8-15% sotto i 12 frame e 2-4 s per la spinta lenta [OPINIONE] [43]; 115-135% in altra guida [S7]. Crash zoom e conversioni sono scelte di questo file [OPINIONE].

**Regole**

- Zooma verso ciò di cui si parla, non verso il centro per abitudine. [CONSENSO] [49][54][56]
- Uno zoom messo solo perché "non succede nulla" si nota e disturba. [OPINIONE] [56]
- Accompagna quasi ogni zoom-cut con un suono leggero: senza, può sembrare brusco. [OPINIONE] [56]
- Massimo 4-6 punch-in al minuto nella commedia, 0-2 nel combattimento. [OPINIONE]
- Mantieni lo zoom almeno 0,5 s (15/30 frame). [OPINIONE]
- **Qualità (calcolo):** una sorgente 1440p regge 1,33x senza ingrandire i pixel in un video 1080p; una 4K regge 2x; una 1080p viene ingrandita da subito. Con 1080p resta di norma sotto 1,25x. [OPINIONE]
- **Facecam, due zoom diversi:** ingrandire tutto il riquadro, oppure solo il viso con cornice ferma. Il secondo è usato anche da Markiplier. Servono tracce separate. [OPINIONE] [58]

```tsx
// Punch-in verso un punto (fx, fy) da 0 a 1. "hit" = frame dell'accento, in fps della composizione.
const d = Math.round(0.2 * fps);
const scale = interpolate(frame, [hit, hit + d], [1, 1.12], {
  extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
});
// style={{ transform: `scale(${scale})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }}
```

### 2.4 Slow motion e speed ramp

**Formula (calcolo): fps sorgente necessari = fps timeline / velocità.**

| Velocità | Timeline 30 fps | Timeline 60 fps |
|---:|---:|---:|
| 0,50x | 60 fps | 120 fps |
| 0,33x | 90 fps | 180 fps |
| 0,25x | 120 fps | 240 fps |

- Con 60 fps registrati, 0,5x mostra 30 immagini diverse al secondo: accettabile, non fluido come il resto di una timeline a 60. [15] accetta 60 fps per 0,5x e 120 per 0,25x: è la lettura "a 30 fps".
- Gli fps del file non bastano: se il gioco scende, il file contiene duplicati. Un utente OBS segnala slow motion a scatti pur registrando a 240 [OPINIONE] [22]. **Controlla i fotogrammi prima di rallentare.**
- L'optical flow inventa immagini e sporca HUD, numeri, mirino e minimappa. [OPINIONE, mostrato in] [51] Se mancano fotogrammi, meglio 0,6-0,75x, freeze frame o replay con zoom.
- Rallenta solo **1-2 s di sorgente** attorno al colpo: circa 0,5 s prima e 0,5 s dopo, con 1,5-2x ai lati per contrasto. [OPINIONE] [15]
- Massimo 1 slow motion ogni 60-90 s fuori dai montage. [OPINIONE] Troppe rampe appiattiscono tutto. [OPINIONE] [13]
- Togli l'audio originale nel tratto rallentato e ricostruiscilo: un editor lo toglie sempre prima del time remapping. [OPINIONE] [51]

**Rampa "velocity" per montage** (timeline 60 fps) [OPINIONE] [52]

- colpo esattamente sul beat;
- da 6 frame prima (0,10 s) a 8 frame dopo (0,13 s): velocità 50% -> 500% -> 50%;
- ingresso e uscita clip: 10 frame (0,17 s), da 1000% a 50% e viceversa;
- a 30 fps: circa 3, 4 e 5 frame.

È uno stile vistoso. Per un video normale bastano 0,5x-1,5x. Se il colpo non cade sul beat, è preferibile 1 frame in ritardo che in anticipo. [OPINIONE] [51]

**In Remotion:** la documentazione mostra `playbackRate` come funzione nel `<Video>` di `@remotion/media`, dalla versione 4.0.551, con `preservePitch` opzionale. Il frame passato è locale al video. [DATI] [64] Verifica la versione installata. Dopo una rampa ricalcola il punto di sorgente: `tempo sorgente = somma di (durata in uscita x velocità media)`.

### 2.5 Audio ed effetti sonori

| Elemento | Livello in dBFS | Nota |
|---|---:|---|
| Voce | -12 / -6 | [CONSENSO] [41][42] |
| Effetti | -15 / -10 | [OPINIONE] [41] |
| Musica | -25 / -18 | Abbassala sotto la voce [OPINIONE] [41] |
| Ambiente | -30 / -20 | [OPINIONE] [41] |
| Gioco sotto la voce | -24 / -18 | [OPINIONE] |
| Picco massimo del master | -1 dBTP | [OPINIONE] |
| Volume totale | circa -14 LUFS | YouTube riproduce intorno a questo livello [CONSENSO] [39][40] |

Sono **livelli misurati**, non valori di `volume`. In Remotion `volume` è un moltiplicatore: `10^(dB/20)`; -6 dB = 0,50, -12 dB = 0,25, -18 dB = 0,13 (calcolo).

- **Ducking:** musica giù di 8-12 dB; discesa 0,15 s, risalita 0,4 s. [OPINIONE]
- **Sincronia:** il picco del suono, non l'inizio del file, sul frame dell'impatto. [OPINIONE, metodo da] [49]
- **Silenzio come effetto:** ferma la musica 0,3-0,5 s prima della sorpresa o sulla parola chiave. [CONSENSO sul principio] [45][50][56]; [OPINIONE sui secondi]
- **Due strati per i colpi importanti:** tonfo basso + dettaglio acuto. [OPINIONE, osservato in] [56]
- **Intro più ricca, poi meno.** Non serve una densità costante. [CONSENSO] [48][50]
- **Memi sonori:** partono spesso troppo forti; prova prima -6 dB. [OPINIONE] [46]
- **Registrazione:** microfono, gioco, voice chat, musica e avvisi su tracce separate in OBS (traccia 1 = mix completo, 2-6 = separate). [DATI] [23]

| Evento | Suono | Durata indicativa [OPINIONE] |
|---|---|---|
| Punch-in | whoosh corto o click | 0,10-0,25 s |
| Testo che appare | pop | 0,08-0,15 s |
| Attesa | riser | 1-3 s, si ferma sul colpo |
| Impatto | boom + coda | 0,3-1,2 s |
| Reveal o cambio scena | whoosh + tonfo | 0,3-0,6 s |
| Stordimento | audio ovattato + fischio basso | 0,8-1,5 s |

Evita fischi acuti e urla improvvise ad alto volume.

### 2.6 Meme

- Il meme deve reagire a ciò che si vede e arrivare su un finale netto. [OPINIONE] [46]
- **Durata:** immagine 0,5-1,0 s (15-30 / 30-60 frame), video 0,8-2,0 s. [OPINIONE]
- **Frequenza:** massimo 1 ogni 45-60 s, mai due uguali nello stesso video salvo running gag. [OPINIONE] Un tutorial definisce fastidioso un meme ogni 10 s [54]; un altro usa al massimo un "meme rietichettato" per video [46].
- Una battuta per segmento, non una fila. [OPINIONE] [9]
- **Flash meme** [OPINIONE] [46]: immagine e testo al centro, sfondo sfocato, scossa verticale con un punto ogni 3-4 frame per circa 8 frame, velo bianco di circa 8 frame. Addolcito qui: opacità massima 60%, spostamento 8-16 px.
- Chi non conosce il meme deve comunque capire la scena.

**Sicurezza flash:** non più di 3 lampi in un secondo. Evita anche il lampeggio rosso saturo. [DATI] [44]

### 2.7 Testi

- **Font:** sans molto grosso, senza grazie. Montserrat o Poppins ExtraBold/Black. [CONSENSO sul tipo] [46][47][53][54]
- **Corpo a 1080p:** 64-84 px normale, 110-160 px urlo; contorno nero 8-12 px. [OPINIONE] Finzar usa contorno 14 in Premiere, a un corpo non indicato [46].
- **Colori per persona:** protagonista bianco, amici un colore fisso ciascuno. [CONSENSO] [53][54]
  Palette [OPINIONE]: bianco `#FFFFFF`, giallo `#FFD93D`, verde `#4ADE80`, azzurro `#4DA3FF`, rosso `#FF4D4D`, contorno `#000000`.
- **Quantità:** 1-3 parole per volta sui sottotitoli d'effetto. [CONSENSO] [49][54] In un video 16:9 bastano battute, parole incomprensibili e altri giocatori. [CONSENSO] [47][49]
- **Entrata:** scala 0,8 -> 1,08 -> 1 in 6 frame a 30 fps o 12 a 60. [OPINIONE]
- Usa testi per spiegare la posta o un pensiero. Non ripetere il kill feed. [OPINIONE] [19]
- Non coprire mirino, vita, timer, minimappa o punteggio.

### 2.8 Facecam e overlay

| Uso | Misura su 1920x1080 | Nota |
|---|---:|---|
| Angolo, minima | 288x162 | 15% della larghezza [OPINIONE] [14] |
| Angolo, standard | 384x216 | 20% della larghezza [OPINIONE] [14] |
| Angolo, se serve anche il 9:16 | 480x270 | meno ingrandimento dopo [OPINIONE, calcoli] [16] |
| Reazione grande | 768x432 - 960x540 | [OPINIONE] |
| Reazione piena | 1920x1080 | 1-3 s [OPINIONE] [S2] |

- Margine dal bordo 32-48 px. Ombra morbida o bordo 3-4 px, un solo stile per video. [OPINIONE]
- **Angolo:** quello opposto a minimappa, vita e abilità. Esempi: Valorant in basso a sinistra; League of Legends in basso o in alto a sinistra. Controlla sempre il filmato, perché l'HUD si può spostare. [OPINIONE] [14]
- Nascondila quando la novità è nel gioco; ingrandiscila quando la reazione è la notizia. [CONSENSO] [49][50][54]
- Con facecam separata, batti le mani all'inizio per sincronizzare. [OPINIONE] [49]
- Nessun overlay da diretta (avvisi, chat, obiettivi) salvo quando serve alla battuta. [OPINIONE]
- Schermata finale: YouTube permette elementi negli ultimi 5-20 s. Lascia lo spazio libero. [DATI] [70]

**Ritaglio verticale** [OPINIONE, calcoli di [16]]: facecam 1080x640 sopra, gioco 1080x1280 sotto. Si tiene solo il 47,5% della larghezza del gioco. Una facecam 384x216 verrebbe ingrandita 2,96 volte, una 480x270 2,37. Per il resto vedi il file sugli shorts.

### 2.9 Montare un fail

**Principio:** certezza, crepa, silenzio, impatto, reazione, taglio.

- Il punto d'ingresso è la frase sicura di sé o la decisione sbagliata, non la morte.
- Premessa chiarissima; poi via tutto ciò che sta tra premessa e battuta. [CONSENSO] [5][7]
- Due frame possono cambiare l'effetto [OPINIONE] [5]: prova il taglio a -2, 0 e +2 frame.
- **Mostra causa e impatto nella stessa inquadratura.** [OPINIONE, da azione e commedia] [7]
- Lascia respirare una risata vera: niente effetti sopra. [OPINIONE] [56]
- Dopo la parte migliore si cambia scena. [CONSENSO] [5][19]
- Suono dell'impatto deciso. Per "Veep" l'editor rendeva più forte il colpo e toglieva un frame per renderlo più violento. [OPINIONE] [5]
- Bianco e nero, freeze o riverbero sull'ultima parola: uno solo per fail. [OPINIONE, tecniche viste in] [50][54][56]

### 2.10 Montare un momento epico

**Principio:** posta, pressione, contrasto, colpo, prova, reazione.

- Mostra prima perché è difficile: ultimo vivo, vita, timer. [OPINIONE] [19]
- Non tagliare in mezzo all'azione da capire: resta sul nemico finché lo scontro è risolto. [OPINIONE] [54]
- Musica in crescita, breve vuoto, colpo sul beat. Nei montage i colpi cadono sui tempi forti. [CONSENSO] [51][52][54]
- Un solo accento grande: slow motion **oppure** shake forte **oppure** flash, più il suono. [OPINIONE]
- Colore: contrasto +5-10%, saturazione +5-10%, solo sul picco. [OPINIONE]
- Shake: 8-16 px, 0,20-0,30 s, decrescente; non sul mirino mentre si deve leggere l'azione. [OPINIONE]
- Tieni la reazione autentica 1,5-3 s e lascia visibile la prova (kill feed, punteggio, vittoria). [OPINIONE]

### 2.11 Stili a confronto

Non copiare un creator taglio per taglio: usa i principi. Le descrizioni riportano solo ciò che dicono le fonti; **non sono stati misurati tagli al minuto dei loro video.**

| Stile | Cosa risulta dalle fonti | Quando usarlo |
|---|---|---|
| **SMii7Y: commedia densa di suoni** | Il suo editor Ty usa preset colore per i momenti epici, shake, pop-up, effetti sonori, After Effects, e revisione con note sul tempo [55]. In un'analisi esterna di un video: suono su quasi ogni zoom-cut, pause calme, musica che si ferma per la battuta [56] | Gruppi di amici, giochi assurdi, fail |
| **Markiplier: improvvisazione + editor come personaggio** | Lixian dice che i video sarebbero divertenti anche senza montaggio e che lui "migliora un po'"; interviene come personaggio animato [57]. Zoom sul viso con cornice ferma e tracking [58] | Reazioni forti, horror, una sola voce |
| **CoryxKenshin / 8-BitRyan: horror con viso protagonista** | Secondo un editor che li imita: facecam tonda, viso a tutto schermo, voce con eco, distorsioni, titolo del gioco in evidenza, intro densa e poi scene lasciate scorrere [49][50] | Horror e jumpscare |
| **videogamedunkey: commento comico** | A volte script e voce in post, a volte commento in diretta con scelta delle parti più divertenti [62]; umorismo costruito molto nel montaggio e nel mash-up [61] | Recensioni, parodie, video brevi |
| **CrowbCat: archivio senza narratore** | Ore di materiale ridotte a pezzi brevi; sguardi, crash zoom, tempi di taglio e musica cupa costruiscono il giudizio [60] | Critica, confronto, ironia |
| **Sfida narrativa (DougDoug, finzar)** | DougDoug unisce obiettivi assurdi e racconto [59]. Finzar descrive il gaming moderno come storia con voce, posta e transizioni fluide [47] | Challenge, "100 giorni", esperimenti |
| **Ludwig: diretta progettata come video** | Pianifica la diretta con titolo e miniatura, in modo che richieda poco montaggio [66] | Contenuti da streaming |
| **Montage velocity** | Colpi sui beat, rampe, audio rifatto, poca narrazione [51][52] | Clip di abilità, 30-120 s |

**Scelta rapida:** risata di gruppo -> SMii7Y; paura -> horror; obiettivo lungo -> sfida narrativa; mira -> montage; opinione -> commento. Scegli **uno** stile dominante. Un sistema fisso di pochi effetti riconoscibili aiuta spettatore ed editor. [OPINIONE] [56]

### 2.12 Copyright e monetizzazione

Non è consulenza legale. Controlla sempre le pagine aggiornate.

**Gameplay**
- Dipende dalla licenza dell'editore del gioco. Senza licenza l'uso dev'essere minimo, salvo commento legato all'azione e di valore didattico. Il puro gameplay prolungato può essere escluso dalla monetizzazione. [DATI] [26][27]
- **Nintendo:** richiede contributo creativo o commento e monetizzazione tramite i programmi indicati, tra cui quello YouTube; non copre copie di trailer, musiche o contenuti altrui. [DATI] [35]
- **Riot:** ammette pubblicità passive; niente accesso a pagamento senza accordo e niente semplice commento leggero su VOD o partite altrui. Chiede una dicitura nei progetti. [DATI] [36]
- **Minecraft:** ricavi pubblicitari ammessi se il video è gratuito e aggiunge contenuto proprio. [DATI] [37]
- Altri giochi: cerca "[editore] video policy" e salva la data di consultazione.

**Musica**
- Più sicura: Audio Library di YouTube, dichiarata esente da problemi di copyright; i brani Creative Commons richiedono il credito. [DATI] [34]
- "Royalty-free" trovato su un altro canale non è garantito da YouTube. [DATI] [34]
- Musica del gioco: non darla per libera. Usa la modalità streamer, se c'è, e tieni la musica su una traccia separabile. [OPINIONE]

**Meme, film, suoni virali**
- Non esiste una soglia di secondi sicura: anche pochi secondi possono generare un reclamo. Credito, "solo intrattenimento" e "no copyright intended" non proteggono. [DATI] [28]
- Nell'UE esistono eccezioni come citazione, critica, parodia e pastiche, da valutare caso per caso. [DATI] [28]
- Alcuni creator tengono le clip sotto 5-10 s per evitare Content ID: è un'abitudine riferita, **non una regola di legge**. [OPINIONE] [38]
- Meglio: ricreare il meme con grafica propria, sagome, testo e suoni con licenza.
- I tutorial che suggeriscono di scaricare memi ed effetti da YouTube [53][54] **non vanno seguiti**.

**Altri rischi**
- Compilation di clip con poca o nessuna narrazione: a rischio per la policy sui contenuti riutilizzati. Aggiungi commento, racconto o analisi. [DATI] [32]
- Violenza di gioco esplicita: evitala in miniatura e nei primi 7 secondi. [DATI] [31]

### 2.13 Registrazione ed esportazione

- Registra 1080p60 come minimo; 1440p60 se prevedi zoom; 120 fps per slow motion a 0,5x. [OPINIONE]
- Esporta agli stessi fps della registrazione principale. [DATI] [29] Se hai registrato a 120 per rallentare, la timeline resta a 60. [OPINIONE]
- Bitrate consigliati da YouTube, SDR: 1080p30 8 Mbps, **1080p60 12 Mbps**, 1440p60 24, 2160p60 53-68. Audio stereo 384 kbps, 48 kHz. [DATI] [29]
- Filmato a 60 fps su timeline a 30: si perde metà dei fotogrammi. [OPINIONE, aritmetica] [21]

---

## 3. Esempi pratici

### Ricetta A - Fail, 8,8 secondi [OPINIONE]

Scena: "Tranquilli, questo salto lo faccio a occhi chiusi." Cade.

| Tempo | 30 fps | 60 fps | Immagine | Audio |
|---|---:|---:|---|---|
| 0,00-2,00 | 0-60 | 0-120 | Totale; frase sicura; sottotitolo di 2-3 parole per volta | Voce chiara, musica leggera |
| 2,00-4,50 | 60-135 | 120-270 | Rincorsa, scala 1,00 -> 1,08 sul bordo | Musica che sale |
| 4,50-5,00 | 135-150 | 270-300 | Si vede che il salto è corto; nessun taglio | **Musica ferma**, solo gioco |
| 5,00 | 150 | 300 | Impatto; punch-in secco a 1,20 | Tonfo sul frame esatto |
| 5,00-5,27 | 150-158 | 300-316 | Shake da 12 a 0 px | Coda del tonfo |
| 5,27-5,80 | 158-174 | 316-348 | Freeze in bianco e nero | Silenzio quasi totale |
| 5,80-7,80 | 174-234 | 348-468 | Facecam grande; nessun altro effetto | Reazione reale |
| 7,80-8,80 | 234-264 | 468-528 | Opzionale: meme originale | Suono a livello moderato |
| 8,80 | 264 | 528 | Taglio secco alla scena dopo | Nuova musica |

Se la reazione fa già ridere, elimina il meme e chiudi a 7,80. Prova l'impatto a -2 e +2 frame.

### Ricetta B - Momento epico, 10 secondi [OPINIONE]

Scena: 1v3, 14 HP, colpo finale. Timeline 60 fps, sorgente 120 fps (a timeline 30 bastano 60).

| Uscita | 30 fps | 60 fps | Velocità | Sorgente usata | Contenuto |
|---|---:|---:|---|---:|---|
| 0,0-3,0 s | 0-90 | 0-180 | 1,0x | 3,00 s | Posta: "Ultimo vivo. 14 HP." HUD visibile |
| 3,0-4,5 s | 90-135 | 180-270 | 1,5x | 2,25 s | Avvicinamento; riser |
| 4,5-5,0 s | 135-150 | 270-300 | 1,5 -> 0,5x | 0,50 s | Rampa; musica si svuota |
| 5,0-7,0 s | 150-210 | 300-420 | 0,5x | 1,00 s | Colpo finale **a 6,0 s** (frame 180 / 360) |
| 7,0-7,5 s | 210-225 | 420-450 | 0,5 -> 1,0x | 0,375 s | Ritorno al tempo reale; prova a schermo |
| 7,5-10,0 s | 225-300 | 450-600 | 1,0x | 2,50 s | Facecam grande, esultanza, taglio |

Calcoli: la clip sorgente parte **6,25 s prima** del colpo e finisce 3,375 s dopo (9,625 s in tutto). Sul colpo: drop musicale, boom, zoom 1,00 -> 1,12 in 12 frame a 60 fps, shake massimo 12 px. Niente flash se c'è già lo slow motion. Audio della parte lenta ricostruito.

### Esempio C - Scheletro di un video di 10 minuti [OPINIONE]

| Tempo | Blocco |
|---|---|
| 0:00-0:10 | Cold open: 2 attimi di tensione, esito nascosto |
| 0:10-0:30 | Cosa, perché, come; regole e posta |
| 0:30-2:30 | Primo tentativo, fail 1, obiettivo aggiornato |
| 2:30-5:30 | Ostacoli crescenti; una novità vera ogni 20-40 s |
| 5:30-6:00 | Respiro: riepilogo e piano |
| 6:00-9:00 | Scalata e momento epico principale |
| 9:00-9:35 | Esito e reazione |
| 9:35-10:00 | Aggancio al video successivo, spazio per schermata finale |

### Esempio D - Scheda di un momento, prima del codice

```json
{
  "id": "fail-salto-01", "tipo": "fail", "stile": "commedia",
  "sorgente": { "file": "gameplay.mp4", "fps": 60, "inSec": 812.4, "eventoSec": 817.4, "outSec": 820.2 },
  "posta": "Questo salto lo faccio a occhi chiusi",
  "segnali": ["picco voce", "morte", "marcatore"], "voto": 8,
  "fuoco": { "x": 0.52, "y": 0.61 }, "hudDaProteggere": ["vita", "minimappa"],
  "effetti": ["punch-in 1.20", "freeze 16f@30"],
  "diritti": { "musica": "da verificare", "meme": "nessuno" }
}
```

---

## 4. Errori comuni

| Errore | Correzione |
|---|---|
| Clip che parte sul colpo | Anticipa fino alla posta in gioco |
| Clip che parte 20 s prima | Taglia camminata e menu |
| Zoom a intervalli fissi | Zoom solo su parola, oggetto o reazione |
| Slow motion di tutto lo scontro | Solo 1-2 s di sorgente |
| 60 fps rallentati a 0,25x | Freeze, replay zoomato o sorgente a 240 fps |
| Shake, flash, zoom e meme insieme | Un accento visivo e un suono |
| Meme sopra la risata vera | Togli il meme |
| Musica uguale per tutto il video | Cambia con la scena; usa i silenzi |
| Effetto sonoro più forte della voce | Parti da -6 dB e riascolta |
| Facecam sopra minimappa o vita | Controlla l'HUD reale |
| Tutti i picchi audio diventano highlight | Separa spari e voce; poi valuta |
| Intro curata, poi gameplay grezzo | Riduci gli effetti per gradi |
| Copia di un creator famoso | Uno stile dominante, personalità propria |
| "Sotto i 5 secondi è legale" | Falso: usa materiale con licenza |
| Tagliare ogni silenzio | Tieni quelli che creano attesa |

---

## 5. Contraddizioni e punti incerti

1. **Veloce o lento?** Una guida propone tagli ogni 5-10 s [S1]; MrBeast, finzar e Joos mettono in guardia dalla velocità fine a sé stessa [9][10][47]. *Scelta:* ritmo in base alla scena.
2. **Quanto prima del colpo?** 2 s [17], setup anticipato di 4 s in un esempio commerciale [19], 10 s nello studio [2]. *Scelta:* 10 s per il grezzo, poi 2-6 s nel finale secondo la posta.
3. **60 fps bastano per 0,5x?** Sì per un movimento a 30 immagini al secondo [15]; no per restare fluidi a 60 (calcolo).
4. **Timeline 30 o 60?** Due esperti del forum Adobe rispondono in modo opposto [21]. *Scelta:* 60 se il gameplay normale è a 60.
5. **Optical flow:** consigliato da alcuni [21][51], ma lo stesso tutorial mostra artefatti sull'HUD [51].
6. **Zoom per far ridere?** I tutorial gaming stringono sul viso [49][50][54]; Nygard trova spesso più divertente il campo largo [5]. *Scelta:* largo per il corpo e la caduta, stretto per l'espressione.
7. **Facecam piccola o grande?** 15-20% lascia spazio al gioco [14], ma nel verticale diventa sfocata [16].
8. **Loudness:** -14 LUFS [39], -12/-14 [40], circa -16 per il parlato [42]. *Scelta:* -14, voce intelligibile.
9. **Audio come segnale:** ottimo con telecronaca [3], meno con gameplay e spari [2].
10. **Effetti sonori:** fitti in certi stili [56], da usare con misura per altri [13][45]. Dipende dallo stile.

**Non verificato**
- Tagli al minuto, scale e livelli reali nei video dei creator citati.
- Consigli di Reddit: i tentativi di apertura non hanno restituito discussioni.
- Ore di montaggio di Let's Game It Out: 45-60 ore per un video di 60 minuti, solo da estratto [S4].
- Regole Twitch sulla musica: testo ufficiale non leggibile, solo estratto [S5].
- Le percentuali di retention nell'articolo su Joos [9] non sono state risalite alla fonte originale: per questo non sono usate come regole.

---

## 6. Checklist finale

**Materiale**
- [ ] Voce, gioco, musica e facecam separati, o limiti segnalati all'utente
- [ ] Fps reali controllati, duplicati compresi
- [ ] Diritti annotati per gioco, musica, font, immagini e suoni

**Scelta**
- [ ] Ogni momento ha posta, azione, reazione e uscita
- [ ] Voto almeno 7/10 e nessun doppione
- [ ] Comprensibile a chi non conosce il gioco

**Ritmo**
- [ ] Cosa, perché e come entro 30 s
- [ ] Effetti più fitti nell'intro, poi calo graduale
- [ ] Un respiro dopo ogni picco importante
- [ ] Nessun silenzio inutile; silenzi di attesa conservati

**Immagine**
- [ ] Punch-in 1,08-1,15; oltre solo se motivato
- [ ] Punto di fuoco corretto, nessun bordo vuoto
- [ ] Slow motion su 1-2 s e con fps sufficienti
- [ ] HUD, mirino e testi leggibili
- [ ] Facecam fuori dall'HUD
- [ ] Mai più di 3 lampi al secondo; niente rosso lampeggiante

**Audio**
- [ ] Voce sempre comprensibile
- [ ] Picco del suono sul frame d'impatto
- [ ] Musica abbassata sotto la voce
- [ ] Circa -14 LUFS e picco massimo -1 dBTP

**Controllo e uscita**
- [ ] Fail e battute provati a -2, 0 e +2 frame
- [ ] Visto senza audio e ascoltato senza immagine
- [ ] Meme e suoni senza licenza rimossi
- [ ] Nessuna violenza esplicita in miniatura e nei primi 7 s
- [ ] 1080p60 a circa 12 Mbps, audio 384 kbps a 48 kHz
- [ ] Ultimi 5-20 s compatibili con la schermata finale

---

## 7. Fonti

Consultate il 18 dicembre 2026. **Conflitto d'interesse:** le fonti con (C) vendono strumenti, corsi o servizi legati al consiglio.

### 7.1 Aperte e lette per intero, o quasi

**Montaggio e mestiere**
- [5] Roger Nygard, estratto da *Cut to the Monkey*, CineMontage - https://cinemontage.org/?p=58217 - tempi comici, premessa, pause, campo largo.
- [6] PremiumBeat, *How to Edit Comedy Scenes for Maximum Laughs* - https://www.premiumbeat.com/blog/how-to-edit-comedy-scenes-for-maximum-laughs - pochi frame cambiano una battuta; far vedere il montaggio ad altri.
- [7] PremiumBeat, *Tips on Cutting Comedy Projects* - https://www.premiumbeat.com/blog/tips-cutting-comedy-comedians-cars/ - premessa e battuta, azione e reazione insieme.
- [8] PremiumBeat, *Mastering the Zoom and the Punch In* - https://www.premiumbeat.com/blog/mastering-zoom-and-punch-in - differenza tra zoom e punch-in.
- [9] Vidpros, intervista a Mario Joos (C) - https://vidpros.com/retention-editing-what-you-can-learn-from-mario-joos/ - novità contro velocità.
- [10] Tubefilter - https://www.tubefilter.com/2024/03/04/mrbeast-editing-style-number-of-cuts-per-video/ - 38 contro 23 tagli.
- [11] Daily Dot - https://dailydot.com/youtubers-editing-style - ex editor di MrBeast, poi con Jacksepticeye, sul ritmo serrato.
- [12] PC Gamer, sugli editor degli streamer - https://www.pcgamer.com/the-underpaid-and-unrecognized-editors-behind-twitchs-biggest-streamers-want-and-deserve-more - interviste; la selezione può durare più della diretta.
- [13] Veo3 AI, *Gaming Video Edit Mastery* (C) - https://www.veo3ai.io/blog/gaming-video-edit - chiarezza, rampe rare; riporta [S1] e [S2].
- [45] AIR Media-Tech, montaggio comico (C) - https://air.io/en/youtube-hacks/editing-tricks-for-fast-paced-funny-videos - pause, musica, effetti con misura.
- [63] GamesRadar+, interviste a YouTuber - https://www.gamesradar.com/want-to-make-your-own-youtube-gaming-series-heres-how-its-done - copione e voce prima, revisione il giorno dopo.
- [65] Emily Fehner, portfolio gaming (C) - https://contra.com/p/es2sWZOR-you-tube-gaming-content - zoom per guidare lo sguardo.
- [68] StudioBinder, speed ramp - https://www.studiobinder.com/blog/how-to-speed-ramp-in-premiere/ - definizione e curva della rampa.

**Highlight, facecam, slow motion**
- [14] DOR, facecam (C) - https://clip.dor.gg/en/blog/record-game-with-facecam - 15-20%, angoli per gioco.
- [15] DOR, slow motion (C) - https://clip.dor.gg/en/blog/add-slowmo-game-video - 1-2 s, 0,5x/0,25x, fps.
- [16] Oakgen, layout verticale (C) - https://oakgen.ai/blog/facecam-gameplay-layout - calcoli in pixel mostrati.
- [17] Eklipse, *How to clip streams* (C) - https://blog.eklipse.gg/streaming-tips/how-to-clip-streams.html - partire 2 s prima.
- [18] Eklipse, flusso degli editor (C) - https://blog.eklipse.gg/streaming-tips/how-livestream-editors-edit-so-fast.html - marcatori, limiti della trascrizione.
- [20] Cutsio, dirette in video (C) - https://cutsio.com/blog/turn-long-streams-into-youtube-videos - premessa e coda di reazione.
- [21] Forum Adobe, timeline 30 o 60 - https://community.adobe.com/questions-729/30fps-timeline-or-60fps-timeline-for-slowmotion-1409907 - pareri opposti.
- [22] Forum OBS, 240 fps a scatti - https://obsproject.com/forum/threads/obs-240fps-feel-chunky-after-slow-down-to-24fps.196041/ - singolo caso non risolto.

**Documentazione**
- [23] OBS, tracce audio multiple - https://obsproject.com/kb/multiple-audio-track-recording-guide
- [24] OBS, mixer - https://obsproject.com/kb/audio-mixer-guide - voce più alta, gioco sotto, musica e avvisi più bassi.
- [25] OBS, Hybrid MP4 - https://obsproject.com/kb/hybrid-mp4 - capitoli con tasto rapido.
- [26] YouTube, videogiochi e software - https://support.google.com/youtube/answer/138161?hl=en
- [27] YouTube, cosa si può monetizzare - https://support.google.com/youtube/answer/2490020?hl=en
- [28] YouTube, fair use - https://support.google.com/youtube/answer/9783148?hl=en
- [29] YouTube, codifica consigliata - https://support.google.com/youtube/answer/1722171?hl=en
- [30] YouTube, fidelizzazione del pubblico - https://support.google.com/youtube/answer/9314415?hl=en
- [33] YouTube, consigli di montaggio - https://support.google.com/youtube/answer/11221953?hl=en - ritmo in base all'effetto voluto.
- [35] Nintendo, linee guida - https://www.nintendo.co.jp/networkservice_guideline/en/index.html
- [36] Riot, Legal Jibber Jabber - https://www.riotgames.com/en/legal
- [70] YouTube, schermate finali - https://support.google.com/youtube/answer/6388789?hl=en

**Audio**
- [39] Production Advice - https://productionadvice.co.uk/youtube-loudness/ - -14 LUFS.
- [40] Frame.io - https://workflow.frame.io/guide/loudness-for-youtube - -12/-14, valori non ufficiali.

**Video, letti tramite trascrizione** (l'immagine non è stata vista)
- [46] finzar, *How To Edit Memes in Your Gaming Videos* (C) - https://www.youtube.com/watch?v=Ormb3Z0QJVs
- [47] finzar, *How I'd Edit a Viral Gaming Video in 2026* (C) - https://www.youtube.com/watch?v=_laioiIuvtw
- [48] finzar, *I made 100+ gaming videos* (C) - https://www.youtube.com/watch?v=i72rQaXJ91k - intro inclusive.
- [49] Ibadra, *How To Edit Horror Gaming Videos* (C) - https://www.youtube.com/watch?v=asSBYus1daQ
- [50] Ibadra, *How To Edit The ULTIMATE Gaming Video* (C) - https://www.youtube.com/watch?v=ayeBVkq7uSk
- [51] Rocklan, *SYNC & FLOW Valorant Clips* - https://www.youtube.com/watch?v=yd02IVaqN-w - beat, rampe, artefatti.
- [52] Modz, *Updated Velocity Tutorial* (C) - https://www.youtube.com/watch?v=GDFpJbk01X8 - 6/8/10 frame.
- [53] MortarMarv, *Funny Gaming Videos* (C) - https://www.youtube.com/watch?v=6h5NsjPub4o - testo e colori per persona.
- [54] MidnightMan, *10 Simple Techniques* (C) - https://www.youtube.com/watch?v=JJtWqHJlUfI
- [55] Ty Widdas, editor di SMii7Y - https://www.youtube.com/watch?v=l6wlTordagc - fonte diretta su strumenti e flusso.
- [56] TomEditsVideos, analisi di SMii7Y - https://www.youtube.com/watch?v=4bO9lkw-aN0 - osservatore esterno, un video.
- [57] LixianTV, *How I became Markiplier's Editor* - https://www.youtube.com/watch?v=FbDQorUXt0I - fonte diretta.
- [58] Andrew Nehring, zoom di Markiplier - https://www.youtube.com/watch?v=qoFxeIdRVf0 - osservatore esterno.

**Stili**
- [60] VICE su CrowbCat - https://www.vice.com/en/article/youtube-channel-of-the-week-23
- [61] Tone Madison su Dunkey - https://tonemadison.com/articles/the-revealing-jackassery-of-videogamedunkey
- [66] Gaming Careers su Ludwig - https://gaming-careers.pages.dev/newsletters/the-secrets-behind-ludwigs-success

### 7.2 Aperte, lette solo nelle parti pertinenti

- [1] LIGHTOR, chat per trovare highlight - https://arxiv.org/pdf/1910.12201 - metodo, dataset, precisione.
- [2] Ringer e Nicolaou, viso + audio + gioco - https://eprints.gold.ac.uk/24109/1/deep-unsupervised-multiGRO.pdf - confronto dei segnali, ritaglio 10+5 s.
- [3] *Autohighlight*, esport LoL - https://eprints.whiterose.ac.uk/186731/1/Highlight_Journal_MLwA_2_.pdf - audio migliore segnale singolo, importanza del contesto.
- [4] HilAIt, progetto studentesco Stanford - https://cs231n.stanford.edu/2024/papers/hilait-automatic-video-highlighting-system-leveraging-audio-text.pdf - limiti emersi con gli streamer.
- [19] Eklipse, clip virali (C) - https://blog.eklipse.gg/beginner-guide-2/viral-gaming-clips.html - posta in gioco; esempi non verificabili.
- [31] YouTube, contenuti adatti agli inserzionisti - https://support.google.com/youtube/answer/6162278?hl=en - sezioni sui videogiochi.
- [32] YouTube, norme di monetizzazione - https://support.google.com/youtube/answer/1311392?hl=en - contenuti riutilizzati.
- [37] Minecraft, linee guida - https://www.minecraft.net/en-us/usage-guidelines - sezioni sui video.
- [38] EFF, *Unfiltered* - https://www.eff.org/wp/unfiltered-how-youtubes-content-id-discourages-fair-use-and-dictates-what-we-see-online - Content ID e clip brevi.
- [59] DougDoug, guida per creator - https://www.youtube.com/watch?v=lNzWsp5UUPA - passaggi su montaggio e racconto (trascrizione).
- [62] Wikipedia, Videogamedunkey - https://en.wikipedia.org/wiki/Videogamedunkey - sezione sullo stile.
- [67] vidIQ, contenuti gaming (C) - https://vidiq.com/blog/post/how-to-create-signature-youtube-gaming-content/ - identità del canale.

### 7.3 Aperte con uno strumento che restituisce una sintesi della pagina

- [34] YouTube, Audio Library - https://support.google.com/youtube/answer/3376882?hl=en
- [41] Adorama, livelli audio (C) - https://www.adorama.com/alc/mastering-audio-levels/
- [42] Descript, livelli audio (C) - https://www.descript.com/blog/article/how-to-set-the-perfect-audio-levels-for-video
- [43] Pippit, zoom (C) - https://www.pippit.ai/blog/capcut-alternative/capcut-zoom-in-effect
- [44] W3C, tre lampi - https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html
- [64] Remotion, velocità variabile - https://www.remotion.dev/docs/miscellaneous/snippets/accelerated-video

### 7.4 Non aperte: viste in un estratto o citate da altri

- [S1] Amplify My Ads, tagli ogni 5-10 s - pagina non trovata, citata da [13].
- [S2] VideoStips, reazioni 1-3 s e 2-3 flash per video - accesso rifiutato, citata da [13].
- [S3] Passionfruit, editor di canali famosi - accesso rifiutato; contenuto parziale in [11].
- [S4] The Bedford Citizen, Let's Game It Out - https://thebedfordcitizen.org/2023/06/lets-game-it-out-with-josh-whats-behind-that-door-home-based-and-hidden-businesses-in-bedford - accesso rifiutato, solo estratto.
- [S5] Twitch, linee guida musica - https://legal.twitch.com/en/legal/music/20220302/ - testo non leggibile, solo estratto.
- [S6] StealCreatorsEdit, analisi di SMii7Y - pagina non trovata; non usata per le regole.
- [S7] Guida CapCut, zoom 115-135% in 6-12 frame - https://www.capcut.com/create/zoom-effects-for-tutorial-videos-guide-attention - solo estratto, attribuzione dedotta dal risultato di ricerca.
