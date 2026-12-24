# Äänen kloonaus tekoälyllä: opas vaihe vaiheelta

[English](../README.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Filipino](README.tl.md) · [Français](README.fr.md) · [Indonesia](README.id.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Melayu](README.ms.md) · [Nederlands](README.nl.md) · [Norsk](README.no.md) · [Polski](README.pl.md) · [Português](README.pt.md) · **Suomi** · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [Ελληνικά](README.el.md) · [Русский](README.ru.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [ລາວ](README.lo.md) · [မြန်မာ](README.my.md) · [ខ្មែរ](README.km.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · [中文](README.zh.md)

Käytännön opas äänen kloonaukseen tekoälyllä: näytteen äänitys, tekstin valmistelu, tuloksen tarkistus, työkalun valinta ja säännöt. Ohjeet pätevät työkalusta riippumatta.

[AI Voice Cloning](https://aivoicecloning.dev/fi) on avoimen lähdekoodin palvelu äänen kloonaukseen. Sen tekijät ovat kirjoittaneet tämän oppaan. Vain omaa palveluamme koskevat ohjeet on merkitty erikseen.

**Sisältö:** [Lyhyt vastaus](#lyhyt-vastaus) · [Miten äänen kloonaus tekoälyllä toimii?](#miten-äänen-kloonaus-tekoälyllä-toimii) · [Vaihe 1. Hanki lupa](#vaihe-1-hanki-lupa) · [Vaihe 2. Äänitä ääninäyte](#vaihe-2-äänitä-ääninäyte) · [Vaihe 3. Valmistele teksti](#vaihe-3-valmistele-teksti) · [Vaihe 4. Luo puhe ja tarkista se](#vaihe-4-luo-puhe-ja-tarkista-se) · [Vaihe 5. Puhu toista kieltä](#vaihe-5-puhu-toista-kieltä) · [Yleisiä ongelmia ja ratkaisuja](#yleisiä-ongelmia-ja-ratkaisuja) · [Miten valita äänen kloonaustyökalu](#miten-valita-äänen-kloonaustyökalu) · [Kysymyksiä ja vastauksia](#kysymyksiä-ja-vastauksia)

## Lyhyt vastaus

Kun haluat kloonata äänen, äänitä 10–30 sekuntia yhden ihmisen puhetta hiljaisessa huoneessa, lataa äänite kloonauspalveluun, kirjoita teksti ja luo puhe. Kloonaa vain oma äänesi tai sellaisen ihmisen ääni, joka on antanut siihen luvan.

## Miten äänen kloonaus tekoälyllä toimii?

Puhemalli saa ääninäytteen ja tekstin ja lukee tekstin samankaltaisella äänellä. Tapoja on kaksi:

| | Kloonaus lyhyestä näytteestä | Mallin kouluttaminen yhden puhujan äänitteillä |
|---|---|---|
| Muita nimiä | Zero-shot, pikakloonaus | Hienosäätö, ammattitason kloonaus |
| Tarvittava äänite | Sekunteja | Yleensä kymmenistä minuuteista tunteihin |
| Valmis | Heti | Koulutuksen jälkeen |
| Sopii | Useimpiin tehtäviin, luonnoksiin, moniin ääniin | Yhden äänen toistuvaan käyttöön, kun pienilläkin yksityiskohdilla on väliä |

Tämä opas käsittelee ensimmäistä tapaa.

## Vaihe 1. Hanki lupa

- Oman äänesi kloonaamiseen et tarvitse lupaa. Jos kloonaat toisen ihmisen äänen, hanki häneltä selkeä suostumus, mieluiten kirjallisesti.
- Sopikaa, missä ja kuinka kauan ääntä käytetään ja mitä tapahtuu, jos hän muuttaa mielensä.
- Älä koskaan käytä kloonia ihmisten huijaamiseen, toisena esiintymiseen tai äänitunnistuksen ohittamiseen.
- Kerro, että ääni on synteettinen, kun laki tai alusta vaatii sitä. Säännöt vaihtelevat maittain.

## Vaihe 2. Äänitä ääninäyte

Näyte on tärkeämpi kuin mikään asetus: malli voi kopioida äänen mukana myös kohinan, kaiun ja tunnelman.

- [ ] Yksi puhuja, ei musiikkia eikä muita ääniä
- [ ] Hiljainen huone, jossa on pehmeitä huonekaluja, ei keittiö tai tyhjä toimisto
- [ ] Koko ajan sama etäisyys mikrofoniin
- [ ] 10–30 sekuntia yhtäjaksoista puhetta
- [ ] Puhu näytteessä niin kuin haluat kloonatun äänen puhuvan. Rauhallinen puhetapa tuottaa rauhallisen lopputuloksen
- [ ] Ei säröä: jos ääni rätisee, kun puhut kovempaa, siirry kauemmas mikrofonista
- [ ] Kokonaisia virkkeitä, joiden alkua ja loppua ei ole leikattu pois

Ääneen luettava teksti, jossa on väitelause, luettelo ja kysymys:

> Tänä aamuna kävelin joen rannalla olevalle torille. Myyjät asettelivat jo esille omenoita, leipää ja kukkia. Tiedätkö sen tunteen, kun kaupunki on vasta heräämässä? Ostin kahvin, istuin penkille ja vain kuuntelin.

Jos sinulla on jo äänite, leikkaa siitä puhdas kohta [ffmpeg](https://ffmpeg.org)-ohjelmalla. Tämä komento poimii 20 sekunnin jakson kohdasta 00:05 alkaen ja tallentaa sen mono-WAV-tiedostoksi:

```bash
ffmpeg -ss 5 -t 20 -i interview.mp3 -ac 1 sample.wav
```

Jos työkalu pyytää näytteen litterointia, kirjoita puhe sanasta sanaan. Näin moni malli jäljittelee ääntä tarkemmin.

## Vaihe 3. Valmistele teksti

- Kirjoita luvut, päivämäärät ja lyhenteet sanoina, kun lukutavalla on väliä: ”kaksikymmentäviisi prosenttia” eikä ”25 %”.
- Merkitse tauot välimerkeillä. Jaa hyvin pitkät virkkeet.
- Jos harvinainen nimi luetaan väärin, kirjoita se ääntämyksen mukaan.
- Jaa pitkä teksti kappaleisiin ja luo puhe kappale kerrallaan. Jos jokin menee pieleen, riittää, että teet yhden kappaleen uudelleen.

## Vaihe 4. Luo puhe ja tarkista se

1. Aloita kahdella tai kolmella virkkeellä, älä koko tekstillä.
2. Kuuntele kuulokkeilla. Kuulostaako puhuja samalta? Ovatko kaikki sanat mukana? Ovatko painotukset kohdallaan?
3. Jos ääni on väärä, vaihda näyte. Jos lukutapa on väärä, muuta tekstiä.
4. Luo loput ja kuuntele kaikki ennen julkaisua. Puhemallit jättävät joskus sanoja väliin tai toistavat niitä.

## Vaihe 5. Puhu toista kieltä

Monet mallit osaavat puhua muutakin kieltä kuin näytteessä kuultavaa. Tekstin on oltava kohdekielellä, joten käännä se ensin itse tai anna työkalun kääntää se.

- Puheessa voi vielä kuulua hieman alkuperäisen puhujan aksenttia.
- Konekäännöksissä voi olla virheitä. Tarkistuta tärkeät tekstit henkilöllä, joka puhuu kohdekieltä äidinkielenään.
- Laatu vaihtelee kielittäin, joten testaa työkalua omalla kielelläsi ennen kuin suunnittelet projektin sen varaan.

## Yleisiä ongelmia ja ratkaisuja

| Ongelma | Todennäköinen syy | Mitä tehdä |
|---|---|---|
| Ääni ei kuulosta alkuperäiseltä | Lyhyt, kohiseva tai epätyypillinen näyte | Äänitä 20–30 sekuntia puhdasta puhetta. Puhu kuten yleensä |
| Kohinaa tai kaikua tuloksessa | Ne ovat jo näytteessä | Äänitä hiljaisemmassa huoneessa, jossa on pehmeitä huonekaluja |
| Yksitoikkoinen, eloton luenta | Näytteen puhe on monotonista | Äänitä eloisampi näyte |
| Sanoja puuttuu tai toistuu | Pitkät virkkeet tai kappaleet | Lyhennä niitä ja luo kohta uudelleen |
| Luvut luetaan väärin | Numerot ja lyhenteet | Kirjoita ne sanoina |
| Ääni vaihtuu osien välillä | Eri näytteitä tai malleja | Käytä yhtä näytettä ja yhtä työkalua koko projektissa |

## Miten valita äänen kloonaustyökalu

Selvitä jokaisesta vertailemastasi työkalusta seuraavat asiat:

1. **Kielet.** Puhuuko se sinun kieltäsi, ja voitko kuunnella esimerkin?
2. **Näyte.** Kuinka pitkä sen on oltava, ja pitääkö malli kouluttaa?
3. **Yksityisyys.** Kuka saa näytteen, koulutetaanko sillä malleja, voitko poistaa sen?
4. **Oikeudet.** Saatko käyttää tulosta kaupallisesti?
5. **Hinta.** Maksatko tilauksesta vai käytön mukaan? Vanheneeko käyttämätön saldo?
6. **Suostumus.** Kysyykö työkalu sitä? Jos ei, se on huono merkki.
7. **Ylläpito.** Voitko ajaa sitä itse, jos äänitteet eivät saa poistua palvelimiltasi?

### Näin palvelumme vastaa

[AI Voice Cloning](https://aivoicecloning.dev/fi) puhuu 30 kieltä, käyttää näytteestä 5–30 sekuntia eikä kouluta sillä malleja. Äänen voi poistaa milloin tahansa. Näyte lähetetään kumppanipalveluun vain käyttäjän luvalla. [Ehdot](https://aivoicecloning.dev/fi/terms) sallivat kaupallisen käytön. Maksu perustuu merkkimäärään, joko tilauksena tai kertaostoksena, ja uusi tili saa 300 ilmaista tokenia. Verkkosivusto ja taustajärjestelmä ovat avointa lähdekoodia; puhemoottori ei sisälly niihin.

## Kysymyksiä ja vastauksia

### Kuinka pitkä ääninäytteen pitäisi olla?

Äänen voi kloonata jo 10–30 sekunnin mittaisesta puhtaasta puhenäytteestä. Lyhyt ja puhdas äänite on parempi kuin pitkä ja kohiseva.

### Voiko äänen kloonata ilmaiseksi?

Kyllä. Avoimia puhemalleja voi ajaa omalla tietokoneella. Siihen tarvitaan yleensä hyvä näytönohjain. Monissa verkkopalveluissa on myös ilmainen käyttökiintiö. Tarkista mallin lisenssi ennen kaupallista käyttöä.

### Onko äänen kloonaus laillista?

Se riippuu maasta ja käyttötarkoituksesta. Turvallisinta on kloonata oma ääni tai toisen ääni hänen luvallaan. Toisena esiintymiseen ja petoksiin liittyy oikeudellisia riskejä. Tämä opas ei ole oikeudellista neuvontaa.

### Miten kloonaus eroaa tavallisesta puhesynteesistä?

Tavallisessa puhesynteesissä käytetään valmiita ääniä. Kloonauksen avulla teksti voidaan lukea tietyn ihmisen äänellä.

### Mihin kloonattua ääntä voi käyttää?

- [Äänikirjat](https://aivoicecloning.dev/fi/use-cases/audiobooks)
- [Asiakaspalvelu](https://aivoicecloning.dev/fi/use-cases/customer-support)
- [Videot ja pelit](https://aivoicecloning.dev/fi/use-cases/video-and-games)
- [Henkilökohtaiset avustajat](https://aivoicecloning.dev/fi/use-cases/assistants)
- [Blogit ja podcastit](https://aivoicecloning.dev/fi/use-cases/content-creators)
- [Mainonta](https://aivoicecloning.dev/fi/use-cases/advertising)

## Korjaukset

Löysitkö virheen tai tiedätkö paremman tavan? Tee siitä ilmoitus projektin sivulla.
