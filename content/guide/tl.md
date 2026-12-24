# Paano mag-clone ng boses gamit ang AI: gabay sa bawat hakbang

[English](../README.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Español](README.es.md) · **Filipino** · [Français](README.fr.md) · [Indonesia](README.id.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Melayu](README.ms.md) · [Nederlands](README.nl.md) · [Norsk](README.no.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [Ελληνικά](README.el.md) · [Русский](README.ru.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [ລາວ](README.lo.md) · [မြန်မာ](README.my.md) · [ខ្មែរ](README.km.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · [中文](README.zh.md)

Praktikal na gabay sa AI voice cloning: paano mag-record ng sample, ihanda ang teksto, suriin ang resulta, pumili ng tool, at sumunod sa mga patakaran. Magagamit ito sa anumang voice cloner.

Isinulat ng mga gumawa ng [AI Voice Cloning](https://aivoicecloning.dev/tl), isang open-source na serbisyo sa voice cloning. May marka ang mga bahaging tungkol lang sa aming serbisyo.

**Nilalaman:** [Maikling sagot](#maikling-sagot) · [Paano gumagana ang AI voice cloning?](#paano-gumagana-ang-ai-voice-cloning) · [Hakbang 1. Humingi ng pahintulot](#hakbang-1-humingi-ng-pahintulot) · [Hakbang 2. I-record ang sample ng boses](#hakbang-2-i-record-ang-sample-ng-boses) · [Hakbang 3. Ihanda ang teksto](#hakbang-3-ihanda-ang-teksto) · [Hakbang 4. I-generate at suriin ang audio](#hakbang-4-i-generate-at-suriin-ang-audio) · [Hakbang 5. Magsalita sa ibang wika](#hakbang-5-magsalita-sa-ibang-wika) · [Mga karaniwang problema at solusyon](#mga-karaniwang-problema-at-solusyon) · [Paano pumili ng voice cloning tool](#paano-pumili-ng-voice-cloning-tool) · [Mga tanong at sagot](#mga-tanong-at-sagot)

## Maikling sagot

Para mag-clone ng boses, mag-record ng 10 hanggang 30 segundong pagsasalita ng iisang tao sa tahimik na silid, i-upload ang recording sa isang voice cloner, i-type ang teksto, at i-generate ang audio. I-clone lang ang sarili mong boses o ang boses ng taong pumayag dito.

## Paano gumagana ang AI voice cloning?

Tumatanggap ang speech model ng sample ng boses at teksto, saka binabasa ang teksto gamit ang boses na katunog ng nasa sample. May dalawang paraan:

| | Pag-clone mula sa maikling sample | Pagsasanay sa isang boses |
|---|---|---|
| Tinatawag ding | Zero-shot, instant cloning | Fine-tuning, professional cloning |
| Haba ng recording | Ilang segundo | Karaniwang sampu-sampung minuto hanggang ilang oras |
| Kailan magagamit | Agad | Pagkatapos ng pagsasanay |
| Bagay sa | Karamihan sa mga gawain, mga draft, maraming boses | Madalas na paggamit ng iisang boses kapag mahalaga kahit ang maliliit na detalye |

Tungkol sa unang paraan ang gabay na ito.

## Hakbang 1. Humingi ng pahintulot

- Hindi kailangan ng pahintulot para sa sarili mong boses. Para sa boses ng iba, kumuha ng malinaw na pagpayag, mas mabuti kung nakasulat.
- Pagkasunduan kung saan at gaano katagal gagamitin ang boses, at kung ano ang mangyayari kapag nagbago ang isip ng tao.
- Huwag kailanman gamitin ang clone para manlinlang, magpanggap na ibang tao, o dayain ang sistemang kumikilala sa tao gamit ang boses.
- Sabihing synthetic ang boses kapag hinihingi ito ng batas o ng platform. Magkakaiba ang patakaran sa bawat bansa.

## Hakbang 2. I-record ang sample ng boses

Mas mahalaga ang sample kaysa anumang setting: kasama ng boses, kinokopya rin ng model ang ingay, alingawngaw, at damdamin.

- [ ] Iisang nagsasalita, walang musika, walang ibang boses
- [ ] Tahimik na silid na may sofa o mga upuang may kutson, hindi kusina o bakanteng opisina
- [ ] Pareho palagi ang layo sa mikropono
- [ ] 10 hanggang 30 segundong tuloy-tuloy na pagsasalita
- [ ] Magsalita sa paraang gusto mong marinig sa clone. Kung kalmado kang magsalita sa sample, kalmado rin ang magiging boses
- [ ] Walang basag na tunog: kung nababasag ang tunog kapag nilalakasan mo ang boses, lumayo sa mikropono
- [ ] Buong mga pangungusap, hindi putol ang simula at dulo

Tekstong babasahin nang malakas, na may kuwento, listahan, at tanong:

> Kaninang umaga, naglakad ako papunta sa palengke sa tabi ng ilog. Nakaayos na ang mga mansanas, tinapay, at bulaklak ng mga tindera. Alam mo ba ang pakiramdam kapag kagigising lang ng isang lungsod? Bumili ako ng kape, umupo sa bangko, at nakinig lang.

Kung may recording ka na, gupitin ang malinis na bahagi gamit ang [ffmpeg](https://ffmpeg.org). Nilalaktawan ng command na ito ang unang 5 segundo at sine-save ang susunod na 20 segundo bilang mono WAV:

```bash
ffmpeg -ss 5 -t 20 -i interview.mp3 -ac 1 sample.wav
```

Kung humihingi ang tool ng transcript ng sample, isulat ang eksaktong sinabi. Sa maraming model, nakatutulong ito para mas maging katunog ng orihinal ang clone.

## Hakbang 3. Ihanda ang teksto

- Isulat sa salita ang mga numero, petsa, at daglat kapag mahalaga ang pagbasa: “dalawampu't limang porsiyento”, hindi “25%”.
- Gumamit ng bantas para sa paghinto. Hatiin ang napakahabang pangungusap.
- Kung mali ang pagbasa sa di-karaniwang pangalan, isulat ito ayon sa tunog.
- Hatiin sa mga talata ang mahabang teksto: isang talata lang ang uulitin kapag may mali, hindi ang buong recording.

## Hakbang 4. I-generate at suriin ang audio

1. Magsimula sa dalawa o tatlong pangungusap, hindi sa buong teksto.
2. Makinig gamit ang headphones. Parang siya ba talaga ang nagsasalita? Kumpleto ba ang mga salita? Tama ba ang diin?
3. Kung mali ang boses, palitan ang sample. Kung mali ang pagbasa, baguhin ang teksto.
4. I-generate ang natitirang audio at pakinggan ang lahat bago ilathala. Minsan ay may nilalaktawan o inuulit na salita ang mga model.

## Hakbang 5. Magsalita sa ibang wika

Maraming model ang nakapagsasalita ng wikang wala sa sample. Dapat nasa target na wika ang teksto, kaya isalin mo muna ito o ipasalin sa tool.

- Maaaring may maiwang bahagyang punto ng orihinal na wika.
- Nagkakamali ang machine translation. Ipasuri sa isang native speaker ang mahahalagang teksto.
- Iba-iba ang kalidad sa bawat wika, kaya subukan muna ang tool sa wika mo bago magplano ng proyekto.

## Mga karaniwang problema at solusyon

| Problema | Malamang na dahilan | Ano ang gagawin |
|---|---|---|
| Hindi katunog ng orihinal ang boses | Maikli, maingay, o di-karaniwan ang pagsasalita sa sample | Mag-record ng 20 hanggang 30 segundo nang walang ingay, gamit ang karaniwan mong boses |
| May hiss o alingawngaw sa resulta | Naririnig na rin ito sa sample | Mag-record sa mas tahimik na silid na may sofa o mga upuang may kutson |
| Walang buhay ang pagbasa | Walang buhay ang sample | Mag-record ng mas masiglang sample |
| May nilaktawan o inulit na salita | Mahahabang pangungusap o talata | Paikliin at gawin muli ang bahaging iyon |
| Mali ang pagbasa sa mga numero | Mga digit at daglat | Isulat sa salita |
| Nag-iiba ang boses sa bawat bahagi | Magkakaibang sample o model | Gumamit ng iisang sample at tool sa buong proyekto |

## Paano pumili ng voice cloning tool

Ito ang mga dapat mong alamin tungkol sa bawat tool na ikinukumpara mo:

1. **Mga wika.** Kaya ba nito ang wika mo, at may mapapakinggan bang halimbawa?
2. **Sample.** Gaano ito dapat kahaba, at kailangan ba ng pagsasanay?
3. **Privacy.** Sino ang tumatanggap ng sample? Ginagamit ba ito sa pagsasanay ng model? Mabubura mo ba ito?
4. **Mga karapatan.** Puwede bang gamitin ang resulta sa negosyo?
5. **Presyo.** Kailangan ba ng subscription o magbabayad ka sa bawat paggamit? Nag-e-expire ba ang natitirang credits?
6. **Pahintulot.** Hinihingi ba ito ng tool? Kung hindi, masamang senyales iyon.
7. **Hosting.** Mapapatakbo mo ba ang tool sa sarili mong server kung hindi puwedeng ilabas doon ang mga recording?

### Paano ito sinasagot ng aming serbisyo

Kayang magsalita ng [AI Voice Cloning](https://aivoicecloning.dev/tl) sa 30 wika at kailangan nito ng 5 hanggang 30 segundong sample. Hindi ginagamit ang sample sa pagsasanay ng mga model. Mabubura ang boses anumang oras. Ipinapadala lang ang sample sa serbisyo sa pagproseso ng boses ng aming partner kung papayag ang user. Pinapayagan ng [mga tuntunin](https://aivoicecloning.dev/tl/terms) ang komersiyal na paggamit. Batay sa bilang ng character ang singil, sa subscription o isang beses na bayad, at may 300 libreng token ang bagong account. Open source ang website at backend. Hindi kasama ang speech engine.

## Mga tanong at sagot

### Gaano dapat kahaba ang sample ng boses?

Para sa pag-clone mula sa maikling sample, sapat na ang 10 hanggang 30 segundong recording na malinaw ang boses. Mas mabuti ang maikli at malinaw na recording kaysa sa mahaba at maingay.

### Puwede bang mag-clone ng boses nang libre?

Oo. Puwede mong patakbuhin sa sarili mong computer ang mga speech model na bukas sa publiko. Karaniwang kailangan ng mahusay na graphics card. Maraming online na serbisyo ang may libreng quota. Tingnan ang lisensiya ng model bago gamitin sa negosyo.

### Legal ba ang voice cloning?

Depende sa bansa at sa paggamit. Pinakaligtas na i-clone ang sarili mong boses o ang boses ng taong nagbigay sa iyo ng pahintulot. Maaaring labag sa batas ang pagpapanggap at panloloko. Hindi legal na payo ang gabay na ito.

### Ano ang pagkakaiba ng voice cloning at karaniwang text to speech?

Bumabasa ang karaniwang text to speech gamit ang mga nakahandang boses. Binabasa ng voice cloning ang teksto sa boses ng isang partikular na tao.

### Saan magagamit ang na-clone na boses?

- [Mga audiobook](https://aivoicecloning.dev/tl/use-cases/audiobooks)
- [Suporta sa kustomer](https://aivoicecloning.dev/tl/use-cases/customer-support)
- [Video at laro](https://aivoicecloning.dev/tl/use-cases/video-and-games)
- [Mga personal na assistant](https://aivoicecloning.dev/tl/use-cases/assistants)
- [Mga blog at podcast](https://aivoicecloning.dev/tl/use-cases/content-creators)
- [Patalastas](https://aivoicecloning.dev/tl/use-cases/advertising)

## Mga pagwawasto

May nakitang mali o may alam na mas mabuting paraan? Magbukas ng issue.
