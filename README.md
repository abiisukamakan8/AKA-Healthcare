# 🏥 AKA2 — Alokasi Pasien dengan 0/1 Knapsack

![JavaScript](https://img.shields.io/badge/JavaScript-ES2020-F7DF1E?logo=javascript&logoColor=222) ![HTML5](https://img.shields.io/badge/HTML5-interface-E34F26?logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-responsive-1572B6?logo=css3&logoColor=white) ![Dependencies](https://img.shields.io/badge/dependency-none-2E8B57)

> Aplikasi web edukasi untuk memilih kombinasi pasien dengan skor prioritas simulasi tertinggi di bawah kapasitas bed-day terbatas, kemudian membandingkan cara iteratif dan rekursif bermemoisasi menyelesaikannya.

**Deskripsi repositori:** `Aplikasi web 0/1 Knapsack untuk simulasi alokasi pasien, dengan input CSV, algoritma iteratif dan rekursif, tabel pengukuran, grafik, dan panduan belajar lengkap.`

> ⚠️ Skor prioritas merupakan asumsi untuk pembelajaran algoritma. Hasil aplikasi bukan rekomendasi medis, alat triase, atau keputusan klinis.

## 🧭 Daftar isi

- [Tentang proyek](#-tentang-proyek)
- [Fitur](#-fitur)
- [Kesesuaian tugas](#-kesesuaian-tugas)
- [Cara memasang](#-cara-memasang)
- [Cara menggunakan](#-cara-menggunakan)
- [Format CSV](#-format-csv)
- [Alur aplikasi](#-alur-aplikasi)
- [Model dan kompleksitas](#-model-dan-kompleksitas)
- [Struktur folder](#-struktur-folder)
- [Batasan dan referensi](#-batasan-dan-referensi)

## ✨ Tentang proyek

Proyek ini mengikuti **Topik 103 — 0/1 Knapsack**, bidang **Kesehatan**, dengan contoh data dari [Healthcare Dataset (Kaggle)](https://www.kaggle.com/datasets/prasad22/healthcare-dataset). Setiap pasien diperlakukan sebagai item yang hanya bisa dipilih sekali. Lama rawat adalah bobot, kapasitas bed-day adalah batas, dan skor prioritas simulasi adalah nilai yang dimaksimalkan.

Dua implementasi menyelesaikan masalah yang sama:

- **Iteratif bottom-up:** mengisi tabel dynamic programming dari kasus dasar hingga semua pasien.
- **Rekursif top-down + memoization:** membandingkan keputusan ambil/lewati dan menyimpan hasil setiap state agar tidak dihitung berulang.

Aplikasi berjalan di browser memakai HTML, CSS, dan JavaScript. Tidak memerlukan instalasi paket atau framework. CSV dibaca di perangkat pengguna dan tidak dikirim ke server.

**Kelompok:** IF-49-01 · LDS  
**Anggota:** 1012500125 — Muhamad Habibi Nur Rahman; 1012500395 — Aulya Zhalzabillah.

## 🎛️ Fitur

- Pilih metode iteratif atau rekursif bermemoisasi.
- Atur jumlah pasien `n` dan kapasitas `W`.
- Muat CSV, lihat konfirmasi nama file dan jumlah pasien.
- Lihat nilai prioritas maksimum dan rincian pasien terpilih.
- Bandingkan waktu, operasi sel/state, tabel, dan grafik.
- Gunakan pola data dataset, ringan, dan padat untuk melihat perubahan state memoization.
- Gunakan tampilan responsif pada laptop maupun ponsel.

## ✅ Kesesuaian tugas

| Kriteria pada dokumen tugas | Hasil di AKA2 |
| --- | --- |
| Antarmuka utama | ✅ Panel pengaturan, metrik hasil, grafik, dan rincian pasien |
| Pilihan iteratif/rekursif | ✅ Dropdown metode |
| Input size | ✅ `n` dapat diatur dari 1 hingga 1.000 pasien |
| Tabel running time | ✅ Tabel waktu dan jumlah sel/state |
| Grafik running time | ✅ Grafik dengan sumbu jumlah pasien dan waktu milidetik |
| Analisis perbandingan | ✅ Dua pola benchmark serta uraian kompleksitas di panduan |
| Kualitas presentasi | ✅ UI responsif, status CSV, README dan modul belajar terstruktur |

Laporan formal yang disyaratkan dokumen tugas merupakan berkas terpisah untuk dikumpulkan melalui LMS. README dan modul teknis ini membantu mempelajari proyek, tetapi tidak menggantikan laporan tersebut.

## 🚀 Cara memasang

### Unduh ZIP dari GitHub

1. Buka repositori lalu tekan **Code → Download ZIP**.
2. Ekstrak ZIP ke folder yang mudah ditemukan, misalnya `Documents/AKA2`.
3. Pastikan `index.html`, `style.css`, dan `script.js` berada bersama dalam satu folder.
4. Buka `index.html` memakai Chrome, Edge, Firefox, atau Safari.
5. Data simulasi langsung ditampilkan. Tidak ada langkah build atau instalasi tambahan.

### GitHub Pages

Untuk melihat aplikasi sebagai situs, aktifkan GitHub Pages pada repository dan arahkan ke branch/folder yang berisi `index.html`. Setelah dipublikasikan, buka alamat Pages yang diberikan GitHub.

## 🧑‍💻 Cara menggunakan

1. Buka halaman. Data simulasi siap digunakan.
2. Pilih **Algoritma solusi**: iteratif bottom-up atau rekursif memoization.
3. Atur **Ukuran input (n)** dari 1 sampai 1.000 pasien.
4. Atur **Kapasitas (W)** dari 5 sampai 200 bed-day.
5. Untuk menggunakan data sendiri, pilih CSV lalu tekan **Muat dataset CSV**. Pastikan badge status menampilkan nama file dan jumlah pasien.
6. Tekan **Cari alokasi pasien** untuk melihat nilai prioritas, kapasitas terpakai, jumlah pasien, waktu, dan rincian alokasi.
7. Pilih **Pola data perbandingan**: `Dataset pasien`, `Kasus ringan rekursif`, atau `Kasus padat rekursif`.
8. Tekan **Bandingkan waktu** untuk memperbarui grafik dan tabel pada ukuran input bertingkat sampai n.
9. Baca grafik: sumbu X = jumlah pasien; sumbu Y = waktu rata-rata (ms); biru = iteratif dan jingga = rekursif. Cocokkan setiap titik dengan baris n yang sama pada tabel.
10. Buka **Rincian pasien** untuk membaca bed-day, prioritas, dan status alokasi.

Benchmark melakukan satu pemanasan dan lima pengukuran per titik, kemudian menampilkan rata-ratanya. Angka waktu dapat berbeda menurut perangkat dan beban browser.

## 📄 Format CSV

CSV memiliki satu baris header dan setidaknya satu baris data. Urutan kolom bebas. Nama header dinormalisasi sebelum dicocokkan.

Kolom bobot yang dikenali: `weight`, `bed_day`, `bed_days`, `length_of_stay_days`, `length_of_stay`, `time_in_hospital`. Kolom nilai prioritas opsional: `value`, `priority`, `priority_score`.

```csv
Medical Condition,weight,priority
Cancer,5,100
Asthma,3,80
Diabetes,8,50
```

Untuk Healthcare Dataset, aplikasi juga dapat menghitung lama rawat dari `Date of Admission`/`Admission Date` dan `Discharge Date`; `Admission Type` dipakai untuk prioritas simulasi. Label pasien dapat berasal dari `Medical Condition`, `Primary Diagnosis`, atau `Name`.

| Tipe admisi | Skor simulasi |
| --- | ---: |
| Emergency | 100 |
| Urgent | 80 |
| Newborn | 70 |
| Elective | 50 |
| Selainnya atau kosong | 60 |

Format tanggal ISO (`YYYY-MM-DD`) dan bulan/hari/tahun (`MM/DD/YYYY`, `MM-DD-YYYY`) dikenali. Bobot dan nilai harus bilangan bulat positif. Baris tidak valid dilewati dan paling banyak 1.000 pasien valid digunakan. Durasi rawat minimal satu bed-day.

## 🔄 Alur aplikasi

```mermaid
flowchart TD
  A([Buka index.html]) --> B[Data simulasi siap]
  B --> C{Pilih tindakan}
  C -->|Muat CSV| D[Pilih berkas dan klik Muat dataset CSV]
  D --> E[Parse dan validasi kolom/data]
  E --> F{Ada pasien valid?}
  F -->|Tidak| G[Tampilkan pesan; data lama dipertahankan]
  F -->|Ya| H[Tampilkan badge file dan jumlah pasien]
  H --> C
  C -->|Cari alokasi| I[Pilih metode, n, W]
  I --> J[Hitung optimum dan rekonstruksi pasien]
  J --> K[Tampilkan ringkasan dan rincian]
  C -->|Bandingkan| L[Ukur dua algoritma pada n bertingkat]
  L --> M[Tampilkan tabel, operasi, dan grafik]
```

## 🧮 Model dan kompleksitas

Untuk pasien ke-i: `wᵢ` adalah bed-day, `vᵢ` adalah skor, `xᵢ` bernilai 0 atau 1, dan `W` adalah kapasitas.

```text
Maksimalkan   jumlah(vᵢ × xᵢ)
Dengan syarat jumlah(wᵢ × xᵢ) ≤ W, xᵢ ∈ {0,1}
```

`DP[i][c]` berarti nilai maksimum untuk `i` pasien pertama pada kapasitas `c`:

```text
DP[0][c] = 0
Jika wᵢ > c: DP[i][c] = DP[i-1][c]
Jika wᵢ ≤ c: DP[i][c] = max(DP[i-1][c], vᵢ + DP[i-1][c-wᵢ])
```

### Iteratif

Loop pasien berjalan `n` kali; loop kapasitas berjalan `W+1` kali (dari 0 sampai W). Jumlah sel yang dihitung adalah `n×(W+1)`. Setelah itu, rekonstruksi solusi memeriksa paling banyak n baris.

```text
Waktu: O(n(W+1) + n) = O(nW)
Ruang tabel DP: (n+1)(W+1) = O(nW)
Contoh n=36, W=90: 36×91 = 3.276 sel
```

### Rekursif dengan memoization

Tanpa memoization, percabangan ambil/lewati dapat menghitung ulang state dan tumbuh mendekati `O(2ⁿ)`. Memo menyimpan jawaban setiap pasangan `(indeks pasien, kapasitas sisa)`, sehingga state non-dasar dihitung paling banyak sekali.

```text
Waktu terburuk: O(nW)
Ruang memo: O(nW)
Kedalaman stack: O(n)
```

Pada kasus ringan, bobot melebihi W dan sedikit state dijelajahi. Pada kasus padat, bobot 1 membuat banyak kapasitas sisa terjangkau. Nilai milidetik adalah pengukuran perangkat, bukan bukti kompleksitas asimtotik.

Untuk perhitungan tangan yang lebih rinci, tabel keputusan, trace rekursif, serta penjelasan syntax per fungsi, buka modul **[Panduan Belajar AKA2 (Markdown)](Panduan_Belajar_AKA2.md)** atau **[Panduan Belajar AKA2 (PDF)](Panduan_Belajar_AKA2.pdf)**.

## 🗂️ Struktur folder

```text
AKA2/
├── index.html
├── style.css
├── script.js
├── README.md
├── Panduan_Belajar_AKA2.md
└── Panduan_Belajar_AKA2.pdf
```

- `index.html` membentuk elemen UI dan tabel.
- `style.css` mengatur font, warna, grid, tombol, tabel, dan tata letak responsif.
- `script.js` mengelola CSV, dua solver, benchmark, grafik canvas, dan interaksi.
- `Panduan_Belajar_AKA2.md` adalah naskah modul yang dapat diedit.
- `Panduan_Belajar_AKA2.pdf` adalah modul untuk dibaca atau dicetak.

## ⚠️ Batasan dan referensi

- Batas input adalah `n=1.000` dan `W=200` agar penggunaan browser tetap praktis.
- Model menganggap pasien independen dan memakai bobot/nilai bulat; kondisi klinis nyata tidak dimodelkan.
- Dataset CSV berada di memori halaman dan hilang ketika halaman dimuat ulang.
- Hasil pengukuran bergantung browser, perangkat, dan beban sistem.

**Referensi:** Deskripsi Tugas Besar Analisis Kompleksitas Algoritma, Semester Ganjil 2026/2027; Topik 103 — 0/1 Knapsack, Kesehatan; [Healthcare Dataset (Kaggle)](https://www.kaggle.com/datasets/prasad22/healthcare-dataset).
