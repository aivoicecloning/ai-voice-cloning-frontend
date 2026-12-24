# Een stem klonen met AI: stap voor stap

[English](../README.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Filipino](README.tl.md) · [Français](README.fr.md) · [Indonesia](README.id.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Melayu](README.ms.md) · **Nederlands** · [Norsk](README.no.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [Ελληνικά](README.el.md) · [Русский](README.ru.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [ລາວ](README.lo.md) · [မြန်မာ](README.my.md) · [ខ្មែរ](README.km.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · [中文](README.zh.md)

Een praktische gids voor het klonen van stemmen met AI: een stemopname maken, de tekst voorbereiden, het resultaat controleren, een tool kiezen en je aan de regels houden. Geschikt voor elke tool om stemmen te klonen.

Geschreven door de makers van [AI Voice Cloning](https://aivoicecloning.dev/nl), een opensourcedienst voor het klonen van stemmen. Wat alleen over onze dienst gaat, is als zodanig aangegeven.

**Inhoud:** [Kort antwoord](#kort-antwoord) · [Hoe werkt het klonen van stemmen met AI?](#hoe-werkt-het-klonen-van-stemmen-met-ai) · [Stap 1. Vraag toestemming](#stap-1-vraag-toestemming) · [Stap 2. Maak de stemopname](#stap-2-maak-de-stemopname) · [Stap 3. Bereid de tekst voor](#stap-3-bereid-de-tekst-voor) · [Stap 4. Genereer en controleer](#stap-4-genereer-en-controleer) · [Stap 5. Spreek een andere taal](#stap-5-spreek-een-andere-taal) · [Veelvoorkomende problemen en oplossingen](#veelvoorkomende-problemen-en-oplossingen) · [Zo kies je een tool om stemmen te klonen](#zo-kies-je-een-tool-om-stemmen-te-klonen) · [Vragen en antwoorden](#vragen-en-antwoorden)

## Kort antwoord

Wil je een stem klonen, neem dan 10 tot 30 seconden spraak van één persoon op in een stille kamer. Upload de opname naar een tool om stemmen te klonen, typ je tekst en laat die voorlezen. Kloon alleen je eigen stem of die van iemand die daarmee heeft ingestemd.

## Hoe werkt het klonen van stemmen met AI?

Een spraakmodel krijgt een stemopname en een tekst en leest die tekst voor met een vergelijkbare stem. Er zijn twee manieren:

| | Klonen met een korte stemopname | Trainen op een stem |
|---|---|---|
| Ook wel | Zero-shot, direct klonen | Finetuning, professioneel klonen |
| Benodigde opname | Enkele seconden | Meestal een half uur tot enkele uren |
| Klaar | Meteen | Na de training |
| Geschikt voor | De meeste taken, proefversies, veel stemmen | Eén veelgebruikte stem waarbij details tellen |

Deze gids gaat over de eerste manier.

## Stap 1. Vraag toestemming

- Voor je eigen stem heb je geen toestemming nodig. Voor die van een ander wel: vraag duidelijke toestemming, liefst schriftelijk.
- Spreek af waar en hoelang de stem wordt gebruikt en wat er gebeurt als de persoon zich bedenkt.
- Gebruik een kloon nooit om mensen te misleiden, je voor een ander uit te geven of stemherkenning te omzeilen.
- Vertel dat de stem synthetisch is als de wet of het platform dat eist. De regels verschillen per land.

## Stap 2. Maak de stemopname

De opname is belangrijker dan welke instelling ook. Het model kan naast de stem ook ruis, echo en de toon waarop je spreekt overnemen.

- [ ] Eén spreker, geen muziek, geen andere stemmen
- [ ] Een stille kamer met zachte meubels, geen keuken of leeg kantoor
- [ ] Steeds dezelfde afstand tot de microfoon
- [ ] 10 tot 30 seconden aaneengesloten spraak
- [ ] Spreek zoals je wilt dat de gekloonde stem klinkt. Wil je een rustige stem, spreek dan ook rustig tijdens de opname
- [ ] Geen oversturing: kraakt het geluid als je harder praat, ga dan verder van de microfoon zitten
- [ ] Hele zinnen, zonder afgekapt begin of einde

Een tekst om voor te lezen, met een mededeling, een opsomming en een vraag:

> Vanochtend liep ik naar de markt bij de rivier. De verkopers legden al appels, brood en bloemen klaar. Ken je dat gevoel wanneer een stad net wakker wordt? Ik kocht een koffie, ging op een bankje zitten en luisterde gewoon.

Heb je al een opname, knip er dan met [ffmpeg](https://ffmpeg.org) een fragment zonder storende geluiden uit. Deze opdracht begint na 5 seconden en slaat een fragment van 20 seconden op als mono-WAV-bestand:

```bash
ffmpeg -ss 5 -t 20 -i interview.mp3 -ac 1 sample.wav
```

Vraagt de tool om een transcriptie van de opname, typ dan precies wat er gezegd wordt. Bij veel modellen lijkt de gekloonde stem daardoor meer op het origineel.

## Stap 3. Bereid de tekst voor

- Schrijf getallen, datums en afkortingen voluit als de uitspraak telt: „vijfentwintig procent” en niet „25%”.
- Gebruik leestekens voor pauzes. Splits heel lange zinnen.
- Wordt een ongewone naam verkeerd gelezen, schrijf die dan zoals hij klinkt.
- Laat een lange tekst per alinea voorlezen. Bij een fout hoef je dan alleen die alinea opnieuw te laten voorlezen.

## Stap 4. Genereer en controleer

1. Begin met twee of drie zinnen, niet met de hele tekst.
2. Luister met een koptelefoon. Klinkt het als dezelfde persoon? Zijn alle woorden uitgesproken? Klopt de klemtoon?
3. Lijkt de stem niet op het origineel, gebruik dan een andere opname. Klopt de uitspraak niet, pas dan de tekst aan.
4. Genereer de rest en beluister de hele opname voordat je die publiceert. Spraakmodellen slaan soms woorden over of herhalen ze.

## Stap 5. Spreek een andere taal

Veel modellen kunnen ook andere talen spreken dan de taal van de opname. De tekst moet in de doeltaal staan. Vertaal hem zo nodig eerst zelf of laat de tool dat doen.

- Er kan een licht accent van de oorspronkelijke taal overblijven.
- Machinevertaling maakt fouten. Laat belangrijke teksten nakijken door een moedertaalspreker.
- De kwaliteit verschilt per taal. Test hoe de stem in jouw taal klinkt voordat je er een project op baseert.

## Veelvoorkomende problemen en oplossingen

| Probleem | Waarschijnlijke oorzaak | Wat te doen |
|---|---|---|
| De stem lijkt niet op het origineel | Te korte opname, veel achtergrondgeluid of een afwijkende spreekstijl | Neem 20 tot 30 seconden op zonder achtergrondgeluid en praat zoals je gewend bent |
| Ruis of echo in het resultaat | Zit al in de opname | Neem op in een stillere kamer met gestoffeerde meubels |
| Eentonige voordracht | Er wordt eentonig gesproken in de opname | Maak een nieuwe opname met meer intonatie |
| Overgeslagen of herhaalde woorden | Lange zinnen of alinea's | Maak ze korter en genereer dat stuk opnieuw |
| Getallen worden verkeerd gelezen | Cijfers en afkortingen | Schrijf ze voluit |
| De stem klinkt per fragment anders | Verschillende stemopnamen of modellen | Gebruik voor het hele project dezelfde stemopname en dezelfde tool |

## Zo kies je een tool om stemmen te klonen

Stel deze vragen over elke tool die je vergelijkt:

1. **Talen.** Ondersteunt de tool jouw taal en kun je een voorbeeld beluisteren?
2. **Stemopname.** Hoelang moet de opname zijn en is er training nodig?
3. **Privacy.** Wie krijgt de stemopname? Worden er modellen mee getraind? Kun je de opname verwijderen?
4. **Rechten.** Mag je het resultaat commercieel gebruiken?
5. **Prijs.** Heb je een abonnement nodig of betaal je per gebruik? Vervalt ongebruikt tegoed?
6. **Toestemming.** Vraagt de tool ernaar? Zo niet, dan is dat een slecht teken.
7. **Hosting.** Kun je hem zelf draaien als opnamen je servers niet mogen verlaten?

### Zo beantwoordt onze dienst deze vragen

[AI Voice Cloning](https://aivoicecloning.dev/nl) spreekt 30 talen, gebruikt stemopnamen van 5 tot 30 seconden en traint er geen modellen mee. Stemmen kun je altijd verwijderen. Een opname gaat alleen naar een partnerdienst als de gebruiker dat toestaat. Commercieel gebruik mag volgens de [voorwaarden](https://aivoicecloning.dev/nl/terms). Je betaalt per teken, met een abonnement of eenmalig, en een nieuw account krijgt 300 gratis tokens. De website en de backend zijn open source. De spraakengine zit er niet bij.

## Vragen en antwoorden

### Hoelang moet een stemopname zijn?

Voor klonen met een korte stemopname is 10 tot 30 seconden duidelijke spraak zonder ruis genoeg. Een korte, heldere opname is beter dan een lange met ruis.

### Kan ik gratis een stem klonen?

Ja. Open spraakmodellen draaien op je eigen computer, meestal met een goede videokaart, en veel onlinediensten hebben een gratis tegoed. Controleer de licentie van het model voordat je het commercieel gebruikt.

### Is het klonen van stemmen legaal?

Dat hangt af van het land en het gebruik. Het veiligst is om je eigen stem te klonen of die van iemand die toestemming heeft gegeven. Je voor een ander uitgeven of fraude plegen kan juridische gevolgen hebben. Deze gids is geen juridisch advies.

### Wat is het verschil met gewone tekst-naar-spraak?

Gewone tekst-naar-spraaksoftware gebruikt vooraf ingestelde stemmen. Met stemklonen kun je een tekst laten voorlezen met de stem van een bepaalde persoon.

### Waar is een gekloonde stem handig voor?

- [Luisterboeken](https://aivoicecloning.dev/nl/use-cases/audiobooks)
- [Klantenservice](https://aivoicecloning.dev/nl/use-cases/customer-support)
- [Video en games](https://aivoicecloning.dev/nl/use-cases/video-and-games)
- [Persoonlijke assistenten](https://aivoicecloning.dev/nl/use-cases/assistants)
- [Blogs en podcasts](https://aivoicecloning.dev/nl/use-cases/content-creators)
- [Reclame](https://aivoicecloning.dev/nl/use-cases/advertising)

## Correcties

Een fout gevonden of weet je een betere manier? Open een issue.
