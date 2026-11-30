[Panduan Pengguna](../README.md) › Memulai

# Mengimpor Model & Panduan Impor

Masukkan file BrickLink Studio (`.io`), LDraw (`.ldr` / `.mpd`), atau proyek `.biw` tersimpan ke **Brick Instruction Works** dan tinjau bawaan proyek Anda sebelum membuat langkah.

---

## Format File yang Didukung

| Format | Deskripsi |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Dukungan penuh untuk model Studio, submodel, komponen kustom tersemat, dan stiker cetak (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | File LDraw satu komponen maupun multi-komponen, termasuk stiker `!TEXMAP` / `!DATA` dan penanda `0 STEP` yang sudah ada. |
| **Proyek Brick Instruction Works (`.biw`)** | Arsip proyek portabel berisi model Anda, penimpaan langkah, sudut kamera, tema kustom, font, dan geometri komponen yang tersimpan di cache. |

### Cara Mengimpor File

1. Dari layar Selamat Datang, klik **Impor File Model** atau seret dan jatuhkan file ke lembar tersebut.
2. Saat model sudah terbuka, klik **Impor Model atau Proyek…** di Menu Samping (atau tekan `Ctrl/⌘+O`).

> **Tips:** Mengimpor file `.io`/`.ldr`/`.mpd` yang telah direvisi di atas proyek yang terbuka akan memicu [Perbandingan Impor Ulang Cerdas](../library-and-export/saving-and-reimporting.md), mempertahankan sudut kamera, pemisah halaman, dan penimpaan pada langkah yang tidak berubah.

---

## Pemeriksaan Komponen Hilang

Sebelum menganalisis langkah, Brick Instruction Works memeriksa apakah setiap bentuk komponen dan stiker cetak yang dirujuk tersedia di Pustaka Bata lokal browser Anda. Jika ada yang hilang, dialog **Komponen Hilang** akan muncul:

![Dialog Komponen Hilang yang mencantumkan komponen tidak tersedia sebelum pembuatan langkah](../../../../images/guide/desktop/missing-parts.png)

Dari dialog ini, Anda dapat:

- **Ambil Komponen Hilang** — Mengunduh bentuk LDraw resmi dan tidak resmi secara otomatis dari cermin online (disimpan di cache lokal browser Anda untuk impor berikutnya).
- **Lewati & Lanjutkan** — Lanjutkan segera menggunakan geometri pengganti yang bersih untuk komponen yang hilang (Anda selalu dapat mengambil atau mengimpor file `.dat` nanti di [Pustaka Bata](../library-and-export/bricks-library.md)).
- **Batal** — Membatalkan impor tanpa mengubah proyek yang sedang terbuka.

> **Catatan:** Anda dapat mengubah konfirmasi ini menjadi **Ambil Otomatis** atau **Jangan Pernah Ambil** di [Pengaturan Aplikasi](../reference/app-settings.md).

---

## Panduan Impor

Pada impor model baru, **Panduan Impor** menampilkan ringkasan baca-saja dari bawaan tingkat proyek yang akan diterapkan ke manual baru Anda:

![Panduan Impor yang menampilkan bawaan Pembagian, Tema, Teks & Label, Gaya Rendering, dan Format Halaman](../../../../images/guide/desktop/import-wizard.png)

Klik baris mana saja untuk menyesuaikannya sebelum langkah dibuat (setiap halaman pengaturan memiliki panah kembali `←` di kiri atas untuk kembali ke panduan):

1. **Pembagian** — Membuka [Pembuatan Langkah](./step-generation.md) untuk memilih opsi Pengaturan Rakitan dan Minifigur.
2. **Tema** — Membuka [Pemilih & Editor Tema](../styling-and-layout/themes-and-styles.md) untuk memilih prasetel visual atau tema kustom.
3. **Teks & Label** — Membuka [Pengaturan Halaman](../styling-and-layout/page-setup.md) untuk beralih antara **Tanpa Teks** (mode resmi bawaan hanya ikon) dan **Dengan Label Teks**.
4. **Gaya Rendering** — Membuka [Gaya & Tema](../styling-and-layout/themes-and-styles.md) untuk mengatur pencahayaan (`Datar`, `Standar`, `Studio`), garis tepi komponen, pemudaran komponen sebelumnya, dan panah penempatan.
5. **Format Halaman** — Membuka [Pengaturan Halaman](../styling-and-layout/page-setup.md) untuk memilih `Sesuai Layar` atau ukuran cetak fisik (`Letter`, `A4`, kustom) serta orientasi.

Jika semuanya sudah sesuai, klik **Buat Manual**.

> **Tips:** Ingin melewati panduan untuk model sederhana atau selalu langsung masuk ke ruang kerja? Atur **Tampilkan Panduan Impor saat Impor** (`Selalu`, `Saat Diperlukan`, atau `Tidak Pernah`) di [Pengaturan Aplikasi](../reference/app-settings.md).

---

## Topik Terkait

- [Pembuatan Langkah & Pembagian](./step-generation.md)
- [Pustaka Bata](../library-and-export/bricks-library.md)
- [Menyimpan Proyek & Impor Ulang Cerdas](../library-and-export/saving-and-reimporting.md)

---

[← Sebelumnya: Selamat Datang & Tur Ruang Kerja](./welcome-and-workspace.md) · [Panduan Pengguna](../README.md) · [Berikutnya: Pembuatan Langkah & Pembagian →](./step-generation.md)
