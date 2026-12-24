// =====================================================================
//  CONTENT.JS — tutti i testi del gioco, modificabili senza toccare la logica
// =====================================================================
//  - Le foto vanno in  assets/photos/  (jpg/png/webp). Se una foto manca,
//    il gioco mostra automaticamente un segnaposto elegante.
//  - "intro"   = frase breve mostrata all'inizio del livello
//  - "memory"  = la card ricordo che compare dopo la vittoria
//  - Usa testi brevi e semplici: lui legge l'italiano ma non è la sua lingua.
// =====================================================================

export const CONTENT = {
  gameTitle: "Il nostro anno",
  gameSubtitle: "Un regalo di Natale per te ❤",
  playerName: "Khartoshka",   // come lo chiama Giada
  giadaNick: "Giadatina",     // come la chiama lui
  giadaName: "Giada",

  levels: [
    {
      id: 1,
      icon: "👃",
      title: "Boop!",
      intro: "Tocca il nasino. Servono 10 boop!",
      memory: {
        photo: "assets/photos/boop.jpg",
        caption: "Quando ti tocco il naso, tu fai boop. Sempre. ❤",
      },
    },
    {
      id: 2,
      icon: "☂️",
      title: "Intervista davanti a tutta l'Africa",
      intro: "Rispondi all'intervista. Tutta l'Africa ti guarda!",
      memory: { photo: "assets/photos/africa.jpg", caption: "Un ombrello, un microfono, un continente intero." },
    },
    {
      id: 3,
      icon: "🛏️",
      title: "Attento ai chiodi",
      intro: "Porta Giada a letto al buio. Occhio ai chiodi!",
      memory: { photo: "assets/photos/chiodi.jpg", caption: "Non ci sono chiodi per terra. Forse." },
    },
    {
      id: 4,
      icon: "🐶",
      title: "Il cane che fa bau",
      intro: "Trascina ogni verso sul cane del suo paese.",
      memory: {
        photo: "assets/photos/bau.jpg",
        caption: "Sì, in Italia i cani fanno BAU. Fattene una ragione.",
      },
    },
    {
      id: 5,
      icon: "⛰️",
      title: "Salva Giada in montagna",
      intro: "Aiuta Giada ad arrivare al lago! Tu le passi quello che le serve.",
      memory: { photo: "assets/photos/montagna.jpg", caption: "La montagna, e io senza fiato." },
    },
    {
      id: 6,
      icon: "🍅",
      title: "Gazpacho express",
      intro: "Gli ospiti arrivano! Prepara il gazpacho.",
      memory: { photo: "assets/photos/gazpacho.jpg", caption: "Il summer party e il tuo gazpacho." },
    },
    {
      id: 7,
      icon: "🍂",
      title: "Le foglie più belle",
      intro: "Raccogli solo le foglie belle. Ne servono 12.",
      memory: { photo: "assets/photos/foglie.jpg", caption: "Le foglie più belle dell'autunno." },
    },
    {
      id: 8,
      icon: "✏️",
      title: "Collo o colo?",
      intro: "Scegli la parola giusta. Attento alle doppie! Ne servono 6 su 8.",
      memory: { photo: "assets/photos/doppie.jpg", caption: "Le doppie: messe e tolte a caso, con amore." },
    },
    {
      id: 9,
      icon: "🎱",
      title: "Il colpo da maestro",
      intro: "Dì a Giada dove tirare. 3 palle in buca!",
      memory: { photo: "assets/photos/biliardo.jpg", caption: "Mi dicevi dove colpire. E funzionava." },
    },
    {
      id: 10,
      icon: "🏎️",
      title: "Officina RC",
      intro: "Costruisci la macchinina e guidala al traguardo.",
      memory: { photo: "assets/photos/rc.jpg", caption: "Costruire cose insieme è il nostro gioco preferito." },
    },
    {
      id: 11,
      icon: "🚗",
      title: "Strada per il Nivolet",
      intro: "Guida sui tornanti. Attento alle marmotte!",
      memory: { photo: "assets/photos/nivolet.jpg", caption: "Colle del Nivolet · 2612 m. Ce l'abbiamo fatta. Guarda che posto." },
    },
    {
      id: 12,
      icon: "🌿",
      title: "La corona d'alloro",
      intro: "Crea la tua corona: foglie e decorazioni come piace a te.",
      memory: { photo: "assets/photos/laurea.jpg", caption: "Dottore! La corona che ti mancava." },
    },
    {
      id: 13,
      icon: "🌅",
      title: "La foto perfetta al tramonto",
      intro: "Fai a Giada la foto perfetta: lei, il sole e la luce dorata.",
      memory: { photo: "assets/photos/liguria-1.jpg", caption: "Il mare, gli amici, le foto più belle." },
      extraPhotos: ["assets/photos/liguria-1.jpg"],
    },
    {
      id: 14,
      icon: "🎭",
      title: "A teatro",
      intro: "Giada dorme. Tieni la sua testa sulla tua spalla.",
      memory: { photo: "assets/photos/teatro.jpg", caption: "A teatro mi addormento sempre su di te." },
    },
    {
      id: 15,
      icon: "✨",
      title: "Le stelle di Ceresole",
      intro: "Prendi le stelle cadenti: ognuna disegna un pezzo della figura nascosta nel cielo.",
      memory: { photo: "assets/photos/ceresole.jpg", caption: "Le stelle sul lago di Ceresole." },
      initials: ["B", "G"],
    },
    {
      id: 16,
      icon: "🧊",
      title: "Il cubo magico",
      intro: "Giada ha risolto il cubo! Ora prendilo tu e crea delle composizioni.",
      memory: { photo: "assets/photos/cubo.jpg", caption: "Io imparo a risolverlo, tu ci disegni sopra." },
    },
    {
      id: 17,
      icon: "🎄",
      title: "Arriva il Natale",
      intro: "Aiuta Giada: via le decorazioni d'autunno, su quelle di Natale!",
      memory: { photo: "assets/photos/addobbi.jpg", caption: "La casa che si veste di Natale, insieme." },
    },
    {
      id: 18,
      icon: "🌟",
      title: "L'albero insieme",
      intro: "Addobbate l'albero a turno: una decorazione tu, una Giada. Il puntale lo metti tu!",
      memory: { caption: "Il nostro albero, una decorazione a testa." }, // niente foto: finito il livello si torna al calendario
    },
  ],

  // ---------------------------------------------------------------------
  //  CALENDARIO DELL'AVVENTO — si apre una casella nuova ogni giorno.
  //  startDate: null = il giorno in cui apre il gioco per la prima volta,
  //  oppure una data fissa, es. "2026-12-07" (casella 1 quel giorno, la 18 il 24).
  //  free: true = versione libera: tutte le caselle aperte dal primo giorno, in qualsiasi ordine.
  // ---------------------------------------------------------------------
  calendar: {
    free: true,
    startDate: null,
    subtitle: "Il nostro calendario dell'avvento",
    today: "Oggi si apre la casella {n} ✨",
    tomorrow: "Domani si apre la casella {n} ❄",
    later: "La casella {n} si apre tra {d} giorni ❄",
    lockedDay: "Ancora chiusa! Si apre domani ✨",
    lockedDays: "Ancora chiusa! Si apre tra {d} giorni ✨",
    lockedPrev: "Prima apri la casella {n}!",
    allOpen: "Tutte aperte! Il nostro anno è completo ❤",
    freeMsg: "Tutte le caselle sono aperte: scegli tu da dove iniziare ✨",
  },

  // Testi del livello 4 (il cane che fa bau) (puoi cambiarli qui)
  dogs: {
    italyLine: "Sì, in Italia facciamo BAU. Fattene una ragione.",
    wrongLines: ["Ehm… no.", "Non sono io!", "Mai sentito.", "???"],
  },

  // Livello 8 — "pic" è un emoji (oppure "mole" = disegno della Mole Antonelliana)
  // "answer" è la parola giusta tra le due in "options". Servono "need" risposte giuste.
  doppie: {
    need: 6,
    questions: [
      { pic: "🦒", text: "La giraffa ce l'ha lunghissimo.", options: ["collo", "colo"], answer: "collo" },
      { pic: "📎", text: "Serve per attaccare la carta.", options: ["colla", "cola"], answer: "colla" },
      { pic: "mole", text: "Il simbolo di Torino.", options: ["molle", "mole"], answer: "mole" },
      { pic: "❄️", text: "Serve per togliere la neve.", options: ["palla", "pala"], answer: "pala" },
      { pic: "💧", text: "Ho caldo, voglio bere: ho ...", options: ["sette", "sete"], answer: "sete" },
      { pic: "💸", text: "Costa tanto, è ...", options: ["carro", "caro"], answer: "caro" },
      { pic: "🍝", text: "Serve per scolare la pasta.", options: ["collapasta", "colapasta"], answer: "colapasta" },
      { pic: "💕", text: "Io e te siamo una bella …", options: ["copia", "coppia"], answer: "coppia" },
      { pic: "🧢", text: "Lo metti in testa per tenerti al caldo.", options: ["capello", "cappello"], answer: "cappello" },
      { pic: "✋", text: "Ne abbiamo cinque per mano.", options: ["ditta", "dita"], answer: "dita" },
    ],
    laughs: ["ahahah di nuovo?!", "ahah, le doppie!", "ahahah no!", "ahahah Khartoshka…", "ahah, ci risiamo!"],
    good: ["Esatto!", "Bravo!", "Perfetto!", "Sììì!"],
    retry: "Quasi! Le doppie sono difficili… riproviamo?",
  },

  // Livello 3 — "nails" = quanti chiodi, "phone" = quante volte si accende il telefono
  chiodi: {
    nails: 9,
    phone: 3,
    lightsOff: "Tranquilla, Giadatina, non ci sono chiodi per terra!",
    firstFlash: "…e QUELLI cosa sono?!",
    ouch: ["AHIA!", "AHIAAA!", "Ahia ahia ahia!"],
    afterOuch: ["…forse uno c'era.", "Ops. Quello prima non c'era.", "Giuro che non c'erano!", "Era piccolo, dai."],
    phoneButton: "Accendi il telefono",
    win: "Sana e salva. Buonanotte ❤",
  },

  // Livello 2 — Intervista davanti a tutta l'Africa.
  // Ogni risposta ha "s" = quanto è teatrale (1, 2 o 3): più è alta, più l'Africa applaude.
  // Si vince sempre: alla fine c'è la standing ovation.
  africa: {
    questions: [
      { q: "Signore, tutta l'Africa la sta guardando. Come si sente?", answers: [
        { t: "Bene, grazie. Ciao mamma!", s: 1 },
        { t: "Sono nato per questo momento.", s: 2 },
        { t: "*si inchina tre volte e piange*", s: 3 },
      ] },
      { q: "Qual è il segreto del suo successo?", answers: [
        { t: "Dormire tanto.", s: 1 },
        { t: "Il gazpacho. Sempre il gazpacho.", s: 2 },
        { t: "Non posso dirlo: è un segreto di Stato.", s: 3 },
      ] },
      { q: "Cosa pensa delle doppie italiane?", answers: [
        { t: "Sono un po' troppe.", s: 1 },
        { t: "Le metto dove voglio io.", s: 2 },
        { t: "Le dopie non esistono! Svegliatevi!", s: 3 },
      ] },
      { q: "Un messaggio per i cani italiani che fanno bau?", answers: [
        { t: "Ciao cani.", s: 1 },
        { t: "Woof. Pensateci.", s: 2 },
        { t: "BAU! …scusate, mi sono emozionato.", s: 3 },
      ] },
      { q: "Ultima domanda: chi è la persona più bella del mondo?", answers: [
        { t: "Io, allo specchio.", s: 1 },
        { t: "La mia intervistatrice.", s: 2 },
        { t: "Giada. E lo dico davanti a tutta l'Africa!", s: 3 },
      ] },
    ],
    reactions: {
      1: ["Interessante… l'Africa è tiepida.", "Qualcuno applaude in Marocco.", "Applauso educato dal Senegal."],
      2: ["Applausi dal Kenya!", "Il Ghana approva!", "Fischi di gioia in Tanzania!"],
      3: ["TUTTA l'Africa in piedi!!", "Il Sahara trema dagli applausi!", "Madagascar in lacrime!"],
    },
    meter: "Applausometro dell'Africa",
    ovation: "Standing ovation continentale! 🌍",
  },

  // Livello 6 — Gazpacho express. "time" in secondi; "good" vanno nel frullatore, "bad" no.
  gazpacho: {
    time: 60,
    bowls: 4,
    good: [
      { e: "🍅", n: "pomodori" }, { e: "🥒", n: "cetriolo" }, { e: "🫑", n: "peperone" }, { e: "🧄", n: "aglio" },
      { e: "🫒", n: "olio" }, { e: "🍞", n: "pane raffermo" }, { e: "🍷", n: "aceto" }, { e: "🧂", n: "sale" },
    ],
    bad: [
      { e: "🍫", n: "cioccolato" }, { e: "🍌", n: "banana" }, { e: "🐟", n: "pesce" }, { e: "☁️", n: "marshmallow" },
    ],
    start: "Gli ospiti arrivano tra un minuto! Il gazpacho!",
    wrong: ["{N}?! Nel gazpacho?!", "Khartoshka… {n}? No.", "Spagna, perdonalo.", "Bleah! {N} no!", "{N}? Ma sei serio?"],
    blend: "Ora frulla! Tieni premuto il frullatore.",
    pour: "Perfetto! Versalo nelle ciotole.",
    win: "Ding dong! Gli ospiti sono qui, e il gazpacho è pronto! 🎉",
    timeout: "Gli ospiti sono arrivati… e il gazpacho no! Riproviamo?",
  },

  // Livello 9 — Il colpo da maestro. "need" = palle da mandare in buca.
  biliardo: {
    need: 3,
    aim: "Khartoshka, dove tiro?",
    shoot: ["Qui? Ok, ci provo!", "Mi fido di te!", "Va bene, coach!", "Tiro!"],
    potted: ["Sììì! Khartoshka, sei un genio!", "In buca! Come hai fatto?!", "Funziona sempre!", "Coach del secolo!"],
    miss: ["Quasi! Riprovo.", "Hmm… un altro consiglio?", "La prossima è quella buona!"],
    scratch: "Oops, la bianca è caduta! La rimetto.",
    win: "Tre in buca! Il colpo da maestro! 🎱",
    shootButton: "Dai, Giadatina!",
  },

  // Livello 10 — Officina RC: prima si monta la macchinina, poi si guida fino al traguardo.
  rc: {
    start: "Costruiamo la macchinina! Trascina i pezzi al loro posto.",
    chassisFirst: "Prima il telaio!",
    bodyLast: "La scocca va per ultima!",
    good: ["Perfetto!", "Clic!", "Ci sta!", "Bravo!"],
    done: "È pronta! Ora guidala tu.",
    driveButton: "Guida! 🏁",
    drive: "Tieni la strada fino al traguardo!",
    offroad: ["Erba! Torna in strada!", "Occhio alla curva!", "Ops, i fiori!"],
    win: "Traguardo! Siamo una squadra! 🏁",
    parts: { chassis: "telaio", wheel: "ruota", motor: "motore", battery: "batteria", body: "scocca" },
  },

  // Livello 5 — Salva Giada in montagna. Le barre calano; tocca l'aiuto giusto prima che una arrivi a zero.
  montagna: {
    help: { fame: "Baguette", sete: "Acqua", caldo: "Ventilatore", stanco: "Panchina", choco: "Cioccolatino" },
    chocoLine: "Un cioccolatino! Mi sento rinata!",
    bars: { fame: "Fame", sete: "Sete", caldo: "Caldo", stanco: "Stanchezza" },
    low: { fame: "Ho fame…", sete: "Che sete…", caldo: "Che caldo!", stanco: "Sono stanchissima…" },
    thanks: ["Grazie Khartoshka!", "Ahh, meglio!", "Salvata!", "Tu sì che sai!"],
    collapse: "Non ce la faccio… dimmi che manca poco",
    checkpoint: "Checkpoint! ⛳",
    win: "Il lago! Ce l'ho fatta (grazie a te) ❤",
    lui: ["Tieni!", "Ecco qua!", "Forza, Giadatina!", "Ci penso io!"],
    luiWorried: "Giadatina! Ti tengo io!",
  },

  // Livello 11 — Strada per il Nivolet. All'arrivo compare la foto del livello (assets/photos/nivolet.jpg).
  nivolet: {
    km: 18,
    start: "Si parte! Destinazione: Colle del Nivolet.",
    offroad: ["Fuori strada! Riparto dalla curva.", "Ops, il burrone! Riproviamo la curva."],
    marmot: ["Attento alla marmotta! 🐹", "Fiuuu… la marmotta ti ha perdonato.", "Le marmotte hanno la precedenza!"],
    arrive: "Colle del Nivolet · 2612 m",
    arriveText: "Ce l'abbiamo fatta. Guarda che posto.",
    continue: "Continua",
    tilt: "Inclina",
  },

  // Livello 7 — Le foglie più belle. Tocca solo quelle belle (rosse, arancio, dorate, intere).
  foglie: {
    need: 12,
    start: "Raccogli solo le foglie più belle!",
    good: ["Bellissima!", "Questa sì!", "Che colore!", "Per il mazzo!", "Perfetta!"],
    bad: ["Quella è secca!", "È rotta, lasciala!", "Crunch… no.", "Brutta! Un'altra."],
    win: "Il mazzo più bello dell'autunno 🍂",
  },

  // Livello 13 — Tramonto in Liguria. Una foto perfetta, poi compare la foto vera (liguria-1.jpg).
  liguria: {
    need: 1,
    start: "Fammi la foto perfetta: io, il sole e la luce dorata!",
    noGiada: "Non mi vedi! Inquadra anche me!",
    blink: "Ho chiuso gli occhi! Rifalla!",
    poses: ["Così?", "E così?", "Il mio lato migliore!", "Prendi anche il sole!", "Sto sorridendo abbastanza?"],
    tooEarly: "Troppa luce! Aspetta che il sole scenda.",
    tooLate: "Ormai è buio… aspetta il prossimo tramonto!",
    noSun: "Il sole non è nell'inquadratura!",
    perfect: ["Foto perfetta!", "Che luce!", "Questa la incorniciamo!"],
    captions: ["Il mare, gli amici, le foto più belle.", "Quella luce dorata…", "Il tramonto più bello."],
    win: "La foto perfetta! Che tramonto ❤",
    shoot: "Scatta",
    next: "Avanti",
  },

  // Livello 14 — A teatro. "need" = secondi di testa appoggiata perché lo spettacolo finisca (senza appoggio si ferma).
  teatro: {
    need: 16,
    start: "Shhh… inizia lo spettacolo. Tieni la spalla sotto la sua testa: solo così lo spettacolo va avanti!",
    rest: "Ecco, così dorme beata 💕",
    slip: "Oh no, scivola! Sposta la spalla!",
    wake: ["Non stavo dormendo!", "Sono sveglissima!", "Stavo solo riposando gli occhi!", "Eh? Chi? Cosa? Bellissimo!"],
    end: "Mi sono persa qualcosa? Bellissimo spettacolo! 🎭",
  },

  // Livello 16 — Il cubo magico. Le composizioni: "moves" in notazione standard (R, R', R2…).
  cubo: {
    solved: "Ce l'ho fatta! Ho risolto il cubo! 🎉",
    take: "Tu: «Brava, Giadatina! Me lo presti un attimo?»",
    patterns: [
      { name: "Righe", moves: "R2 L2", wow: "Righe?! Ma come hai fatto?!" },
      { name: "Scacchiera", moves: "R2 L2 U2 D2 F2 B2", wow: "Una scacchiera! Sei un mago!" },
      { name: "Pois", moves: "R L' F B' U D' R L'", wow: "I pois!! È bellissimo. Rifallo!" },
    ],
    wrong: "Ops, quella no! Torno indietro.",
    help: "Fai scorrere il dito sul cubo seguendo la freccia. Trascina fuori dal cubo per ruotarlo.",
    turnTo: "Ruota il cubo: tocca alla faccia {c}",
    colorNames: { U: "fucsia", D: "rosa", F: "verde scuro", B: "verde acqua", R: "blu", L: "azzurra" },
    again: "Aspetta, lo risolvo io… ok, di nuovo fatto! 😅",
    nextButton: "Un'altra composizione →",
    win: "Io imparo a risolverlo, tu ci fai le opere d'arte ❤",
  },

  // Livello 12 — La corona d'alloro. "need" = foglie di alloro da mettere sulla corona.
  corona: {
    need: 10,
    start: "Alla tua laurea non avevamo la corona. Facciamola adesso, come piace a te! Trascina foglie e decorazioni sull'anello.",
    items: { alloro: "Alloro", ulivo: "Ulivo", agrifoglio: "Agrifoglio", bacche: "Bacche", fiocco: "Fiocco", stelline: "Stelline", pigna: "Pigna", stellalpina: "Stella alpina" },
    lines: {
      alloro: ["Alloro: il classico!", "Che profumo!", "Più alloro, più dottore."],
      ulivo: ["L'ulivo! Elegante.", "Pace e laurea ❤"],
      agrifoglio: ["Agrifoglio: corona natalizia!", "Natale e laurea insieme!"],
      bacche: ["Le bacche rosse! Che eleganza.", "Rosso e verde: perfetta."],
      fiocco: ["Un fiocco! Sembra un regalo.", "Che fiocco elegante!"],
      stelline: ["Stelline d'oro per il dottore ✨", "Brilla tutta!"],
      pigna: ["Una pigna! Molto montagna.", "Pigna approvata."],
      stellalpina: ["Una stella alpina, come in montagna!", "La stella alpina! Rarissima, come te."],
    },
    countLabel: "Decorazioni: {n}",
    readyButton: "È pronta! 🎓",
    enough: "Bellissima! Quando ti piace, premi «È pronta!»",
    full: "È già pienissima: togline qualcuna toccandola!",
    win: "Dottore! 🎓",
    winLine: "Ecco la corona che ti mancava ❤",
  },

  // Livello 17 — Arriva il Natale (via le decorazioni d'autunno, su quelle di Natale)
  addobbi: {
    start: "Via l'autunno, arriva il Natale! Tocca le decorazioni d'autunno per toglierle.",
    afterFirst: "Ora trascina quella di Natale al suo posto.",
    removed: ["Ciao autunno! 🍂", "Via, in scatola!", "Una in meno!", "Ciao ciao, foglioline!"],
    notEmpty: "Prima togli quella d'autunno!",
    wrongSpot: ["Lì? Mah… non ci sta bene.", "Mmh, non lì!", "Prova da un'altra parte."],
    placed: {
      window: "Le lucine alla finestra! ✨",
      door: "La corona sulla porta 🎄",
      pot: "La stella di Natale! Che bella.",
      shelf: "La palla di neve ❄",
      floor: "L'albero! 🎄",
      mat: "Anche lo zerbino di Natale!",
    },
    names: { window: "Lucine", door: "Corona di Natale", pot: "Stella di Natale", shelf: "Palla di neve", floor: "Albero di Natale", mat: "Zerbino di Natale" },
    win: "È arrivato il Natale… e fuori nevica! ❤",
    countLabel: "Addobbi {n}/{t}",
  },

  // Livello 18 — L'albero insieme. Si addobba a turno (lui, poi Giada), poi lui mette il puntale.
  albero: {
    start: "Facciamo l'albero insieme! Una decorazione tu, una io.",
    tapTree: "Ora tocca l'albero dove vuoi appenderla.",
    nice: ["Che bella lì!", "Ottima scelta!", "Mi piace!", "Perfetta!"],
    giadaTurn: ["Io metto questa! Ora tu.", "Questa la appendo io ❤", "Tocca a te!", "E una per me!"],
    myTurn: ["Aspetta, tocca a me!", "Un attimo, sto appendendo la mia!"],
    offTree: ["Sull'albero, non sul muro!", "Mmh, quella va sui rami!"],
    tooClose: ["Lì c'è già qualcosa!", "Troppo vicina, spostala un po'."],
    topper: "Manca solo il puntale… lo metti tu, in cima?",
    topWhere: "Il puntale va in cima!",
    win: "Il nostro albero! Guarda le lucine ❤",
    countLabel: "Decorazioni {n}/{t}",
    topLabel: "Il puntale!",
    names: { red: "Pallina rossa", gold: "Pallina dorata", blue: "Pallina azzurra", cane: "Bastoncino di zucchero", bow: "Fiocco", bell: "Campanella", topper: "Puntale" },
  },

  // Livello 15 — Le stelle di Ceresole.
  stelle: {
    start: "Nel cielo c'è una figura nascosta. Prendi le stelle cadenti 🌠",
    more: ["Un pezzo in più…", "Si vede qualcosa… 👀", "Ancora un po'…"],
    right: {
      heart: "Un cuore ❤",
      tree: "Un albero di Natale 🎄",
      snow: "Un fiocco di neve ❄",
    },
    next: ["Un'altra figura nel cielo…", "E adesso?"],
    allDone: "Il nostro Natale, scritto nel cielo ✨",
    roundLabel: "Costellazione {n}/{t}",
  },

  // Livello 1
  boop: {
    target: 10,
    reactions: ["boop!", "BOOP!", "b-boop?", "booop", "BOOP!!"],
  },

  // ---------------------------------------------------------------------
  //  PRESENTAZIONE — si vede solo la prima volta che apre il sito
  //  (per rivederla: aggiungi #/benvenuto all'indirizzo)
  // ---------------------------------------------------------------------
  welcome: {
    // prima schermata, prima di scegliere la lingua (puoi aggiungere altre righe sotto, più piccole)
    ready: [
      "Sei pronto a scoprire il progetto segreto?",
    ],
    tapHint: "tocca per continuare",   // piccolo invito in basso ("" per toglierlo)
    chooseLang: "Scegli la lingua",
    // lingue proposte; flag = it, gb, ru, es, fr, de, jp (per aggiungerne una: nuova voce qui + i testi in "slides" e "start")
    languages: [
      { code: "it", flag: "it", name: "Italiano" },
      { code: "ru", flag: "ru", name: "Русский" },
    ],
    // la presentazione: art = disegno (couple, games, memory, calendar, gift)
    slides: [
      { art: "couple",   text: { it: "Quest'anno abbiamo vissuto tante piccole avventure.",       ru: "В этом году у нас было столько маленьких приключений." } },
      { art: "games",    text: { it: "Le ho trasformate in {n} piccoli giochi.", ru: "Я превратила их в {n} маленьких игр." } },
      { art: "memory",   text: { it: "Ogni gioco vinto ti regala un ricordo.",                     ru: "Каждая выигранная игра дарит тебе воспоминание." } },
      { art: "calendar", text: { it: "È il nostro calendario dell'avvento: le caselle sono già tutte aperte, puoi giocarle quando vuoi e nell'ordine che vuoi!", ru: "Это наш адвент-календарь: все окошки уже открыты, играй когда хочешь и в любом порядке!" } },
    ],
    next: { it: "Avanti", ru: "Дальше" },
    start: { it: "Apri il calendario ✨", ru: "Открыть календарь ✨" },
    skip: { it: "salta", ru: "пропустить" },
  },

  // Messaggi generici
  ui: {
    play: "Gioca",
    replay: "Rigioca",
    next: "Avanti",
    back: "Mappa",
    locked: "Ancora chiuso! Finisci prima il livello precedente.",
    winTitle: "Bravo!",
    cardTitle: "Ricordo sbloccato",
    galleryTitle: "I nostri ricordi",
    continue: "Continua",
    resetProgress: "Ricomincia da capo",
  },


};
