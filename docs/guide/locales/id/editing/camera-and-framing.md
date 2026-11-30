[Panduan Pengguna](../README.md) › Menyunting Manual Anda

# Kamera & Pembingkaian Langkah

Atur sudut pandang, balik sisi bawah, zoom, dan pemotongan untuk langkah mana saja—atau salin sudut pandang kamera ke suatu rentang langkah—tanpa memengaruhi tata letak halaman berikutnya.

---

## Optimasi Kamera Otomatis

Saat manual Anda dibuat, Brick Instruction Works menjalankan optimasi Viterbi global untuk memilih sudut pandang isometrik 3/4 kanonis (termasuk balik sisi bawah saat diperlukan) yang menjaga komponen yang baru ditambahkan tetap terlihat jelas sambil meminimalkan rotasi model yang tidak perlu. Ikon indikator rotasi muncul secara otomatis setiap kali sudut pandang berubah antar langkah.

---

## Mengatur Kamera Satu Langkah

1. Buka halaman langkah lalu klik **Langkah** di Dok Mode bawah (atau tekan `3`).
2. Pada halaman multi-langkah, klik chip langkah (`Langkah 1`, `Langkah 2`, …) atau tekan `[` / `]` untuk memilih langkah yang ingin disunting.
3. Pastikan tab **Kamera** terpilih:

![Kartu mengambang Mode Langkah dengan seret 3D langsung untuk memutar, tampilan Atas/Bawah, tombol rotasi, zoom, pembingkaian, dan Terapkan Kamera ke Langkah](../../../../images/guide/desktop/step-mode.png)

Dari tab **Kamera**, Anda dapat:

- **Seret model 3D untuk memutar** — Klik dan seret langsung pada rakitan 3D langkah tersebut untuk mengunci sudut kustom mana saja.
- **Tampilan (`Atas` / `Bawah`)** (`F`) — Balik antara sudut pandang atas (`+30°`) dan sisi bawah (`−30°`).
- **Putar (`−90°` / `+90°`)** (`Q` / `E`) — Putar dengan mulus di antara sudut pandang isometrik 90° kanonis.
- **Zoom (`−` / `+`)** — Perbesar atau perkecil model aktif di dalam slot langkahnya.
- **Pembingkaian** — Pilih antara **Otomatis**, **Close-Up**, **Potongan Regional** (berfokus rapat pada area tempat komponen baru dipasang), atau **Model Penuh**.
- **Atur Ulang** (`R`) — Muncul di samping tombol rotasi setiap kali penimpaan kamera kustom aktif sehingga Anda dapat mengembalikan kamera otomatis dengan satu klik.

> **Catatan:** Perhatikan lencana cakupan `Langkah Ini`—suntingan kamera tetap terikat pada `StepId` semantik langkah tersebut, sehingga menambahkan atau memecah langkah sebelumnya tidak pernah menggeser penimpaan kamera Anda ke langkah yang salah.

---

## Menerapkan Kamera ke Beberapa Langkah

Untuk menjaga sudut yang konsisten pada serangkaian langkah, klik **Terapkan Kamera ke Langkah…** di bagian bawah kartu Kamera:

![Dialog Terapkan Kamera ke Langkah untuk menyalin sudut pandang ke rentang langkah](../../../../images/guide/desktop/apply-camera-range.png)

- Gunakan **penggeser rentang dua pegangan**, tombol pilih cepat (**Langkah Ini dan Seterusnya**, **Submodel Ini**, **Semua Langkah**), atau klik / `Shift+Klik` baris langkah satuan untuk membuat pilihan berurutan maupun tidak berurutan.
- Secara opsional centang **Salin juga Zoom & Pembingkaian** untuk menduplikasi sudut pandang sekaligus pembingkaian ke semua langkah terpilih.
- Klik **Terapkan Kamera ke N Langkah** untuk menerapkannya dalam satu tindakan yang dapat diurungkan.

---

## Topik Terkait

- [Pemisah Halaman, Penggabungan & Catatan Langkah](./page-breaks-and-layout.md)
- [Halaman Sampul Depan & Rakitan Selesai](./cover-and-complete-pages.md)
- [Pintasan Keyboard](../reference/keyboard-shortcuts.md)

---

[← Sebelumnya: Navigasi Halaman & Langkah](../getting-started/navigating-pages.md) · [Panduan Pengguna](../README.md) · [Berikutnya: Pemisah Halaman, Penggabungan & Catatan Langkah →](./page-breaks-and-layout.md)
