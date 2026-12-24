# Cara klon suara dengan AI: panduan langkah demi langkah

[English](../README.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Filipino](README.tl.md) · [Français](README.fr.md) · [Indonesia](README.id.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · **Melayu** · [Nederlands](README.nl.md) · [Norsk](README.no.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [Ελληνικά](README.el.md) · [Русский](README.ru.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [ລາວ](README.lo.md) · [မြန်မာ](README.my.md) · [ខ្មែរ](README.km.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · [中文](README.zh.md)

Panduan praktikal pengklonan suara dengan AI: cara merakam sampel, menyediakan teks, menyemak hasil, memilih alat dan mematuhi peraturan. Sesuai untuk mana-mana alat pengklonan suara.

Ditulis oleh pembangun [AI Voice Cloning](https://aivoicecloning.dev/ms), perkhidmatan pengklonan suara sumber terbuka. Perkara yang hanya berkaitan dengan perkhidmatan kami ditandakan.

**Kandungan:** [Jawapan ringkas](#jawapan-ringkas) · [Bagaimanakah pengklonan suara dengan AI berfungsi?](#bagaimanakah-pengklonan-suara-dengan-ai-berfungsi) · [Langkah 1. Dapatkan kebenaran](#langkah-1-dapatkan-kebenaran) · [Langkah 2. Rakam sampel suara](#langkah-2-rakam-sampel-suara) · [Langkah 3. Sediakan teks](#langkah-3-sediakan-teks) · [Langkah 4. Jana dan semak](#langkah-4-jana-dan-semak) · [Langkah 5. Bertutur dalam bahasa lain](#langkah-5-bertutur-dalam-bahasa-lain) · [Masalah biasa dan penyelesaiannya](#masalah-biasa-dan-penyelesaiannya) · [Cara memilih alat pengklonan suara](#cara-memilih-alat-pengklonan-suara) · [Soalan dan jawapan](#soalan-dan-jawapan)

## Jawapan ringkas

Untuk mengklon suara, rakam 10 hingga 30 saat pertuturan seorang sahaja di dalam bilik yang senyap, muat naik rakaman ke alat pengklonan suara, taip teks dan jana suaranya. Klon hanya suara anda sendiri atau suara orang yang telah bersetuju.

## Bagaimanakah pengklonan suara dengan AI berfungsi?

Model pertuturan menerima sampel suara dan teks, lalu membacakan teks itu dengan suara yang serupa. Terdapat dua pendekatan:

| | Pengklonan daripada sampel pendek | Melatih model dengan suara seorang penutur |
|---|---|---|
| Juga dipanggil | Zero-shot, pengklonan segera | Penalaan halus, pengklonan profesional |
| Rakaman yang diperlukan | Beberapa saat | Biasanya berpuluh minit hingga berjam-jam |
| Bila siap | Serta-merta | Selepas latihan |
| Sesuai untuk | Kebanyakan tugas, draf, banyak suara | Penggunaan satu suara secara kerap apabila perincian kecil pun penting |

Panduan ini membincangkan pendekatan pertama.

## Langkah 1. Dapatkan kebenaran

- Anda tidak perlu meminta kebenaran untuk mengklon suara sendiri. Untuk suara orang lain, dapatkan persetujuan yang jelas, sebaik-baiknya secara bertulis.
- Tentukan bersama di mana dan berapa lama suara itu akan digunakan serta tindakan yang perlu diambil jika orang itu berubah fikiran.
- Jangan sekali-kali gunakan klon untuk menipu, menyamar sebagai orang lain atau memintas pengecaman suara.
- Maklumkan kepada pendengar bahawa suara itu sintetik apabila undang-undang atau platform menghendakinya. Peraturan berbeza mengikut negara.

## Langkah 2. Rakam sampel suara

Sampel lebih penting daripada sebarang tetapan: selain suara penutur, model turut meniru hingar, gema dan emosi yang kedengaran dalam rakaman.

- [ ] Seorang penutur, tiada muzik, tiada suara lain
- [ ] Bilik senyap dengan perabot lembut, bukan dapur atau pejabat kosong
- [ ] Jarak ke mikrofon sentiasa sama
- [ ] 10 hingga 30 saat pertuturan berterusan
- [ ] Gunakan gaya pertuturan yang anda inginkan. Jika anda bertutur dengan tenang, suara yang dijana juga akan kedengaran tenang
- [ ] Suara tidak pecah: jika suara kedengaran pecah apabila anda bercakap kuat, berundur sedikit daripada mikrofon
- [ ] Ayat penuh, permulaan dan penghujungnya tidak terpotong

Teks untuk dibaca dengan kuat, mengandungi cerita, senarai dan soalan:

> Pagi tadi saya berjalan kaki ke pasar di tepi sungai. Para penjual sudah menyusun epal, roti dan bunga. Tahukah anda perasaan apabila sebuah bandar baru hendak bangun? Saya membeli kopi, duduk di bangku dan sekadar mendengar.

Jika anda sudah ada rakaman, potong bahagian yang bersih dengan [ffmpeg](https://ffmpeg.org). Arahan ini melangkau 5 saat pertama, mengambil 20 saat berikutnya dan menyimpannya sebagai fail WAV mono:

```bash
ffmpeg -ss 5 -t 20 -i interview.mp3 -ac 1 sample.wav
```

Jika alat meminta transkrip sampel, tulis setiap perkataan seperti yang diucapkan. Bagi banyak model, cara ini membantu suara klon lebih menyerupai suara asal.

## Langkah 3. Sediakan teks

- Tulis nombor, tarikh dan singkatan dalam perkataan jika sebutannya penting: “dua puluh lima peratus”, bukan “25%”.
- Gunakan tanda baca untuk jeda. Pecahkan ayat yang sangat panjang.
- Jika nama yang luar biasa salah dibaca, tulis mengikut bunyinya.
- Bahagikan teks panjang kepada perenggan: satu kesilapan hanya melibatkan satu perenggan, bukan seluruh rakaman.

## Langkah 4. Jana dan semak

1. Mulakan dengan dua atau tiga ayat, bukan seluruh teks.
2. Dengar dengan fon kepala. Adakah suaranya menyerupai suara asal? Adakah semua perkataan disebut dengan tekanan yang betul?
3. Jika suara kurang menyerupai suara asal, tukar sampel. Jika bacaannya salah, ubah teks.
4. Jana bahagian selebihnya dan dengar semuanya sebelum diterbitkan. Model pertuturan kadangkala melangkau atau mengulang perkataan.

## Langkah 5. Bertutur dalam bahasa lain

Banyak model boleh bertutur dalam bahasa yang tiada dalam sampel. Terjemahkan teks ke dalam bahasa sasaran terlebih dahulu, sama ada sendiri atau dengan bantuan alat tersebut.

- Sedikit loghat bahasa asal mungkin kekal.
- Terjemahan mesin boleh tersilap. Minta penutur asli menyemak teks yang penting.
- Kualiti berbeza mengikut bahasa, jadi uji hasilnya dalam bahasa anda sebelum merancang projek.

## Masalah biasa dan penyelesaiannya

| Masalah | Punca yang mungkin | Apa yang perlu dibuat |
|---|---|---|
| Suara tidak serupa | Sampel pendek, bising atau berbeza daripada suara biasa anda | Rakam suara selama 20 hingga 30 saat tanpa hingar dengan gaya pertuturan biasa anda |
| Bunyi desis atau gema dalam rakaman yang dijana | Sudah ada dalam sampel | Rakam di bilik yang lebih senyap dengan perabot lembut |
| Bacaan mendatar | Intonasi dalam sampel mendatar | Rakam sampel dengan intonasi yang lebih hidup |
| Perkataan tertinggal atau berulang | Ayat atau perenggan panjang | Pendekkan dan jana semula bahagian itu |
| Nombor salah dibaca | Angka dan singkatan | Tulis dalam perkataan |
| Suara berubah antara bahagian | Sampel atau model berlainan | Gunakan satu sampel dan satu alat untuk seluruh projek |

## Cara memilih alat pengklonan suara

Tanya soalan ini tentang setiap alat yang anda bandingkan:

1. **Bahasa.** Adakah ia menyokong bahasa anda, dan bolehkah anda mendengar contohnya?
2. **Sampel.** Berapa panjangnya, dan adakah latihan diperlukan?
3. **Privasi.** Siapakah yang menerima sampel? Adakah sampel digunakan untuk melatih model? Bolehkah anda memadamkannya?
4. **Hak.** Bolehkah hasilnya digunakan secara komersial?
5. **Harga.** Langganan atau bayar mengikut penggunaan, dan adakah baki akan luput?
6. **Persetujuan.** Adakah alat itu memintanya? Jika tidak, itu petanda buruk.
7. **Pengehosan.** Bolehkah anda menjalankannya sendiri jika rakaman tidak boleh keluar dari pelayan anda?

### Jawapan perkhidmatan kami

[AI Voice Cloning](https://aivoicecloning.dev/ms) menyokong 30 bahasa dan menggunakan sampel suara sepanjang 5 hingga 30 saat. Sampel itu tidak digunakan untuk melatih model. Suara boleh dipadamkan pada bila-bila masa. Sampel hanya dihantar kepada perkhidmatan pertuturan rakan kongsi jika pengguna membenarkannya. [Terma](https://aivoicecloning.dev/ms/terms) membenarkan penggunaan komersial. Bayaran dikenakan bagi setiap aksara, secara langganan atau sekali bayar, dan akaun baharu menerima 300 token percuma. Laman web dan perisian pelayan menggunakan kod sumber terbuka. Enjin pertuturan tidak disertakan.

## Soalan dan jawapan

### Berapa panjangkah sampel suara yang diperlukan?

Untuk pengklonan daripada sampel pendek, rakaman suara yang jelas selama 10 hingga 30 saat sudah memadai. Rakaman pendek yang jelas lebih baik daripada rakaman panjang yang bising.

### Bolehkah saya mengklon suara secara percuma?

Boleh. Model pertuturan terbuka boleh dijalankan pada komputer sendiri, biasanya dengan kad grafik yang baik, dan banyak perkhidmatan dalam talian memberi kuota percuma. Semak lesen model sebelum penggunaan komersial.

### Adakah pengklonan suara sah di sisi undang-undang?

Bergantung pada negara dan tujuan penggunaan. Paling selamat jika anda mengklon suara sendiri atau suara orang yang telah memberikan kebenaran. Penyamaran dan penipuan boleh membawa akibat undang-undang. Panduan ini bukan nasihat undang-undang.

### Apakah perbezaan antara pengklonan suara dengan penukaran teks kepada pertuturan secara biasa?

Sistem penukaran teks kepada pertuturan biasanya membacakan teks menggunakan suara yang tersedia. Pengklonan suara membolehkan teks dibacakan dengan suara orang tertentu.

### Apakah kegunaan suara yang diklon?

- [Buku audio](https://aivoicecloning.dev/ms/use-cases/audiobooks)
- [Khidmat pelanggan](https://aivoicecloning.dev/ms/use-cases/customer-support)
- [Video dan permainan](https://aivoicecloning.dev/ms/use-cases/video-and-games)
- [Pembantu peribadi](https://aivoicecloning.dev/ms/use-cases/assistants)
- [Blog dan podcast](https://aivoicecloning.dev/ms/use-cases/content-creators)
- [Iklan](https://aivoicecloning.dev/ms/use-cases/advertising)

## Pembetulan

Terjumpa kesilapan atau tahu cara yang lebih baik? Hantar laporan atau cadangan melalui bahagian Issues.
