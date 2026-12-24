# Cara kloning suara dengan AI: panduan langkah demi langkah

[English](../README.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Filipino](README.tl.md) · [Français](README.fr.md) · **Indonesia** · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Melayu](README.ms.md) · [Nederlands](README.nl.md) · [Norsk](README.no.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [Ελληνικά](README.el.md) · [Русский](README.ru.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [ລາວ](README.lo.md) · [မြန်မာ](README.my.md) · [ខ្មែរ](README.km.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · [中文](README.zh.md)

Panduan praktis kloning suara dengan AI: cara merekam sampel, menyiapkan teks, memeriksa hasil, memilih alat, dan mematuhi aturan. Berlaku untuk alat kloning suara apa pun.

Ditulis oleh pembuat [AI Voice Cloning](https://aivoicecloning.dev/id), layanan kloning suara sumber terbuka. Hal yang hanya menyangkut layanan kami diberi keterangan.

**Daftar isi:** [Jawaban singkat](#jawaban-singkat) · [Bagaimana cara kerja kloning suara dengan AI?](#bagaimana-cara-kerja-kloning-suara-dengan-ai) · [Langkah 1. Minta izin](#langkah-1-minta-izin) · [Langkah 2. Rekam sampel suara](#langkah-2-rekam-sampel-suara) · [Langkah 3. Siapkan teks](#langkah-3-siapkan-teks) · [Langkah 4. Buat dan periksa](#langkah-4-buat-dan-periksa) · [Langkah 5. Berbicara dalam bahasa lain](#langkah-5-berbicara-dalam-bahasa-lain) · [Masalah umum dan solusinya](#masalah-umum-dan-solusinya) · [Cara memilih alat kloning suara](#cara-memilih-alat-kloning-suara) · [Tanya jawab](#tanya-jawab)

## Jawaban singkat

Untuk mengkloning suara, rekam satu orang yang berbicara selama 10 sampai 30 detik di ruangan tenang. Unggah rekaman ke alat kloning suara, ketik teks, lalu buat audionya. Kloning hanya suara Anda sendiri atau suara orang yang sudah menyetujuinya.

## Bagaimana cara kerja kloning suara dengan AI?

Model suara menerima sampel suara dan teks, lalu membacakan teks itu dengan suara yang mirip. Ada dua pendekatan:

| | Kloning dari sampel pendek | Melatih model dengan suara satu orang |
|---|---|---|
| Disebut juga | Zero-shot, kloning instan | Fine-tuning, kloning profesional |
| Rekaman yang dibutuhkan | Hitungan detik | Biasanya puluhan menit hingga berjam-jam |
| Kapan siap | Langsung | Setelah pelatihan |
| Cocok untuk | Sebagian besar pekerjaan, draf, banyak suara | Penggunaan satu suara secara rutin saat detail kecil pun penting |

Panduan ini membahas pendekatan pertama.

## Langkah 1. Minta izin

- Anda tidak perlu izin untuk mengkloning suara sendiri. Untuk suara orang lain, dapatkan persetujuan yang jelas, sebaiknya secara tertulis.
- Sepakati di mana dan berapa lama suara dipakai, serta apa yang terjadi jika orang itu berubah pikiran.
- Jangan pernah memakai suara hasil kloning untuk menipu, menyamar sebagai orang lain, atau mengakali sistem verifikasi suara.
- Beri tahu pendengar bahwa suara itu sintetis jika hukum atau platform mewajibkannya. Aturan tiap negara berbeda.

## Langkah 2. Rekam sampel suara

Sampel lebih penting daripada pengaturan apa pun: selain suara pembicara, model juga meniru derau, gema, dan emosi yang terdengar dalam rekaman.

- [ ] Satu pembicara, tanpa musik, tanpa suara lain
- [ ] Ruangan tenang dengan perabot empuk, bukan dapur atau kantor kosong
- [ ] Jarak ke mikrofon selalu sama
- [ ] 10 sampai 30 detik ucapan tanpa putus
- [ ] Gunakan gaya bicara yang Anda inginkan. Jika Anda berbicara dengan tenang, suara hasil kloning juga akan terdengar tenang
- [ ] Suara tidak pecah: jika suara terdengar pecah saat Anda berbicara lebih keras, menjauhlah dari mikrofon
- [ ] Kalimat utuh, awal dan akhirnya tidak terpotong

Teks untuk dibaca keras-keras, berisi cerita, daftar, dan pertanyaan:

> Pagi ini saya berjalan kaki ke pasar di tepi sungai. Para penjual sudah menata apel, roti, dan bunga. Tahukah Anda perasaan ketika sebuah kota baru saja terbangun? Saya membeli kopi, duduk di bangku, dan hanya mendengarkan.

Jika sudah punya rekaman, potong bagian yang bersih dengan [ffmpeg](https://ffmpeg.org). Perintah ini melewati 5 detik pertama, mengambil 20 detik berikutnya, lalu menyimpannya sebagai berkas WAV mono:

```bash
ffmpeg -ss 5 -t 20 -i interview.mp3 -ac 1 sample.wav
```

Jika alat meminta transkrip sampel, tulis persis apa yang diucapkan. Pada banyak model, ini membantu hasil kloning lebih mirip dengan suara asli.

## Langkah 3. Siapkan teks

- Tulis angka, tanggal, dan singkatan dengan kata-kata jika cara bacanya penting: “dua puluh lima persen”, bukan “25%”.
- Gunakan tanda baca untuk jeda. Pecah kalimat yang sangat panjang.
- Jika nama yang tidak lazim salah dibaca, tulislah sesuai bunyinya.
- Bagi teks panjang menjadi beberapa paragraf. Jika ada kesalahan, Anda hanya perlu mengulang satu paragraf, bukan seluruh rekaman.

## Langkah 4. Buat dan periksa

1. Mulailah dengan dua atau tiga kalimat, bukan seluruh teks.
2. Dengarkan dengan headphone. Apakah suaranya mirip dengan suara asli? Apakah semua kata terbaca dan tekanan katanya tepat?
3. Jika suaranya kurang mirip, ganti sampelnya. Jika ada yang salah dibaca, ubah teksnya.
4. Buat sisanya dan dengarkan semuanya sebelum diterbitkan. Model suara kadang melewatkan atau mengulang kata.

## Langkah 5. Berbicara dalam bahasa lain

Banyak model bisa berbicara dalam bahasa yang tidak ada di sampel. Terjemahkan teks ke bahasa sasaran terlebih dahulu, baik sendiri maupun dengan bantuan alat tersebut.

- Sedikit aksen bahasa asal mungkin masih terdengar.
- Terjemahan mesin bisa salah. Minta penutur asli memeriksa teks yang penting.
- Kualitas suara berbeda-beda menurut bahasa, jadi uji hasilnya dalam bahasa Anda sebelum merencanakan proyek.

## Masalah umum dan solusinya

| Masalah | Kemungkinan penyebab | Yang perlu dilakukan |
|---|---|---|
| Suaranya tidak mirip | Sampel pendek, berisik, atau berbeda dari suara Anda sehari-hari | Rekam suara selama 20 sampai 30 detik tanpa derau dengan gaya bicara biasa |
| Ada desis atau gema dalam rekaman hasil kloning | Sudah ada di sampel | Rekam di ruangan yang lebih tenang dengan perabot empuk |
| Bacaan datar | Sampelnya datar | Rekam sampel yang lebih hidup |
| Kata terlewat atau berulang | Kalimat atau paragraf panjang | Persingkat dan buat ulang bagian itu |
| Angka salah dibaca | Digit dan singkatan | Tulis dengan kata-kata |
| Suara berubah antarbagian | Sampel atau model berbeda | Pakai satu sampel dan satu alat untuk seluruh proyek |

## Cara memilih alat kloning suara

Ajukan pertanyaan ini untuk setiap alat yang Anda bandingkan:

1. **Bahasa.** Apakah alat ini mendukung bahasa Anda? Bisakah Anda mendengar contohnya?
2. **Sampel.** Berapa panjangnya, dan apakah perlu pelatihan?
3. **Privasi.** Siapa yang menerima sampel? Apakah sampel digunakan untuk melatih model? Bisakah Anda menghapusnya?
4. **Hak.** Bolehkah hasilnya dipakai secara komersial?
5. **Harga.** Langganan atau bayar sesuai pemakaian, dan apakah saldo bisa hangus?
6. **Persetujuan.** Apakah alat ini meminta persetujuan orang yang suaranya dikloning? Jika tidak, itu pertanda buruk.
7. **Hosting.** Bisakah Anda menjalankannya sendiri jika rekaman tidak boleh keluar dari server Anda?

### Jawaban layanan kami

[AI Voice Cloning](https://aivoicecloning.dev/id) mendukung 30 bahasa dan menggunakan sampel suara berdurasi 5 sampai 30 detik. Sampel tidak digunakan untuk melatih model. Suara bisa dihapus kapan saja. Sampel hanya dikirim ke layanan pemrosesan suara milik mitra jika pengguna mengizinkannya. [Ketentuan](https://aivoicecloning.dev/id/terms) memperbolehkan penggunaan komersial. Biaya dihitung per karakter, dengan langganan atau sekali bayar, dan akun baru mendapat 300 token gratis. Kode sumber situs dan backend tersedia secara terbuka. Mesin sintesis suara tidak disertakan.

## Tanya jawab

### Berapa panjang sampel suara yang diperlukan?

Untuk kloning dari sampel pendek, rekaman suara yang jernih selama 10 sampai 30 detik sudah cukup. Rekaman pendek yang jernih lebih baik daripada rekaman panjang yang berisik.

### Bisakah saya mengkloning suara secara gratis?

Bisa. Model suara terbuka dapat dijalankan di komputer sendiri, biasanya dengan kartu grafis yang bagus, dan banyak layanan daring memberi kuota gratis. Periksa lisensi model sebelum pemakaian komersial.

### Apakah kloning suara legal?

Tergantung negara dan tujuan penggunaannya. Yang paling aman adalah mengkloning suara sendiri atau suara orang yang sudah memberi izin. Menyamar sebagai orang lain dan melakukan penipuan bisa berakibat hukum. Panduan ini bukan nasihat hukum.

### Apa bedanya kloning suara dengan konversi teks ke suara pada umumnya?

Alat pengubah teks menjadi suara biasanya membacakan teks dengan pilihan suara yang sudah tersedia. Dengan kloning suara, teks dibacakan dengan suara orang tertentu.

### Apa saja kegunaan suara hasil kloning?

- [Buku audio](https://aivoicecloning.dev/id/use-cases/audiobooks)
- [Layanan pelanggan](https://aivoicecloning.dev/id/use-cases/customer-support)
- [Video dan gim](https://aivoicecloning.dev/id/use-cases/video-and-games)
- [Asisten pribadi](https://aivoicecloning.dev/id/use-cases/assistants)
- [Blog dan siniar](https://aivoicecloning.dev/id/use-cases/content-creators)
- [Iklan](https://aivoicecloning.dev/id/use-cases/advertising)

## Koreksi

Menemukan kesalahan atau tahu cara yang lebih baik? Kirim laporan atau saran melalui bagian Issues.
