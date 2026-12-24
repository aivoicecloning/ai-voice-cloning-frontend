# Klona en röst med AI: guide steg för steg

[English](../README.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Filipino](README.tl.md) · [Français](README.fr.md) · [Indonesia](README.id.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Melayu](README.ms.md) · [Nederlands](README.nl.md) · [Norsk](README.no.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Suomi](README.fi.md) · **Svenska** · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [Ελληνικά](README.el.md) · [Русский](README.ru.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [ລາວ](README.lo.md) · [မြန်မာ](README.my.md) · [ខ្មែរ](README.km.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · [中文](README.zh.md)

En praktisk guide till röstkloning med AI: spela in ett prov, förbered texten, kontrollera resultatet, välj ett verktyg och håll dig till reglerna. Den gäller för alla röstklonare.

Skriven av skaparna av [AI Voice Cloning](https://aivoicecloning.dev/sv), en röstkloningstjänst med öppen källkod. Det som bara gäller vår tjänst är markerat.

**Innehåll:** [Kort svar](#kort-svar) · [Hur fungerar röstkloning med AI?](#hur-fungerar-röstkloning-med-ai) · [Steg 1. Skaffa tillstånd](#steg-1-skaffa-tillstånd) · [Steg 2. Spela in röstprovet](#steg-2-spela-in-röstprovet) · [Steg 3. Förbered texten](#steg-3-förbered-texten) · [Steg 4. Generera och kontrollera](#steg-4-generera-och-kontrollera) · [Steg 5. Tala ett annat språk](#steg-5-tala-ett-annat-språk) · [Vanliga problem och lösningar](#vanliga-problem-och-lösningar) · [Så väljer du ett verktyg för röstkloning](#så-väljer-du-ett-verktyg-för-röstkloning) · [Frågor och svar](#frågor-och-svar)

## Kort svar

Om du vill klona en röst spelar du in 10 till 30 sekunders tal från en enda person i ett tyst rum. Ladda upp inspelningen till en röstklonare, skriv in en text och få den uppläst. Klona bara din egen röst eller någon annans röst med den personens samtycke.

## Hur fungerar röstkloning med AI?

En talmodell får ett röstprov och en text och läser upp texten med en liknande röst. Det finns två metoder:

| | Kloning från ett kort prov | Träning på en röst |
|---|---|---|
| Kallas även | Zero-shot, omedelbar kloning | Finjustering, professionell kloning |
| Inspelning som behövs | Några sekunder | Oftast från en halvtimme till flera timmar |
| Klar | Direkt | Efter träningen |
| Passar för | De flesta uppgifter, utkast, många röster | Återkommande användning av en och samma röst när små detaljer spelar roll |

Den här guiden handlar om den första metoden.

## Steg 1. Skaffa tillstånd

- Du behöver inget tillstånd för att klona din egen röst. För att klona någon annans röst behöver du ett tydligt samtycke, helst skriftligt.
- Kom överens om var och hur länge rösten används och vad som händer om personen ändrar sig.
- Använd aldrig en klon för att lura människor, utge dig för att vara någon annan eller ta dig förbi röstidentifiering.
- Berätta att rösten är syntetisk när lagen eller plattformen kräver det. Reglerna skiljer sig mellan länder.

## Steg 2. Spela in röstprovet

Röstprovet är viktigare än någon enskild inställning. Modellen kan återge både brus, eko och stämning tillsammans med rösten.

- [ ] En person, ingen musik, inga andra röster
- [ ] Ett tyst rum med mjuka möbler, inte ett kök eller ett tomt kontor
- [ ] Samma avstånd till mikrofonen hela tiden
- [ ] 10 till 30 sekunders sammanhängande tal
- [ ] Tala så som du vill att den klonade rösten ska låta. Vill du ha en lugn röst, tala lugnt även vid inspelningen
- [ ] Ingen överstyrning: om ljudet sprakar när du talar högt, flytta dig längre bort från mikrofonen
- [ ] Hela meningar där början och slutet inte är bortklippta

En text att läsa högt, med ett påstående, en uppräkning och en fråga:

> I morse gick jag till marknaden vid floden. Försäljarna höll redan på att lägga fram äpplen, bröd och blommor. Känner du igen känslan när en stad precis håller på att vakna? Jag köpte en kaffe, satte mig på en bänk och bara lyssnade.

Har du redan en inspelning kan du klippa ut ett avsnitt utan bakgrundsljud med [ffmpeg](https://ffmpeg.org). Kommandot börjar 5 sekunder in i inspelningen och sparar 20 sekunder som en WAV-fil i mono:

```bash
ffmpeg -ss 5 -t 20 -i interview.mp3 -ac 1 sample.wav
```

Om verktyget ber om en transkribering av röstprovet, skriv exakt vad som sägs. Med många modeller låter den klonade rösten då mer som originalet.

## Steg 3. Förbered texten

- Skriv tal, datum och förkortningar med ord när uttalet spelar roll: ”tjugofem procent”, inte ”25 %”.
- Använd skiljetecken för pauser. Dela upp mycket långa meningar.
- Läses ett ovanligt namn fel, skriv det som det låter.
- Låt verktyget läsa upp en lång text ett stycke i taget. Då behöver du bara göra om det berörda stycket om något blir fel.

## Steg 4. Generera och kontrollera

1. Börja med två eller tre meningar, inte hela texten.
2. Lyssna i hörlurar. Låter det som samma person? Är alla ord med? Är betoningen rätt?
3. Låter rösten inte som originalet, prova ett annat röstprov. Blir uppläsningen fel, ändra texten.
4. Generera resten och lyssna på allt innan du publicerar. Talmodeller hoppar ibland över ord eller upprepar dem.

## Steg 5. Tala ett annat språk

Många modeller kan tala andra språk än det som talas i röstprovet. Texten måste vara på målspråket. Översätt den vid behov själv först eller låt verktyget göra det.

- En lätt brytning från originalspråket kan finnas kvar.
- Maskinöversättning gör fel. Låt en modersmålstalare granska det som är viktigt.
- Kvaliteten varierar mellan olika språk, så testa hur rösten låter på ditt språk innan du planerar ett projekt.

## Vanliga problem och lösningar

| Problem | Trolig orsak | Vad du kan göra |
|---|---|---|
| Rösten låter inte som originalet | Kort, brusigt eller otypiskt röstprov | Spela in 20 till 30 sekunders tal utan bakgrundsljud och tala som du brukar |
| Brus eller eko i resultatet | Det finns i provet | Spela in i ett tystare rum med mjuka möbler |
| Platt uppläsning | Provet är platt | Spela in ett livligare prov |
| Ord saknas eller upprepas | Långa meningar eller stycken | Korta dem och generera den delen igen |
| Tal läses fel | Siffror och förkortningar | Skriv dem med ord |
| Rösten låter olika i olika avsnitt | Olika röstprov eller modeller | Använd samma röstprov och samma verktyg för hela projektet |

## Så väljer du ett verktyg för röstkloning

Ställ de här frågorna om varje verktyg du jämför:

1. **Språk.** Har verktyget stöd för ditt språk, och kan du lyssna på ett exempel?
2. **Prov.** Hur långt måste det vara, och krävs träning?
3. **Integritet.** Vem får röstprovet? Används det för att träna modeller? Kan du radera det?
4. **Rättigheter.** Får du använda resultatet kommersiellt?
5. **Pris.** Betalar du abonnemang eller per användning? Kan oanvända krediter förfalla?
6. **Samtycke.** Frågar verktyget efter det? Om inte är det ett dåligt tecken.
7. **Drift.** Kan du köra det själv om inspelningarna inte får lämna dina servrar?

### Så svarar vår tjänst

[AI Voice Cloning](https://aivoicecloning.dev/sv) talar 30 språk, använder röstprov på 5 till 30 sekunder och tränar inga modeller på dem. Röster kan raderas när som helst. Ett röstprov skickas till en partnertjänst bara om användaren tillåter det. [Villkoren](https://aivoicecloning.dev/sv/terms) tillåter kommersiell användning. Du betalar per tecken, med abonnemang eller som engångsköp, och ett nytt konto får 300 gratis tokens. Webbplatsen och backenden har öppen källkod. Talmotorn ingår inte.

## Frågor och svar

### Hur långt ska ett röstprov vara?

För kloning från ett kort prov räcker 10 till 30 sekunders rent tal. En kort, ren inspelning är bättre än en lång med brus.

### Kan jag klona en röst gratis?

Ja. Öppna talmodeller kan köras på din egen dator, oftast med ett bra grafikkort, och många onlinetjänster har en gratis kvot. Kontrollera modellens licens före kommersiell användning.

### Är röstkloning lagligt?

Det beror på landet och syftet. Det säkraste är att klona din egen röst eller en röst som du har fått tillstånd att klona. Bedrägeri och att utge sig för att vara någon annan kan få rättsliga följder. Den här guiden är inte juridisk rådgivning.

### Vad är skillnaden mellan röstkloning och vanlig talsyntes?

Vanlig talsyntes använder förinställda röster. Med röstkloning kan du få en text uppläst med en viss persons röst.

### Vad kan en klonad röst användas till?

- [Ljudböcker](https://aivoicecloning.dev/sv/use-cases/audiobooks)
- [Kundtjänst](https://aivoicecloning.dev/sv/use-cases/customer-support)
- [Video och spel](https://aivoicecloning.dev/sv/use-cases/video-and-games)
- [Personliga assistenter](https://aivoicecloning.dev/sv/use-cases/assistants)
- [Bloggar och poddar](https://aivoicecloning.dev/sv/use-cases/content-creators)
- [Reklam](https://aivoicecloning.dev/sv/use-cases/advertising)

## Rättelser

Har du hittat ett fel eller vet du ett bättre sätt? Öppna ett issue.
