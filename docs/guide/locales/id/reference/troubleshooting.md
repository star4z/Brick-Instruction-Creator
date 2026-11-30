[Panduan Pengguna](../README.md) › Pengaturan & Referensi

# Pemecahan Masalah & Masalah Model

Diagnosis komponen melayang, bentuk LDraw yang hilang, dan peringatan skala cetak fisik—serta pelajari cara membuat ulang tangkapan layar untuk panduan ini.

---

## Pemeriksa Masalah Model

Setiap kali Brick Instruction Works mendeteksi peringatan diagnostik—seperti komponen yang benar-benar melayang (tidak tersambung), bentuk komponen yang hilang, peringatan toleransi sambungan, atau langkah yang terlalu kecil untuk ukuran kertas fisik pilihan Anda—lencana akan muncul pada tombol **Masalah Model** di Menu Samping kiri (dan pada ikon menu yang diciutkan).

Buka **Masalah Model** untuk:

- Melihat daftar berkategori dari setiap masalah yang terdeteksi.
- Melompat langsung ke langkah atau komponen yang terdampak.
- Membuka [Pustaka Bata](../library-and-export/bricks-library.md) atau [Pengaturan Halaman](../styling-and-layout/page-setup.md) untuk menyelesaikan peringatan tersebut.

---

## Masalah Umum & Solusi

### Komponen Tampak Berbentuk Kotak atau Hilang

Jika sebuah model merujuk komponen langka, tidak resmi, atau baru dirilis yang belum tersimpan di cache browser Anda:

![Dialog Komponen Hilang yang mencantumkan komponen tidak tersedia sebelum pembuatan langkah](../../../../images/guide/desktop/missing-parts.png)

1. Klik **Ambil Komponen Hilang Secara Online** saat diminta selama impor, **atau**
2. Buka **Pustaka Bata → Ambil & Impor** untuk mengambil komponen hilang bagi model aktif, mengunduh paket pemula, atau mengimpor file LDraw lokal `complete.zip` / `.dat`.

### Peringatan Komponen Melayang

Brick Instruction Works membangun grafik sambungan fisik hibrida (stud, anti-stud, stud samping SNOT, batang/klip, pin/poros Technic, dan engsel). Jika suatu komponen ditandai sebagai melayang:

- Periksa di BrickLink Studio atau editor LDraw Anda apakah komponen sudah tersambung dengan rapi (tidak meleset sepersekian stud) lalu impor ulang melalui [Impor Ulang Cerdas](../library-and-export/saving-and-reimporting.md).
- Untuk aksesori atau figur yang memang sengaja terpisah, Brick Instruction Works secara otomatis memisahkannya ke dalam langkah rakitan berurutannya sendiri.

### Langkah Terlalu Kecil untuk Dicetak

Saat Anda beralih dari `Sesuai Layar` ke ukuran kertas fisik (`Letter`, `A4`, dll.), Pengaturan Halaman memeriksa bahwa setiap langkah memenuhi skala stud cetak yang nyaman (`>= 0,5 cm` per stud). Jika peringatan muncul:

- Kurangi kepadatan grid (misalnya `1-up` atau `2-up`) secara global di [Pengaturan Halaman](../styling-and-layout/page-setup.md) atau secara lokal melalui **Grup Rentang Langkah**, **atau**
- Beralih ke format kertas yang lebih besar (seperti `Tabloid` atau `A3`).

---

## Membuat Ulang Tangkapan Layar Manual (Kontributor)

Setiap tangkapan layar di `docs/images/manual/` diambil secara deterministik dari build produksi langsung menggunakan Playwright. Setelah membangun (`npm run build`), perbarui semua 23 tangkapan layar dengan:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Topik Terkait

- [Pustaka Bata](../library-and-export/bricks-library.md)
- [Pengaturan Halaman & Tata Letak Buklet](../styling-and-layout/page-setup.md)
- [Menyimpan Proyek & Impor Ulang Cerdas](../library-and-export/saving-and-reimporting.md)

---

[← Sebelumnya: Ergonomi Seluler & Sentuh](./mobile-and-touch.md) · [Panduan Pengguna](../README.md)
