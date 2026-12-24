# Come clonare una voce con l'IA: guida passo passo

[English](../README.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Filipino](README.tl.md) · [Français](README.fr.md) · [Indonesia](README.id.md) · **Italiano** · [Kiswahili](README.sw.md) · [Melayu](README.ms.md) · [Nederlands](README.nl.md) · [Norsk](README.no.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [Ελληνικά](README.el.md) · [Русский](README.ru.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [ລາວ](README.lo.md) · [မြန်မာ](README.my.md) · [ខ្មែរ](README.km.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · [中文](README.zh.md)

Una guida pratica alla clonazione vocale con l'IA: come registrare un campione, preparare il testo, controllare il risultato, scegliere uno strumento e rispettare le regole. Vale per qualsiasi clonatore di voce.

Scritta dai creatori di [AI Voice Cloning](https://aivoicecloning.dev/it), un servizio di clonazione vocale open source. Segnaliamo i consigli che valgono solo per il nostro servizio.

**Indice:** [Risposta breve](#risposta-breve) · [Come funziona la clonazione vocale con l'IA?](#come-funziona-la-clonazione-vocale-con-lia) · [Passo 1. Ottieni il permesso](#passo-1-ottieni-il-permesso) · [Passo 2. Registra il campione di voce](#passo-2-registra-il-campione-di-voce) · [Passo 3. Prepara il testo](#passo-3-prepara-il-testo) · [Passo 4. Genera e controlla](#passo-4-genera-e-controlla) · [Passo 5. Parla un'altra lingua](#passo-5-parla-unaltra-lingua) · [Problemi comuni e soluzioni](#problemi-comuni-e-soluzioni) · [Come scegliere uno strumento di clonazione vocale](#come-scegliere-uno-strumento-di-clonazione-vocale) · [Domande frequenti](#domande-frequenti)

## Risposta breve

Per clonare una voce, registra da 10 a 30 secondi di parlato di una sola persona in una stanza silenziosa, carica la registrazione in un generatore di voce clonata, scrivi un testo e genera l'audio. Clona solo la tua voce o quella di chi ha dato il consenso.

## Come funziona la clonazione vocale con l'IA?

Un modello vocale riceve un campione di voce e un testo, e restituisce quel testo letto con una voce simile. Ci sono due approcci:

| | Clonazione da un campione breve | Addestramento su una voce |
|---|---|---|
| Altri nomi | Zero-shot, clonazione istantanea | Fine-tuning, clonazione professionale |
| Registrazione necessaria | Pochi secondi | Di solito da mezz'ora a diverse ore |
| Quando è pronta | Subito | Dopo l'addestramento |
| Ideale per | La maggior parte delle attività, le bozze e i progetti con molte voci | Usare spesso la stessa voce quando contano le sfumature |

Questa guida riguarda il primo approccio.

## Passo 1. Ottieni il permesso

- Per la tua voce non serve alcun permesso. Per quella di un'altra persona ottieni un consenso chiaro, meglio se scritto.
- Concorda con la persona dove e per quanto tempo verrà usata la sua voce e cosa fare se cambia idea.
- Non usare mai un clone per ingannare qualcuno, spacciarti per un'altra persona o aggirare un sistema di autenticazione vocale.
- Avvisa che la voce è sintetica quando lo richiedono la legge o la piattaforma. Le regole cambiano da Paese a Paese.

## Passo 2. Registra il campione di voce

Il campione conta più di qualsiasi impostazione: insieme alla voce, il modello può riprodurre il rumore, l'eco e il tono.

- [ ] Una sola persona, senza musica né altre voci
- [ ] Una stanza silenziosa con mobili imbottiti, non una cucina o un ufficio vuoto
- [ ] Sempre la stessa distanza dal microfono
- [ ] Da 10 a 30 secondi di parlato continuo
- [ ] Il tono che vuoi ottenere: se parli con calma nel campione, anche la voce clonata avrà un tono calmo
- [ ] Niente saturazione: se il suono gracchia quando alzi la voce, allontanati dal microfono
- [ ] Frasi intere, senza tagliare l'inizio o la fine

Un testo da leggere ad alta voce, con un racconto, un elenco e una domanda:

> Stamattina sono andato a piedi al mercato vicino al fiume. I venditori stavano già sistemando mele, pane e fiori. Conosci quella sensazione di quando una città si sta appena svegliando? Ho preso un caffè, mi sono seduto su una panchina e ho semplicemente ascoltato.

Se hai già una registrazione, ritagliane una parte pulita con [ffmpeg](https://ffmpeg.org). Questo comando estrae 20 secondi a partire da 00:05 e salva il brano in formato WAV mono:

```bash
ffmpeg -ss 5 -t 20 -i interview.mp3 -ac 1 sample.wav
```

Se lo strumento chiede la trascrizione del campione, scrivi le parole esatte: con molti modelli la copia risulta più fedele.

## Passo 3. Prepara il testo

- Scrivi in lettere numeri, date e abbreviazioni quando conta come si leggono: «venticinque per cento», non «25%».
- Usa la punteggiatura per le pause. Dividi le frasi molto lunghe.
- Se un nome insolito viene letto male, scrivilo come si pronuncia.
- Genera i testi lunghi un paragrafo alla volta. Così, in caso di errore, dovrai rifare solo quel paragrafo.

## Passo 4. Genera e controlla

1. Comincia con due o tre frasi, non con tutto il testo.
2. Ascolta in cuffia. Sembra la stessa persona? Ci sono tutte le parole? Gli accenti cadono sulle sillabe giuste?
3. Se la voce non va, cambia il campione. Se la lettura non va, cambia il testo.
4. Genera il resto e ascoltalo tutto prima di pubblicarlo. A volte i modelli saltano o ripetono parole.

## Passo 5. Parla un'altra lingua

Molti modelli sanno parlare una lingua che non c'è nel campione. Il testo deve essere nella lingua di destinazione, quindi prima lo traduci tu o lo traduce lo strumento.

- Può restare un leggero accento della lingua originale.
- La traduzione automatica sbaglia. Fai controllare i testi importanti a un madrelingua.
- La qualità varia da lingua a lingua: prova la tua prima di pianificare un progetto.

## Problemi comuni e soluzioni

| Problema | Causa probabile | Cosa fare |
|---|---|---|
| La voce non somiglia all'originale | Campione breve, rumoroso o poco rappresentativo | Registra da 20 a 30 secondi senza rumori di fondo, parlando come al solito |
| Fruscio o eco nel risultato | Sono già nel campione | Registra in una stanza più silenziosa e con mobili imbottiti |
| Lettura piatta | Il campione è piatto | Registra un campione più vivace |
| Parole saltate o ripetute | Frasi o paragrafi lunghi | Accorciali e rigenera quella parte |
| Numeri letti male | Cifre e abbreviazioni | Scrivili in lettere |
| La voce cambia tra le parti | Campioni o modelli diversi | Usa un solo campione e un solo strumento per tutto il progetto |

## Come scegliere uno strumento di clonazione vocale

Fai queste domande su ogni strumento che confronti:

1. **Lingue.** Supporta la tua lingua? Puoi ascoltare un esempio?
2. **Campione.** Quanto deve durare? È necessario addestrare il modello?
3. **Privacy.** Chi riceve il campione? Viene usato per addestrare i modelli? Puoi eliminarlo?
4. **Diritti.** Puoi usare il risultato a fini commerciali?
5. **Prezzo.** Si paga in abbonamento o a consumo? Il credito residuo scade?
6. **Consenso.** Lo strumento lo chiede? Se non lo fa, è un brutto segno.
7. **Hosting.** Puoi installarlo da te se le registrazioni non devono lasciare i tuoi server?

### Come risponde il nostro servizio

[AI Voice Cloning](https://aivoicecloning.dev/it) parla 30 lingue, accetta campioni vocali da 5 a 30 secondi e non li usa per addestrare modelli. Puoi eliminare una voce in qualsiasi momento. Il campione viene inviato a un servizio vocale partner solo se l'utente lo autorizza. I [termini](https://aivoicecloning.dev/it/terms) consentono l'uso commerciale. Si paga a carattere, con abbonamento o una volta sola, e ogni nuovo account riceve 300 token gratuiti. Il sito e il backend sono open source. Il motore vocale non è incluso.

## Domande frequenti

### Quanto deve durare un campione di voce?

Per clonare da un campione breve bastano da 10 a 30 secondi di parlato pulito. Una registrazione breve e pulita è meglio di una lunga e rumorosa.

### Si può clonare una voce gratis?

Sì. I modelli aperti funzionano sul tuo computer, di solito con una buona scheda grafica, e molti servizi online offrono una quota gratuita. Controlla la licenza del modello prima dell'uso commerciale.

### È legale clonare una voce?

Dipende dal Paese e dall'uso. La scelta più prudente è clonare la propria voce o quella di chi ha dato il consenso. Spacciarsi per un'altra persona o commettere una frode può avere conseguenze legali. Questa guida non sostituisce una consulenza legale.

### Che differenza c'è con la normale sintesi vocale?

La sintesi vocale tradizionale legge il testo con voci predefinite. La clonazione permette di leggerlo con la voce di una persona specifica.

### A cosa serve una voce clonata?

- [Audiolibri](https://aivoicecloning.dev/it/use-cases/audiobooks)
- [Assistenza clienti](https://aivoicecloning.dev/it/use-cases/customer-support)
- [Video e giochi](https://aivoicecloning.dev/it/use-cases/video-and-games)
- [Assistenti personali](https://aivoicecloning.dev/it/use-cases/assistants)
- [Blog e podcast](https://aivoicecloning.dev/it/use-cases/content-creators)
- [Pubblicità](https://aivoicecloning.dev/it/use-cases/advertising)

## Correzioni

Hai trovato un errore o conosci un modo migliore? Apri una issue.
