# Stemmekloning med AI: klon en stemme trin for trin

[English](../README.md) · **Dansk** · [Deutsch](README.de.md) · [Español](README.es.md) · [Filipino](README.tl.md) · [Français](README.fr.md) · [Indonesia](README.id.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Melayu](README.ms.md) · [Nederlands](README.nl.md) · [Norsk](README.no.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [Ελληνικά](README.el.md) · [Русский](README.ru.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [ລາວ](README.lo.md) · [မြန်မာ](README.my.md) · [ខ្មែរ](README.km.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · [中文](README.zh.md)

En praktisk guide til stemmekloning med AI: optag en prøve, forbered teksten, tjek resultatet, vælg et værktøj, og hold dig inden for reglerne. Den gælder for enhver stemmekloner.

Skrevet af folkene bag [AI Voice Cloning](https://aivoicecloning.dev/da), en stemmekloningstjeneste med åben kildekode. Det, der kun gælder vores tjeneste, er markeret.

**Indhold:** [Kort svar](#kort-svar) · [Hvordan fungerer stemmekloning med AI?](#hvordan-fungerer-stemmekloning-med-ai) · [Trin 1. Få tilladelse](#trin-1-få-tilladelse) · [Trin 2. Optag stemmeprøven](#trin-2-optag-stemmeprøven) · [Trin 3. Forbered teksten](#trin-3-forbered-teksten) · [Trin 4. Generer og tjek](#trin-4-generer-og-tjek) · [Trin 5. Tal et andet sprog](#trin-5-tal-et-andet-sprog) · [Almindelige problemer og løsninger](#almindelige-problemer-og-løsninger) · [Sådan vælger du et værktøj til stemmekloning](#sådan-vælger-du-et-værktøj-til-stemmekloning) · [Spørgsmål og svar](#spørgsmål-og-svar)

## Kort svar

Vil du klone en stemme, så optag 10 til 30 sekunders tale fra én person i et stille rum. Upload optagelsen til en stemmekloner, skriv en tekst, og få den læst op. Klon kun din egen stemme eller stemmen fra en person, der har sagt ja.

## Hvordan fungerer stemmekloning med AI?

En talemodel får en stemmeprøve og en tekst og læser teksten op med en lignende stemme. Der er to metoder:

| | Kloning fra en kort prøve | Træning på en stemme |
|---|---|---|
| Kaldes også | Zero-shot, øjeblikkelig kloning | Finjustering, professionel kloning |
| Nødvendig optagelse | Nogle sekunder | Som regel fra en halv time til flere timer |
| Klar | Med det samme | Efter træningen |
| God til | De fleste opgaver, udkast, mange stemmer | Hyppig brug af én stemme, når små detaljer er vigtige |

Denne guide handler om den første metode.

## Trin 1. Få tilladelse

- Du behøver ikke tilladelse til at klone din egen stemme. Vil du klone en andens stemme, skal du have et klart samtykke, helst skriftligt.
- Aftal, hvor og hvor længe stemmen bruges, og hvad der sker, hvis personen skifter mening.
- Brug aldrig en klon til at narre folk, udgive dig for en anden eller omgå stemmegenkendelse.
- Fortæl, at stemmen er syntetisk, når loven eller platformen kræver det. Reglerne varierer fra land til land.

## Trin 2. Optag stemmeprøven

Stemmeprøven betyder mere end nogen enkelt indstilling. Modellen kan gengive både støj, ekko og stemning sammen med stemmen.

- [ ] Én person, ingen musik, ingen andre stemmer
- [ ] Et stille rum med bløde møbler, ikke et køkken eller et tomt kontor
- [ ] Samme afstand til mikrofonen hele tiden
- [ ] 10 til 30 sekunders sammenhængende tale
- [ ] Tal, som du vil have den klonede stemme til at lyde. Vil du have en rolig stemme, så tal roligt under optagelsen
- [ ] Ingen overstyring: Skratter lyden, når du taler højt, så gå længere væk fra mikrofonen
- [ ] Hele sætninger, hvor start og slutning ikke er klippet af

En tekst til højtlæsning med et udsagn, en opremsning og et spørgsmål:

> I morges gik jeg ned til markedet ved floden. Sælgerne var allerede ved at lægge æbler, brød og blomster frem. Kender du følelsen, når en by først lige er ved at vågne? Jeg købte en kaffe, satte mig på en bænk og lyttede bare.

Har du allerede en optagelse, så klip et uddrag uden baggrundsstøj ud med [ffmpeg](https://ffmpeg.org). Kommandoen starter 5 sekunder inde i optagelsen og gemmer 20 sekunder som en WAV-fil i mono:

```bash
ffmpeg -ss 5 -t 20 -i interview.mp3 -ac 1 sample.wav
```

Beder værktøjet om en transskription af stemmeprøven, så skriv præcis, hvad der bliver sagt. Med mange modeller lyder den klonede stemme så mere som originalen.

## Trin 3. Forbered teksten

- Skriv tal, datoer og forkortelser med ord, når udtalen betyder noget: »femogtyve procent« og ikke »25 %«.
- Brug tegnsætning til pauser. Del meget lange sætninger op.
- Bliver et usædvanligt navn læst forkert, så skriv det, som det lyder.
- Få en lang tekst læst op ét afsnit ad gangen. Så behøver du kun at lave det berørte afsnit om, hvis der er en fejl.

## Trin 4. Generer og tjek

1. Start med to eller tre sætninger, ikke hele teksten.
2. Lyt med hovedtelefoner. Lyder det som den samme person? Er alle ordene med? Ligger trykket rigtigt?
3. Er stemmen forkert, så skift prøven. Er oplæsningen forkert, så ret teksten.
4. Generer resten, og lyt til det hele, før du udgiver det. Talemodeller springer af og til ord over eller gentager dem.

## Trin 5. Tal et andet sprog

Mange modeller kan tale andre sprog end det, der tales i prøven. Teksten skal være på målsproget. Oversæt den om nødvendigt selv først, eller lad værktøjet gøre det.

- Der kan være en svag accent fra originalsproget tilbage.
- Maskinoversættelser kan indeholde fejl. Få en person med målsproget som modersmål til at gennemgå vigtige tekster.
- Kvaliteten varierer fra sprog til sprog, så test, hvordan stemmen lyder på dit sprog, før du planlægger et projekt.

## Almindelige problemer og løsninger

| Problem | Sandsynlig årsag | Hvad du kan gøre |
|---|---|---|
| Stemmen lyder ikke som originalen | Kort, støjfyldt eller utypisk stemmeprøve | Optag 20 til 30 sekunders tale uden baggrundsstøj, og tal, som du plejer |
| Støj eller ekko i resultatet | Det er i prøven | Optag i et mere stille rum med bløde møbler |
| Flad oplæsning | Prøven er flad | Optag en mere levende prøve |
| Ord mangler eller gentages | Lange sætninger eller afsnit | Gør dem kortere, og generer stykket igen |
| Tal læses forkert | Cifre og forkortelser | Skriv dem med ord |
| Stemmen lyder forskelligt fra afsnit til afsnit | Forskellige prøver eller modeller | Brug samme stemmeprøve og samme værktøj til hele projektet |

## Sådan vælger du et værktøj til stemmekloning

Stil disse spørgsmål om hvert værktøj, du sammenligner:

1. **Sprog.** Understøtter værktøjet dit sprog, og kan du høre et eksempel?
2. **Prøve.** Hvor lang skal den være, og kræves der træning?
3. **Privatliv.** Hvem får stemmeprøven? Bliver den brugt til at træne modeller? Kan du slette den?
4. **Rettigheder.** Må du bruge resultatet kommercielt?
5. **Pris.** Betaler du for et abonnement eller efter forbrug? Kan ubrugte kreditter udløbe?
6. **Samtykke.** Spørger værktøjet om det? Hvis ikke, er det et dårligt tegn.
7. **Hosting.** Kan du køre det selv, hvis optagelserne ikke må forlade dine servere?

### Sådan svarer vores tjeneste

[AI Voice Cloning](https://aivoicecloning.dev/da) taler 30 sprog, bruger stemmeprøver på 5 til 30 sekunder og træner ikke modeller på dem. Stemmer kan slettes når som helst. En stemmeprøve sendes kun til en partnertjeneste, hvis brugeren tillader det. [Vilkårene](https://aivoicecloning.dev/da/terms) tillader kommerciel brug. Du betaler pr. tegn, med abonnement eller som engangskøb, og en ny konto får 300 gratis tokens. Websitet og backenden har åben kildekode. Talemotoren er ikke med.

## Spørgsmål og svar

### Hvor lang skal en stemmeprøve være?

Til kloning fra en kort prøve er 10 til 30 sekunders ren tale nok. En kort, ren optagelse er bedre end en lang med støj.

### Kan jeg klone en stemme gratis?

Ja. Åbne talemodeller kan køre på din egen computer, som regel med et godt grafikkort, og mange onlinetjenester har en gratis kvote. Tjek modellens licens før kommerciel brug.

### Er stemmekloning lovligt?

Det afhænger af landet og formålet. Det sikreste er at klone din egen stemme eller en stemme, du har fået tilladelse til at klone. Bedrageri og det at udgive sig for en anden kan få juridiske konsekvenser. Denne guide er ikke juridisk rådgivning.

### Hvad er forskellen på stemmekloning og almindelig tekst til tale?

Almindelig tekst til tale bruger forudindstillede stemmer. Med stemmekloning kan du få teksten læst op med en bestemt persons stemme.

### Hvad kan en klonet stemme bruges til?

- [Lydbøger](https://aivoicecloning.dev/da/use-cases/audiobooks)
- [Kundeservice](https://aivoicecloning.dev/da/use-cases/customer-support)
- [Video og spil](https://aivoicecloning.dev/da/use-cases/video-and-games)
- [Personlige assistenter](https://aivoicecloning.dev/da/use-cases/assistants)
- [Blogs og podcasts](https://aivoicecloning.dev/da/use-cases/content-creators)
- [Reklamer](https://aivoicecloning.dev/da/use-cases/advertising)

## Rettelser

Har du fundet en fejl, eller kender du en bedre måde? Opret et issue.
