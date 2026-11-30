[Panduan Pengguna](../README.md) › Pustaka, Proyek & Ekspor

# Ekspor & Cetak

Ekspor manual yang sudah selesai sebagai PDF siap cetak, penampil HTML 3D Interaktif offline mandiri, hasil cetak browser, atau file model LDraw / Studio berlangkah.

---

## Membuka Ekspor & Cetak

Klik **Ekspor** di bilah tindakan kanan atas (atau **Ekspor & Cetak** di Menu Samping, atau tekan `Ctrl/⌘+P`):

![Modal Ekspor dan Cetak yang menampilkan ekspor PDF, HTML 3D Interaktif, Pratinjau Penampil 3D, Cetak, LDraw MPD, dan Studio IO](../../../../images/guide/desktop/export-modal.png)

Header menampilkan ringkasan langsung dari format kertas aktif, dimensi, jumlah total halaman, dan pengaturan buklet (seperti *Nomor halaman tepi luar buklet*).

---

## Format Ekspor

### Ekspor ke PDF

Menghasilkan dokumen streaming **PDF 1.4** beresolusi tinggi dan siap cetak langsung di browser:

- Menyertakan marka buku daftar isi PDF, tautan yang dapat diklik (termasuk tautan atribusi Sampul/Sampul Belakang), serta **teks yang dapat dicari dengan `Ctrl+F`** (nomor langkah dan ID komponen).
- Melakukan streaming halaman demi halaman agar tetap aman memori di browser desktop maupun iOS Safari / WebView.
- Di perangkat seluler, menawarkan tombol bawaan **Bagikan / Simpan / AirPrint** di samping unduhan langsung.

### Ekspor Penampil 3D Interaktif (HTML)

Mengekspor satu file `.html` offline mandiri yang dapat dibuka siapa saja di browser web—tanpa instalasi atau koneksi internet:

- Menghilangkan duplikasi mesh komponen WebGL dan menyematkan stiker cetak agar ukuran file tetap ringkas.
- Memungkinkan perakit secara bebas **memutar, menggeser, dan memperbesar/memperkecil dalam 3D** pada setiap halaman langkah, halaman Sampul, dan halaman Rakitan Selesai, serta menyertakan **Pencari Komponen** interaktif.

### Pratinjau Penampil 3D Interaktif

Meluncurkan Penampil 3D Interaktif yang persis sama seketika dalam hamparan pratinjau layar penuh di dalam Brick Instruction Works (juga dapat diakses langsung dari Menu Samping), dengan tombol **Unduh HTML** di sudut kanan atas.

### Cetak

Memicu dialog cetak bawaan browser Anda menggunakan gaya halaman `@media print` yang bersih, menyembunyikan seluruh antarmuka editor dan mempertahankan dimensi halaman yang tepat.

### LDraw (`.mpd`) & Studio (`.io`)

Mengekspor kembali model bata Anda beserta seluruh langkah terhitung, bab submodel, dan pengaturannya agar Anda dapat melanjutkan penyuntingan di alat LDraw atau BrickLink Studio.

---

## Topik Terkait

- [Menyimpan Proyek & Impor Ulang Cerdas](./saving-and-reimporting.md)
- [Pengaturan Halaman & Tata Letak Buklet](../styling-and-layout/page-setup.md)
- [Ergonomi Seluler & Sentuh](../reference/mobile-and-touch.md)

---

[← Sebelumnya: Pustaka Bata](./bricks-library.md) · [Panduan Pengguna](../README.md) · [Berikutnya: Menyimpan Proyek & Impor Ulang Cerdas →](./saving-and-reimporting.md)
