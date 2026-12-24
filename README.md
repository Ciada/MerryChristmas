# Il nostro anno 🎄

Mini gioco web a livelli, regalo di Natale. Sito statico: HTML + CSS + JavaScript (moduli ES), nessun build step, nessun backend.

## Provarlo in locale

I moduli JavaScript non funzionano aprendo `index.html` con doppio clic: serve un piccolo server locale.
Dalla cartella del progetto:

```powershell
python tools/serve.py
```

poi apri <http://localhost:5180>. Questo server disattiva la cache, così vedi sempre l'ultima versione dei file.

**Dal telefono sulla stessa Wi‑Fi:** avvia `python tools/serve.py --phone` e apri
`http://<IP-del-PC>:5180` (l'IP lo trovi con `ipconfig`, voce "Indirizzo IPv4").

Sul PC puoi simulare il telefono: F12 → icona "dispositivo" → 390×844.

## Calendario dell'avvento

Le 16 caselle si aprono **una al giorno**, in ordine: la casella 1 il primo giorno, la 2 il giorno dopo e così via
(se salta un giorno, le recupera dopo). Il primo giorno è quello in cui apre il gioco per la prima volta,
oppure una data fissa in `content.js` → `calendar.startDate` (es. `"2026-12-09"`: la casella 16 arriva il 24).
Le caselle superate restano aperte e mostrano la foto del ricordo.

**Versione libera** (attiva ora): con `calendar.free: true` in `content.js` tutte le caselle sono aperte
fin dal primo giorno e si giocano in qualsiasi ordine. Metti `false` per tornare a una casella al giorno.

## Trucchi per i test

| Dove | Come | Effetto |
|---|---|---|
| Dentro un livello | tieni premuto il **titolo del livello** 3 secondi | vinci il livello |
| Calendario | tieni premuto il **titolo "Il nostro anno"** 3 secondi | supera la casella corrente (anche se non è ancora il suo giorno) |
| Calendario | tieni premuto il **sottotitolo** 3 secondi | modalità prova: tutte le caselle aperte senza aspettare i giorni (di nuovo per tornare normale) |
| Indirizzo | aggiungi `#/benvenuto` all'indirizzo | rivedi la presentazione iniziale |
| Galleria ricordi | link in fondo "Ricomincia da capo" | azzera i progressi |

Livello 1 da tastiera: Spazio/Invio = boop.

## Modificare testi e foto

- **Tutti i testi** (titoli, didascalie, presentazione): [`content.js`](content.js).
- **Foto**: in `assets/photos/` con i nomi indicati in `content.js` (vedi `assets/photos/LEGGIMI.txt`).
  Se una foto manca compare un segnaposto, quindi puoi aggiungerle quando vuoi.

## Lingua russa

In ogni schermata c'è il pulsante **RU / IT**. I testi in russo sono in [`content-ru.js`](content-ru.js),
con la stessa struttura di `content.js` (se un testo manca, resta quello italiano). In fondo al file c'è
il dizionario per i pochi testi scritti nel codice dei livelli.

## Struttura

```
index.html          pagina unica
content.js          TESTI E FOTO (da modificare)
content-ru.js       testi in russo
js/i18n.js          scelta della lingua (pulsante IT/RU)
css/style.css       stile globale
js/main.js          motore: routing, avvio livelli, vittoria, card ricordo
js/map.js           calendario dell'avvento (caselle sul paesino innevato)
js/calendar.js      una casella al giorno: date e sblocchi
js/welcome.js       presentazione alla prima apertura (sei pronto? → lingua → slide)
js/flags.js         bandiere in SVG
js/gallery.js       galleria dei ricordi
js/characters.js    personaggi SVG (Giada, lui, cani)
js/fx.js            neve e coriandoli
js/audio.js         suoni sintetizzati (WebAudio)
js/storage.js       salvataggio in localStorage
levels/base.js      interfaccia comune dei livelli (init / start / reset / destroy / onWin)
levels/index.js     registro id → file
levels/NN-nome.js   un file per livello
```

Per aggiungere un livello: crea `levels/03-doppie.js` (classe che estende `Level`, vedi commento in `levels/base.js`)
e registralo in `levels/index.js`. I livelli non registrati mostrano un segnaposto con il pulsante "Supera livello".

## Pubblicare su GitHub Pages

1. Crea un repository su GitHub (meglio **privato** se il piano lo consente, vedi nota sotto) e carica il progetto:
   ```powershell
   git remote add origin https://github.com/<utente>/<repo>.git
   ```
   ```powershell
   git push -u origin main
   ```
2. Su GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Ogni push su `main` avvia l'action `.github/workflows/deploy.yml` che pubblica il sito.
   Il link sarà `https://<utente>.github.io/<repo>/`.

> **Privacy:** un sito GitHub Pages è pubblico per chiunque abbia il link, e su un repository pubblico
> anche le foto in `assets/photos/` sono visibili a tutti. Il sito ha `noindex`, ma non è una protezione vera.
> Usa un nome di repo poco ovvio e valuta se mettere solo foto che ti va bene rendere pubbliche.
