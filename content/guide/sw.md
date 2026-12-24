# Jinsi ya kunakili sauti kwa AI (AI voice cloning): mwongozo wa hatua kwa hatua

[English](../README.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Filipino](README.tl.md) · [Français](README.fr.md) · [Indonesia](README.id.md) · [Italiano](README.it.md) · **Kiswahili** · [Melayu](README.ms.md) · [Nederlands](README.nl.md) · [Norsk](README.no.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [Ελληνικά](README.el.md) · [Русский](README.ru.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [ລາວ](README.lo.md) · [မြန်မာ](README.my.md) · [ខ្មែរ](README.km.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · [中文](README.zh.md)

Mwongozo wa vitendo wa kunakili sauti kwa AI: jinsi ya kurekodi sampuli, kuandaa maandishi, kukagua matokeo, kuchagua zana na kufuata kanuni. Unafaa kwa zana yoyote ya kunakili sauti.

Umeandikwa na waundaji wa [AI Voice Cloning](https://aivoicecloning.dev/sw), huduma ya kunakili sauti yenye msimbo huria. Mambo yanayohusu huduma yetu pekee yameonyeshwa hivyo.

**Yaliyomo:** [Jibu fupi](#jibu-fupi) · [Kunakili sauti kwa AI hufanyaje kazi?](#kunakili-sauti-kwa-ai-hufanyaje-kazi) · [Hatua ya 1. Pata ruhusa](#hatua-ya-1-pata-ruhusa) · [Hatua ya 2. Rekodi sampuli ya sauti](#hatua-ya-2-rekodi-sampuli-ya-sauti) · [Hatua ya 3. Andaa maandishi](#hatua-ya-3-andaa-maandishi) · [Hatua ya 4. Tengeneza na ukague](#hatua-ya-4-tengeneza-na-ukague) · [Hatua ya 5. Zungumza lugha nyingine](#hatua-ya-5-zungumza-lugha-nyingine) · [Matatizo ya kawaida na suluhisho](#matatizo-ya-kawaida-na-suluhisho) · [Jinsi ya kuchagua zana ya kunakili sauti](#jinsi-ya-kuchagua-zana-ya-kunakili-sauti) · [Maswali na majibu](#maswali-na-majibu)

## Jibu fupi

Ili kunakili sauti, rekodi mtu mmoja akizungumza kwa sekunde 10 hadi 30 katika chumba tulivu. Pakia rekodi kwenye zana ya kunakili sauti, ingiza maandishi kisha utengeneze sauti. Nakili sauti yako mwenyewe tu au ya mtu aliyekubali.

## Kunakili sauti kwa AI hufanyaje kazi?

Modeli ya usemi hupokea sampuli ya sauti na maandishi, kisha husoma maandishi hayo kwa sauti inayofanana. Kuna njia mbili:

| | Kunakili kwa kutumia sampuli fupi | Kufunza modeli kwa sauti moja |
|---|---|---|
| Majina mengine | Zero-shot, kunakili papo hapo | Fine-tuning, kunakili kwa kitaalamu |
| Rekodi inayohitajika | Sekunde chache | Kwa kawaida dakika nyingi hadi saa kadhaa |
| Huwa tayari lini | Papo hapo | Baada ya mafunzo |
| Inafaa kwa | Kazi nyingi, rasimu, sauti nyingi | Matumizi ya mara kwa mara ya sauti moja pale ambapo hata tofauti ndogo ni muhimu |

Mwongozo huu unahusu njia ya kwanza.

## Hatua ya 1. Pata ruhusa

- Huhitaji ruhusa kunakili sauti yako mwenyewe. Kwa sauti ya mtu mwingine, pata idhini iliyo wazi, ikiwezekana kwa maandishi.
- Kubalianeni kuhusu mahali na muda wa kutumia sauti hiyo na hatua za kuchukua ikiwa mtu huyo atabadili mawazo.
- Usitumie kamwe nakala ya sauti kudanganya watu, kujifanya mtu mwingine au kukwepa mfumo wa kuthibitisha utambulisho kwa sauti.
- Wajulishe wasikilizaji kwamba sauti hiyo imetengenezwa kwa kompyuta ikiwa hilo ni sharti la kisheria au la jukwaa. Kanuni hutofautiana kati ya nchi.

## Hatua ya 2. Rekodi sampuli ya sauti

Sampuli ni muhimu kuliko mpangilio wowote: pamoja na sauti, modeli hunakili kelele, mwangwi na hisia.

- [ ] Msemaji mmoja, bila muziki wala sauti nyingine
- [ ] Chumba tulivu chenye sofa au viti vya mto, si jikoni wala ofisi tupu
- [ ] Umbali uleule kutoka kwenye maikrofoni wakati wote
- [ ] Sekunde 10 hadi 30 za usemi usiokatika
- [ ] Zungumza kwa mtindo unaotaka kusikia. Ukizungumza kwa utulivu kwenye sampuli, sauti itakayotengenezwa pia itakuwa tulivu
- [ ] Sauti isipasuke: ukisikia sauti ikipasuka unapozungumza kwa nguvu, sogea mbali kidogo na maikrofoni
- [ ] Sentensi kamili bila kukata mwanzo wala mwisho

Maandishi ya kusoma kwa sauti, yenye simulizi, orodha na swali:

> Leo asubuhi nilitembea hadi soko lililo kando ya mto. Wauzaji walikuwa tayari wamepanga matufaha, mikate na maua. Unajua hisia ile mji unapoamka tu? Nilinunua kahawa, nikaketi kwenye benchi na kusikiliza tu.

Kama tayari una rekodi, kata sehemu isiyo na kelele kwa kutumia [ffmpeg](https://ffmpeg.org). Amri hii huruka sekunde 5 za kwanza na kuhifadhi sekunde 20 zinazofuata katika faili la WAV la mono:

```bash
ffmpeg -ss 5 -t 20 -i interview.mp3 -ac 1 sample.wav
```

Zana ikiomba nakala ya maandishi ya sampuli, andika kila neno kama lilivyotamkwa. Kwa modeli nyingi, hii husaidia sauti iliyotengenezwa kufanana zaidi na ya awali.

## Hatua ya 3. Andaa maandishi

- Andika namba, tarehe na vifupisho kwa maneno ikiwa namna ya kuvisoma ni muhimu: “asilimia ishirini na tano”, si “25%”.
- Tumia alama za uakifishaji kuonyesha mahali pa kutua. Gawanya sentensi ndefu sana.
- Jina lisilo la kawaida likisomwa vibaya, liandike jinsi linavyotamkwa.
- Gawanya maandishi marefu katika aya. Ukikosea, utahitaji kurudia aya moja tu badala ya rekodi nzima.

## Hatua ya 4. Tengeneza na ukague

1. Anza na sentensi mbili au tatu, si maandishi yote.
2. Sikiliza kwa vipokea sauti vya masikioni. Je, sauti inafanana na ya mtu huyo? Maneno yote yapo? Mkazo uko mahali panapofaa?
3. Sauti isipofanana na ya awali, badilisha sampuli. Maandishi yakisomwa vibaya, yabadilishe.
4. Tengeneza sehemu iliyobaki na usikilize yote kabla ya kuchapisha. Wakati mwingine modeli huruka au kurudia maneno.

## Hatua ya 5. Zungumza lugha nyingine

Modeli nyingi zinaweza kuzungumza lugha ambayo haipo kwenye sampuli. Maandishi lazima yawe katika lugha lengwa, hivyo yatafsiri kwanza mwenyewe au kwa kutumia zana.

- Huenda lafudhi ya lugha ya awali ikasikika kidogo.
- Tafsiri ya mashine inaweza kuwa na makosa. Mwombe mzungumzaji asilia akague maandishi muhimu.
- Ubora hutofautiana kulingana na lugha, hivyo fanya jaribio kwa lugha yako kabla ya kupanga mradi.

## Matatizo ya kawaida na suluhisho

| Tatizo | Sababu inayowezekana | La kufanya |
|---|---|---|
| Sauti haifanani | Sampuli fupi, yenye kelele au tofauti na sauti yako ya kawaida | Rekodi sauti yako kwa sekunde 20 hadi 30 bila kelele, ukizungumza kama kawaida |
| Mlio wa “sss” au mwangwi kwenye rekodi | Tatizo hilo tayari lipo kwenye sampuli | Rekodi katika chumba tulivu zaidi chenye sofa au viti vya mto |
| Usomaji usio na uhai | Sampuli haina uhai | Rekodi sampuli yenye uchangamfu zaidi |
| Maneno yanarukwa au kurudiwa | Sentensi au aya ndefu | Zifupishe na utengeneze sehemu hiyo tena |
| Namba zinasomwa vibaya | Tarakimu na vifupisho | Ziandike kwa maneno |
| Sauti inabadilika kati ya sehemu | Sampuli au modeli tofauti | Tumia sampuli moja na zana moja kwa mradi mzima |

## Jinsi ya kuchagua zana ya kunakili sauti

Uliza maswali haya kuhusu kila zana unayolinganisha:

1. **Lugha.** Je, zana inaweza kusoma maandishi kwa lugha yako? Unaweza kusikiliza mfano?
2. **Sampuli.** Inapaswa kuwa ndefu kiasi gani, na mafunzo yanahitajika?
3. **Faragha.** Nani anapokea sampuli? Je, inatumika kufunza modeli? Unaweza kuifuta?
4. **Haki.** Je, unaweza kutumia matokeo kibiashara?
5. **Bei.** Je, unalipa ada ya usajili au unalipia kila matumizi? Je, muda wa kutumia salio una kikomo?
6. **Idhini.** Je, zana huiomba? Kama haiombi, hiyo ni dalili mbaya.
7. **Uendeshaji.** Je, unaweza kuiendesha mwenyewe ikiwa rekodi hazipaswi kutoka kwenye seva zako?

### Jinsi huduma yetu inavyoyajibu

[AI Voice Cloning](https://aivoicecloning.dev/sw) huzungumza lugha 30 na hutumia sampuli ya sekunde 5 hadi 30. Sampuli hiyo haitumiki kufunza modeli. Sauti inaweza kufutwa wakati wowote. Sampuli hutumwa kwa huduma ya uchakataji wa sauti ya mshirika wetu ikiwa tu mtumiaji ameruhusu. [Masharti](https://aivoicecloning.dev/sw/terms) yanaruhusu matumizi ya kibiashara. Unalipia kila kibambo cha maandishi kwa usajili au kwa malipo ya mara moja, na akaunti mpya hupata tokeni 300 bila malipo. Msimbo wa tovuti na wa programu ya seva ni huria. Injini ya usanisi wa usemi haijajumuishwa.

## Maswali na majibu

### Sampuli ya sauti inapaswa kuwa ndefu kiasi gani?

Kwa njia ya kutumia sampuli fupi, sekunde 10 hadi 30 za mazungumzo yasiyo na kelele zinatosha. Rekodi fupi yenye sauti wazi ni bora kuliko rekodi ndefu yenye kelele.

### Je, ninaweza kunakili sauti bila malipo?

Ndiyo. Unaweza kuendesha modeli huria za usemi kwenye kompyuta yako, ambayo kwa kawaida inahitaji kadi nzuri ya michoro. Huduma nyingi za mtandaoni pia huruhusu matumizi bila malipo hadi kiwango fulani. Angalia leseni ya modeli kabla ya matumizi ya kibiashara.

### Je, kunakili sauti ni halali?

Inategemea nchi na matumizi. Njia salama zaidi ni kunakili sauti yako mwenyewe au sauti uliyopewa ruhusa ya kunakili. Kujifanya mtu mwingine na ulaghai vinaweza kuwa na madhara ya kisheria. Mwongozo huu si ushauri wa kisheria.

### Kuna tofauti gani kati ya kunakili sauti na kubadili maandishi kuwa usemi kwa njia ya kawaida?

Mfumo wa kawaida wa kubadili maandishi kuwa usemi hutumia sauti zilizotayarishwa mapema. Mfumo wa kunakili sauti husoma maandishi kwa sauti ya mtu mahususi.

### Sauti iliyonakiliwa inafaa wapi?

- [Vitabu vya sauti](https://aivoicecloning.dev/sw/use-cases/audiobooks)
- [Huduma kwa wateja](https://aivoicecloning.dev/sw/use-cases/customer-support)
- [Video na michezo](https://aivoicecloning.dev/sw/use-cases/video-and-games)
- [Wasaidizi binafsi](https://aivoicecloning.dev/sw/use-cases/assistants)
- [Blogu na podikasti](https://aivoicecloning.dev/sw/use-cases/content-creators)
- [Matangazo](https://aivoicecloning.dev/sw/use-cases/advertising)

## Masahihisho

Umepata kosa au unajua njia bora zaidi? Tuma taarifa ya kosa au pendekezo katika sehemu ya Issues.
