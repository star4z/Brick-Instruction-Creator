[Panduan Pengguna](../README.md) › Pustaka, Proyek & Ekspor

# Menyimpan Proyek & Impor Ulang Cerdas

Jaga pekerjaan Anda tetap aman secara otomatis di browser, arsipkan file proyek `.biw` portabel, dan impor ulang model yang diperbarui tanpa kehilangan tata letak manual Anda.

---

## Simpan Otomatis Browser

Saat Anda bekerja, Brick Instruction Works secara otomatis menyimpan manual aktif Anda ke penyimpanan lokal **IndexedDB** browser. Jika Anda menyegarkan halaman atau menutup dan membuka kembali tab browser, manual Anda akan terbuka kembali tepat di tempat terakhir Anda meninggalkannya.

> **Tips:** Simpan otomatis browser sangat praktis untuk sesi aktif, tetapi selalu ekspor file proyek `.biw` untuk cadangan jangka panjang atau berbagi antar perangkat.

---

## Mengekspor & Membuka Proyek `.biw`

1. Klik **Ekspor proyek (.biw)** di Menu Samping kiri (atau tekan `Ctrl/⌘+S`).
2. Untuk membuka kembali proyek tersimpan nanti, klik **Impor Proyek** di layar Selamat Datang, klik **Impor Model atau Proyek…** di Menu Samping (`Ctrl/⌘+O`), atau seret dan jatuhkan file `.biw` ke jendela aplikasi.

### Apa yang Disimpan di Dalam File `.biw`?

File `.biw` adalah arsip portabel mandiri yang berisi:

- Model bata sumber Anda dan hierarki langkah yang dihasilkan.
- Setiap penimpaan semantik per langkah (sudut kamera kustom, zoom/pembingkaian, offset komponen terurai `X/Y/Z`, panah penempatan yang dipaksa/disembunyikan, pose engsel, pemisah halaman tersemat, dan catatan langkah).
- Pengaturan Halaman, Grup Rentang Langkah, metadata Sampul/Sampul Belakang, logo pembuat, dan tema kustom aktif (termasuk font kustom yang diunggah).
- Bentuk komponen `.dat` tersemat dan stiker cetak yang digunakan oleh model agar proyek terbuka dengan bersih di komputer lain—bahkan saat offline.

---

## Perbandingan Impor Ulang Cerdas

Menemukan perbaikan struktur kecil pada MOC Anda setelah satu jam menyempurnakan sudut kamera dan pemisah halaman? Anda tidak perlu mengulang dari awal:

1. Perbarui dan simpan file `.io`, `.ldr`, atau `.mpd` Anda di BrickLink Studio atau editor LDraw Anda.
2. Dengan manual yang ada tetap terbuka di Brick Instruction Works, klik **Impor Model atau Proyek…** (`Ctrl/⌘+O`) lalu pilih file yang telah diperbarui.
3. Brick Instruction Works mencocokkan langkah yang tidak berubah secara semantik berdasarkan komposisi komponennya dan mempertahankan sudut kamera, pemisah halaman, pergeseran presentasi, dan pengaturan tema pada setiap langkah yang cocok.

---

## Topik Terkait

- [Mengimpor Model & Panduan Impor](../getting-started/importing-models.md)
- [Ekspor & Cetak](./exporting-and-printing.md)
- [Kamera & Pembingkaian Langkah](../editing/camera-and-framing.md)

---

[← Sebelumnya: Ekspor & Cetak](./exporting-and-printing.md) · [Panduan Pengguna](../README.md) · [Berikutnya: Pengaturan Aplikasi →](../reference/app-settings.md)
