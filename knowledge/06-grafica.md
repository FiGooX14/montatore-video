# 06 - Grafica: locandine, post, loghi, animazioni

Regole pratiche di progettazione grafica scritte per questa repo. A differenza dei file 01-04 non nascono da una ricerca con fonti: sono principi di mestiere, quindi punti di partenza. Le misure delle piattaforme cambiano: verificale se il lavoro è importante.

## 1. Prima l'idea

1. **Messaggio:** una frase. Cosa deve ricordare chi guarda per un secondo?
2. **Idea visiva:** un'immagine o un gesto legato a QUEL soggetto. Un tabellone per un torneo, uno scontrino per un'offerta. Se l'idea andrebbe bene per qualsiasi azienda, è troppo generica.
3. **Gerarchia:** un solo elemento dominante, uno secondario, il resto piccolo. Se tutto è grande, nulla è grande.

Pensa a tre idee diverse prima di scegliere. La prima di solito è la più scontata.

## 2. Regole

**Composizione**
- Una griglia e margini uguali: circa 6-8% del lato corto.
- Allinea a pochi assi. A sinistra è più deciso che tutto centrato.
- Il vuoto va progettato: raggruppa le informazioni, non spargerle.
- Un elemento può uscire dai bordi o inclinarsi. Uno.

**Tipografia**
- Uno o due font. Contrasto netto: il titolo almeno 4 volte il testo piccolo.
- Scegli il carattere per il soggetto, non sempre lo stesso. In `@remotion/google-fonts`: condensati (Anton, Bebas Neue, Oswald), geometrici (Archivo, Syne, Outfit), con grazie (Playfair Display, Fraunces, DM Serif Display), a mano (Caveat, Permanent Marker), tecnici (Space Mono, JetBrains Mono).
- Titoli grandi: interlinea 0,9-1,05 e lettere un po' più strette. Testi: interlinea 1,3-1,5.
- Minimo leggibile: 28 px su una tela larga 1080, 8 pt in stampa.

**Colore**
- 2-3 colori: uno domina, uno contrasta, uno accenta. Parti dai colori del marchio se esistono.
- Contrasto del testo almeno 4,5:1. Una lettera non deve mai toccare un'area del suo stesso colore.

**Da evitare, perché sanno di modello già pronto**
- Sfumatura viola-blu su tutto, riquadri arrotondati tutti uguali, ombre ovunque, emoji come icone.
- Tutto centrato, tutto maiuscolo, cinque font.
- Frasi vuote tipo «Qualità e passione». Scrivi cosa, quando, dove, quanto.

## 3. Animazione

- Le parole si muovono secondo il loro significato.
- Entrate 0,3-0,6 s, veloci all'inizio e morbide alla fine. Uscite più brevi.
- Elementi sfalsati di 0,05-0,15 s, non tutti insieme.
- Ogni testo resta fermo e leggibile almeno 0,3 s a parola.
- Nessun fotogramma vuoto tra una scena e l'altra.
- Il primo fotogramma contiene già qualcosa; l'ultimo contiene il messaggio completo.

## 4. Misure

| Uso | Pixel |
|---|---|
| Post verticale 4:5 | 1080x1350 |
| Post quadrato | 1080x1080 |
| Storia, short | 1080x1920, testo nella zona sicura del file 00 |
| Miniatura YouTube | 1920x1080, resa al doppio con `npm run miniatura` |
| Banner canale YouTube | 2560x1440, testo nei 1546x423 centrali |
| A4 in PDF | 794x1123 |
| A3 in PDF | 1123x1587 |

**Stampa:** il PDF esce in RGB. Per 3 mm di abbondanza aggiungi 23 px a larghezza e altezza (11,5 per lato) e tieni i testi ad almeno 19 px dal taglio. Dillo sempre all'utente: conversione colore e verifica finale spettano allo stampatore.

**Logo:** forme semplici in SVG, leggibile a 32 px, prima versione in un solo colore. Consegna su fondo chiaro e scuro. Non garantire che sia registrabile: serve una ricerca di marchi.

## 5. Checklist

- [ ] Messaggio capito in un secondo, anche a un quarto della dimensione
- [ ] Un solo elemento dominante
- [ ] Nessun testo tagliato, sovrapposto o dello stesso colore del fondo
- [ ] Margini e allineamenti coerenti
- [ ] Nomi, date, prezzi e indirizzi identici alla richiesta, nulla di inventato
- [ ] Riconoscibile: non andrebbe bene per un'altra azienda cambiando il nome
- [ ] Licenze di immagini e font a posto
