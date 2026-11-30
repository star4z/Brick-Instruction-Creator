[Panduan Pengguna](../README.md) › Memulai

# Pembuatan Langkah & Pembagian

Atur cara **Brick Instruction Works** membagi model bata Anda menjadi bab rakitan, subrakitan, dan instruksi minifigur yang mudah diikuti.

---

## Membuka Pembuatan Langkah

- **Saat impor:** Klik baris **Pembagian** di dalam [Panduan Impor](./importing-models.md).
- **Setelah impor:** Klik **Pembuatan Langkah** di Menu Samping kiri untuk mengatur ulang dan membuat ulang langkah kapan saja.

![Modal Pembuatan Langkah dengan pratinjau model 3D, opsi Pengaturan Rakitan, dan kontrol Minifigur](../../../../images/guide/desktop/step-generation.png)

---

## Pratinjau Pembagian 3D Interaktif

Bagian kiri dialog merender pratinjau 3D langsung dari model Anda:

- **Seret** untuk memutar, **gulir / cubit** untuk memperbesar/memperkecil, dan **geser** untuk memeriksa setiap sisi.
- Saat Anda memilih usulan multi-bagian (untuk model besar atau memanjang), bagian-bagian akan terurai perlahan agar Anda dapat melihat dengan jelas batas setiap bab.
- Klik **tombol palet** di sudut kanan atas viewport 3D untuk beralih antara **warna bagian** (menyorot setiap bab) dan **warna bata**.

---

## Opsi Pengaturan Rakitan

Brick Instruction Works menganalisis grafik sambungan fisik model Anda (stud, anti-stud, stud samping SNOT, batang, klip, pin/poros Technic, dan engsel) lalu menawarkan mode pengaturan yang paling sesuai:

- **Satu Rakitan Berkelanjutan** — Menghasilkan langkah bersih tanpa komponen melayang dalam satu urutan rakitan berkelanjutan, secara otomatis mengekstrak subrakitan berulang (`2×`, `4×`) dan modul SNOT ke dalam callout.
- **Pertahankan Langkah File yang Ada** *(ditampilkan saat `.io`/`.ldr`/`.mpd` Anda memiliki penanda `STEP`)* — Mempertahankan batas langkah persis seperti yang tersimpan di file sumber tanpa membagi ulang.
- **Usulan Subdivisi Otomatis** *(ditampilkan untuk model besar, tinggi, atau memanjang)* — Bergantung pada geometri, Anda mungkin juga melihat:
  - **Subrakitan yang Dapat Dilepas** — Memisahkan bagian modular alami yang terhubung oleh titik sambungan minimal.
  - **Lantai Modular** — Membagi bangunan bertingkat secara rapi berdasarkan tingkat lantai.
  - **Paruh Depan & Belakang** atau **Kuadran Tapak** — Membagi kendaraan panjang atau tata letak lebar menjadi bab rakitan yang mudah dikelola.
  - **Pisahkan menurut Pelat Dasar** — Mengatur rakitan multi-pelat dasar satu pelat dasar dalam satu waktu.

---

## Langkah & Penempatan Minifigur

Saat model Anda menyertakan minifigur, dua kontrol khusus akan muncul di bawah Pengaturan Rakitan:

### Langkah Minifigur

- **Terurai** *(bawaan)* — Callout minifigur bertumpuk resmi dengan panah perataan terpusat pada stud leher.
- **Langkah demi Langkah** — Merakit setiap minifigur dalam langkah berurutan.
- **Klasik** — Rakitan minifigur satu langkah yang ringkas.

### Penempatan Minifigur

- **Di Awal** *(bawaan)* — Menempatkan rakitan minifigur di awal manual, sesuai dengan buklet resmi modern.
- **Kantong / Bagian** — Mengelompokkan setiap minifigur bersama bagian rakitan atau pelat dasar yang sesuai.
- **Sebelum Dipasang** — Menyisipkan setiap rakitan minifigur tepat sebelum dipasang ke dalam adegan.

---

## Topik Terkait

- [Mengimpor Model & Panduan Impor](./importing-models.md)
- [Pemisah Halaman, Penggabungan & Catatan Langkah](../editing/page-breaks-and-layout.md)
- [Pemecahan Masalah & Masalah Model](../reference/troubleshooting.md)

---

[← Sebelumnya: Mengimpor Model & Panduan Impor](./importing-models.md) · [Panduan Pengguna](../README.md) · [Berikutnya: Navigasi Halaman & Langkah →](./navigating-pages.md)
