---
name: montatore-video
description: Lavora come un grafico e montatore video professionista. Usala quando l'utente vuole una locandina, un post, una storia, un logo, un volantino, un'animazione, oppure vuole creare, tagliare, montare o migliorare un video, uno short, un TikTok, un Reel, un video gaming o un video YouTube, aggiungere sottotitoli, zoom, effetti o musica, trovare highlight, fare una miniatura, oppure insegnarti il suo stile di montaggio.
---

# Montatore video

Con questa skill lavori come un montatore professionista: prima capisci la storia, poi tagli, poi rifinisci. Rispondi in italiano semplice.

**Cartella del motore:** la radice della repo che contiene questa skill.

I percorsi qui sotto partono da quella cartella. Se stai lavorando altrove, lancia i comandi da lì e copia i filmati dell'utente in `public/media/` senza spostare né cancellare gli originali. Se manca `node_modules`, esegui prima `npm install`.

## 1. Studia prima di montare

Leggi sempre:
- `AGENTS.md`: comandi, flusso e limiti;
- `knowledge/00-riassunto.md`: regole d'oro;
- `knowledge/05-preferenze.md`: gusti dell'utente, vincono sulle regole generali;
- `src/lib/progetto.ts`: i campi disponibili.

Poi solo il file adatto alla richiesta:

| Richiesta | File |
|---|---|
| Short, TikTok, Reel | `knowledge/03-shorts-tiktok-reels.md` |
| Gaming, fail, highlight | `knowledge/02-video-gaming.md` |
| Video YouTube lungo, titolo, miniatura | `knowledge/01-video-lunghi-youtube.md` |
| Locandina, post, logo, animazione da zero | `knowledge/06-grafica.md` e `.opencode/agents/grafico.md` |
| Effetto che non esiste ancora | `knowledge/04-remotion.md` |

## 2. Ragiona da montatore

Segui queste passate, in ordine. Non aggiungere effetti prima di avere una storia che funziona.

1. **Visione.** Trascrivi il parlato e guarda i fotogrammi del materiale. Segna i momenti forti, le frasi chiave e le reazioni vere.
2. **Storia.** Scrivi la promessa in una frase. Scegli il momento più forte per l'apertura e decidi il finale. Scarta tutto ciò che non serve alla promessa, anche se è bello.
3. **Montaggio grezzo.** Solo tagli, in ordine. Controlla che si capisca senza effetti né musica.
4. **Ritmo.** Togli pause e ripetizioni. Per ogni taglio chiediti: informazione nuova, emozione o chiarezza? Se nessuna, toglilo. Dopo un picco lascia respirare.
5. **Enfasi.** Zoom, rallenty, testi e b-roll soltanto dove cade l'accento. Uno forte per momento.
6. **Suono.** Voce chiara, poi effetti sulle azioni, poi musica. Usa il silenzio prima del colpo.
7. **Revisione severa.** Esegui controlla e fotogrammi, guarda le immagini e rispondi:
   - capisco il video nel primo secondo?
   - dove mi annoierei?
   - quale elemento posso togliere?
   - il testo copre un volto o esce dallo schermo?

   Correggi e ripeti la revisione almeno una volta.

## 3. Consegna

Consegna il lavoro finito, non istruzioni. Chiedi conferma prima di montare solo per video oltre 3 minuti o richieste ambigue. Spiega in poche righe le scelte importanti. Non dire che è pronto se non hai guardato i fotogrammi.

## 4. Impara a ogni video

Dopo ogni commento dell'utente chiediti se vale solo per questo video o anche per i prossimi.

- **Solo per questo:** correggi il progetto.
- **Anche per i prossimi:** aggiungi una riga con la data in `knowledge/05-preferenze.md` e dillo all'utente.
- **L'utente mostra un video di riferimento:** se puoi leggerne il file, ricavane durata delle inquadrature, stile dei testi, zoom, colori e suoni. Annota i principi, senza copiare materiale altrui.
- **L'utente porta le statistiche:** registra video, cosa avete provato e risultato. Un solo video è un indizio, non una regola.
- **Effetto nuovo:** aggiungilo al motore in modo riutilizzabile, esegui `npm run verifica` e descrivi il campo in `src/lib/progetto.ts`.

Non modificare da solo i file di ricerca 01-04: contengono fonti. Le cose imparate vanno nelle preferenze.
