# Stemmekloning med KI (AI): klon en stemme steg for steg

[English](../README.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Filipino](README.tl.md) · [Français](README.fr.md) · [Indonesia](README.id.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Melayu](README.ms.md) · [Nederlands](README.nl.md) · **Norsk** · [Polski](README.pl.md) · [Português](README.pt.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [Ελληνικά](README.el.md) · [Русский](README.ru.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [ລາວ](README.lo.md) · [မြန်မာ](README.my.md) · [ខ្មែរ](README.km.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · [中文](README.zh.md)

En praktisk guide til stemmekloning med KI: ta opp en prøve, gjør teksten klar, kontroller resultatet, velg et verktøy og hold deg innenfor reglene. Den gjelder for alle stemmeklonere.

Skrevet av folkene bak [AI Voice Cloning](https://aivoicecloning.dev/no), en stemmekloningstjeneste med åpen kildekode. Det som bare gjelder vår tjeneste, er merket.

**Innhold:** [Kort svar](#kort-svar) · [Hvordan fungerer stemmekloning med KI?](#hvordan-fungerer-stemmekloning-med-ki) · [Steg 1. Få tillatelse](#steg-1-få-tillatelse) · [Steg 2. Ta opp stemmeprøven](#steg-2-ta-opp-stemmeprøven) · [Steg 3. Gjør teksten klar](#steg-3-gjør-teksten-klar) · [Steg 4. Generer og kontroller](#steg-4-generer-og-kontroller) · [Steg 5. Snakk et annet språk](#steg-5-snakk-et-annet-språk) · [Vanlige problemer og løsninger](#vanlige-problemer-og-løsninger) · [Slik velger du et verktøy for stemmekloning](#slik-velger-du-et-verktøy-for-stemmekloning) · [Spørsmål og svar](#spørsmål-og-svar)

## Kort svar

Vil du klone en stemme, kan du ta opp 10 til 30 sekunders tale fra én person i et stille rom. Last opp opptaket til en stemmekloner, skriv inn en tekst og få den lest opp. Klon bare din egen stemme eller stemmen til en person som har sagt ja.

## Hvordan fungerer stemmekloning med KI?

En talemodell får en stemmeprøve og en tekst og leser opp teksten med en lignende stemme. Det finnes to metoder:

| | Kloning fra en kort prøve | Trening på en stemme |
|---|---|---|
| Kalles også | Zero-shot, umiddelbar kloning | Finjustering, profesjonell kloning |
| Nødvendig opptak | Noen sekunder | Vanligvis fra en halvtime til flere timer |
| Klar | Med en gang | Etter treningen |
| Passer til | De fleste oppgaver, utkast, mange stemmer | Hyppig bruk av én stemme når små detaljer er viktige |

Denne guiden handler om den første metoden.

## Steg 1. Få tillatelse

- Du trenger ikke tillatelse til å klone din egen stemme. Skal du klone en annens stemme, trenger du et tydelig samtykke, helst skriftlig.
- Avtal hvor og hvor lenge stemmen skal brukes, og hva som skjer hvis personen ombestemmer seg.
- Bruk aldri en klon til å lure folk, utgi deg for en annen eller omgå stemmebasert identitetskontroll.
- Fortell at stemmen er syntetisk når loven eller plattformen krever det. Reglene varierer fra land til land.

## Steg 2. Ta opp stemmeprøven

Stemmeprøven betyr mer enn noen enkeltinnstilling. Modellen kan gjengi både støy, ekko og stemning sammen med stemmen.

- [ ] Én person, ingen musikk, ingen andre stemmer
- [ ] Et stille rom med myke møbler, ikke et kjøkken eller et tomt kontor
- [ ] Samme avstand til mikrofonen hele tiden
- [ ] 10 til 30 sekunder sammenhengende tale
- [ ] Snakk slik du vil at den klonede stemmen skal høres ut. Vil du ha en rolig stemme, så snakk rolig under opptaket
- [ ] Ingen overstyring: Hvis lyden spraker når du snakker høyt, bør du gå lenger unna mikrofonen
- [ ] Hele setninger der start og slutt ikke er klippet bort

En tekst til høytlesing med en fortellende setning, en oppramsing og et spørsmål:

> I morges gikk jeg til markedet ved elva. Selgerne holdt allerede på å legge fram epler, brød og blomster. Kjenner du den følelsen når en by så vidt holder på å våkne? Jeg kjøpte en kaffe, satte meg på en benk og bare lyttet.

Har du allerede et opptak, kan du klippe ut et utdrag uten bakgrunnsstøy med [ffmpeg](https://ffmpeg.org). Kommandoen starter 5 sekunder inn i opptaket og lagrer 20 sekunder som en WAV-fil i mono:

```bash
ffmpeg -ss 5 -t 20 -i interview.mp3 -ac 1 sample.wav
```

Ber verktøyet om en transkripsjon av stemmeprøven, skriver du nøyaktig det som blir sagt. Med mange modeller blir den klonede stemmen da mer lik originalen.

## Steg 3. Gjør teksten klar

- Skriv tall, datoer og forkortelser med ord når uttalen betyr noe: «tjuefem prosent», ikke «25 %».
- Bruk tegnsetting til pauser. Del opp svært lange setninger.
- Blir et uvanlig navn lest feil, skriv det slik det høres ut.
- Få lange tekster lest opp ett avsnitt om gangen. Da trenger du bare å lage det aktuelle avsnittet på nytt hvis noe blir feil.

## Steg 4. Generer og kontroller

1. Start med to eller tre setninger, ikke hele teksten.
2. Lytt med hodetelefoner. Høres det ut som samme person? Er alle ordene med? Ligger trykket riktig?
3. Ligner ikke stemmen på originalen, så bruk en annen stemmeprøve. Er det feil i opplesingen, så endre teksten.
4. Generer resten og hør gjennom alt før du publiserer. Talemodeller hopper noen ganger over ord eller gjentar dem.

## Steg 5. Snakk et annet språk

Mange modeller kan snakke andre språk enn det du hører i stemmeprøven. Teksten må være på målspråket. Oversett den ved behov selv først, eller la verktøyet gjøre det.

- En svak aksent fra originalspråket kan henge igjen.
- Maskinoversettelser kan inneholde feil. La noen som har målspråket som morsmål, gå gjennom viktige tekster.
- Kvaliteten varierer fra språk til språk, så test hvordan stemmen høres ut på ditt språk før du planlegger et prosjekt.

## Vanlige problemer og løsninger

| Problem | Sannsynlig årsak | Hva du kan gjøre |
|---|---|---|
| Stemmen høres ikke ut som originalen | Kort, støyfull eller utypisk stemmeprøve | Ta opp 20 til 30 sekunders tale uten bakgrunnsstøy, og snakk slik du pleier |
| Støy eller ekko i resultatet | Det er i prøven | Ta opp i et stillere rom med myke møbler |
| Flat opplesing | Prøven er flat | Ta opp en mer levende prøve |
| Ord mangler eller gjentas | Lange setninger eller avsnitt | Gjør dem kortere og generer den delen på nytt |
| Tall leses feil | Sifre og forkortelser | Skriv dem med ord |
| Stemmen høres forskjellig ut fra avsnitt til avsnitt | Ulike prøver eller modeller | Bruk samme stemmeprøve og samme verktøy i hele prosjektet |

## Slik velger du et verktøy for stemmekloning

Still disse spørsmålene om hvert verktøy du sammenligner:

1. **Språk.** Støtter verktøyet språket ditt, og kan du høre et eksempel?
2. **Prøve.** Hvor lang må den være, og kreves det trening?
3. **Personvern.** Hvem får stemmeprøven? Brukes den til å trene modeller? Kan du slette den?
4. **Rettigheter.** Kan du bruke resultatet kommersielt?
5. **Pris.** Betaler du for et abonnement eller etter bruk? Kan ubrukte kreditter utløpe?
6. **Samtykke.** Spør verktøyet om det? Hvis ikke, er det et dårlig tegn.
7. **Drift.** Kan du kjøre det selv hvis opptakene ikke skal forlate serverne dine?

### Slik svarer tjenesten vår

[AI Voice Cloning](https://aivoicecloning.dev/no) snakker 30 språk, bruker stemmeprøver på 5 til 30 sekunder og trener ikke modeller på dem. Stemmer kan slettes når som helst. En stemmeprøve sendes bare til en partnertjeneste hvis brukeren tillater det. [Vilkårene](https://aivoicecloning.dev/no/terms) tillater kommersiell bruk. Du betaler per tegn, med abonnement eller som engangskjøp, og en ny konto får 300 gratis tokens. Nettstedet og backenden har åpen kildekode. Talemotoren følger ikke med.

## Spørsmål og svar

### Hvor lang bør en stemmeprøve være?

Til kloning fra en kort prøve holder det med 10 til 30 sekunder ren tale. Et kort, rent opptak er bedre enn et langt med støy.

### Kan jeg klone en stemme gratis?

Ja. Åpne talemodeller kan kjøres på din egen datamaskin, som regel med et godt skjermkort, og mange nettjenester har en gratis kvote. Sjekk lisensen til modellen før kommersiell bruk.

### Er stemmekloning lovlig?

Det avhenger av landet og formålet. Det tryggeste er å klone din egen stemme eller en stemme du har fått tillatelse til å klone. Svindel og det å utgi seg for en annen kan få rettslige følger. Denne guiden er ikke juridisk rådgivning.

### Hva er forskjellen på stemmekloning og vanlig tekst til tale?

Vanlig tekst til tale bruker forhåndsinnstilte stemmer. Med stemmekloning kan du få teksten lest opp med stemmen til en bestemt person.

### Hva kan en klonet stemme brukes til?

- [Lydbøker](https://aivoicecloning.dev/no/use-cases/audiobooks)
- [Kundestøtte](https://aivoicecloning.dev/no/use-cases/customer-support)
- [Video og spill](https://aivoicecloning.dev/no/use-cases/video-and-games)
- [Personlige assistenter](https://aivoicecloning.dev/no/use-cases/assistants)
- [Blogger og podkaster](https://aivoicecloning.dev/no/use-cases/content-creators)
- [Reklame](https://aivoicecloning.dev/no/use-cases/advertising)

## Rettelser

Har du funnet en feil, eller vet du om en bedre måte? Opprett en sak.
