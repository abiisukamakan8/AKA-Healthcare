# 🏥 AKA2 — Alokasi Pasien dengan 0/1 Knapsack

![JavaScript](https://img.shields.io/badge/JavaScript-ES2020-F7DF1E?logo=javascript&logoColor=222) ![HTML5](https://img.shields.io/badge/HTML5-interface-E34F26?logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-responsive-1572B6?logo=css3&logoColor=white) ![Dataset](https://img.shields.io/badge/dataset-local%20CSV-08727D)

> Aplikasi web pembelajaran untuk menentukan kombinasi pasien dengan skor prioritas simulasi tertinggi dalam kapasitas bed-day terbatas, sekaligus membandingkan algoritma iteratif dan rekursif bermemoisasi.

**Deskripsi repositori:** `Website edukasi alokasi pasien dengan algoritma 0/1 Knapsack, dataset Healthcare lokal, perbandingan iteratif dan rekursif bermemoisasi, tabel, grafik, serta panduan belajar.`

> ⚠️ Skor prioritas di aplikasi adalah asumsi untuk belajar algoritma. Hasilnya bukan rekomendasi medis, alat triase, atau keputusan klinis.

## 🧭 Daftar isi

- [Tentang proyek](#-tentang-proyek)
- [Fitur](#-fitur)
- [Kesesuaian tugas dan rubrik](#-kesesuaian-tugas-dan-rubrik)
- [Cara memasang dan menjalankan](#-cara-memasang-dan-menjalankan)
- [Cara menggunakan](#-cara-menggunakan)
- [Dataset lokal](#-dataset-lokal)
- [Alur aplikasi](#-alur-aplikasi)
- [Model dan kompleksitas](#-model-dan-kompleksitas)
- [Struktur folder](#-struktur-folder)
- [Batasan dan referensi](#-batasan-dan-referensi)

## ✨ Tentang proyek

AKA2 mengikuti **Topik 103 — 0/1 Knapsack**, bidang **Kesehatan**, dengan data Healthcare Dataset yang disimpan bersama source proyek. Setiap pasien adalah satu item yang dipilih atau dilewati. Lama rawat menjadi bobot, kapasitas bed-day menjadi batas, dan skor prioritas simulasi menjadi nilai yang dimaksimalkan.

Proyek membandingkan dua cara menyelesaikan masalah yang sama:

- **Iteratif bottom-up:** mengisi tabel dynamic programming dari kasus dasar sampai semua pasien.
- **Rekursif top-down dengan memoization:** mencoba keputusan ambil/lewati dan menyimpan jawaban state agar tidak dihitung ulang.

Aplikasi memakai HTML, CSS, dan JavaScript di browser. Dataset dibaca otomatis dari `data/healthcare_dataset.csv` pada origin yang sama dengan website; pengguna tidak perlu memilih atau mengunggah berkas. Proyek tidak memerlukan framework atau paket JavaScript tambahan.

**Kelompok:** IF-49-01 · LDS  
**Anggota:** 1012500125 — Muhamad Habibi Nur Rahman; 1012500395 — Aulya Zhalzabillah.

## 🎛️ Fitur

- Dataset Healthcare lokal dimuat otomatis ketika website dibuka melalui server web.
- Pilih metode iteratif atau rekursif bermemoisasi.
- Atur jumlah pasien `n` dan kapasitas `W`.
- Lihat skor optimum, kapasitas terpakai, jumlah pasien terpilih, waktu, serta rincian alokasi.
- Bandingkan waktu kedua metode lewat tabel dan grafik.
- Uji pola dataset, kasus ringan, dan kasus padat untuk mengamati jumlah state memoization.
- Antarmuka responsif untuk laptop dan ponsel.

## ✅ Kesesuaian tugas dan rubrik

Dokumen tugas meminta antarmuka utama, pilihan algoritma, input size, tabel perbandingan running time, dan visualisasi grafik. Komponen penilaian proyek juga dicocokkan dengan implementasi:

| Komponen penilaian | Bobot | Cek implementasi AKA2 |
| --- | ---: | --- |
| Implementasi algoritma iteratif | 25% | ✅ DP bottom-up, rekonstruksi pasien, dan pembandingan nilai optimum |
| Implementasi algoritma rekursif | 25% | ✅ Take/skip top-down dengan memoization dan base case |
| Berbagai ukuran input | 15% | ✅ `n` dapat diatur hingga 1.000; benchmark mencoba sampai 9 ukuran bertingkat |
| Grafik running time | 10% | ✅ Dua seri waktu dari data pada tabel; sumbu n dan ms |
| Analisis perbandingan | 15% | ✅ Waktu, operasi/state, kompleksitas waktu/ruang, dan skenario input dijelaskan |
| Kualitas presentasi | 10% | ✅ UI responsif, dokumentasi terstruktur, status dataset, alur penggunaan |

Persentase menunjukkan bobot rubrik, bukan klaim nilai akhir. Ketepatan perhitungan dan kualitas penjelasan perlu didemonstrasikan saat presentasi. **Laporan formal** yang diminta PDF tugas merupakan berkas terpisah untuk dikumpulkan melalui LMS; README dan modul ini tidak menggantikannya.

## 🚀 Cara memasang dan menjalankan

### Unduh ZIP

1. Di GitHub, pilih **Code → Download ZIP**, lalu ekstrak folder.
2. Pastikan folder `data/` dan file `data/healthcare_dataset.csv` tetap berada di dalam folder `AKA2` bersama `index.html`, `script.js`, dan `style.css`.
3. Jalankan server web lokal dari folder `AKA2`.

**macOS / Linux:**

```bash
cd /lokasi/folder/AKA2
python3 -m http.server 8000
```

**Windows:**

```powershell
cd C:\lokasi\folder\AKA2
py -m http.server 8000
```

4. Buka `http://localhost:8000` di browser. Biarkan jendela terminal server berjalan; tekan `Ctrl+C` untuk menghentikannya.
5. Pastikan badge **Dataset Healthcare lokal aktif** terlihat. Dataset akan dimuat otomatis.

> Membuka `index.html` langsung dengan alamat `file://` dapat diblokir aturan keamanan browser saat JavaScript meminta CSV. Gunakan server lokal di atas. Pada GitHub Pages, file CSV dibaca dari folder repository yang sama.

### GitHub Pages

Aktifkan GitHub Pages pada repository dan pilih branch/folder yang memuat `index.html`. Sertakan folder `data/` beserta CSV dalam commit. Buka alamat Pages yang diberikan GitHub; dataset dimuat dari alamat relatif `data/healthcare_dataset.csv`.

Untuk deployment statis tersebut, kode tidak perlu diubah selama struktur folder dipertahankan. Python server hanya diperlukan saat berjalan lokal. File CSV dalam repository publik dapat diakses publik; jangan unggah data pasien pribadi atau rahasia.

## 🧑‍💻 Cara menggunakan

1. Jalankan website melalui server lokal atau GitHub Pages. Tunggu sampai status dataset menyatakan aktif.
2. Pilih **Algoritma solusi**: iteratif bottom-up atau rekursif memoization.
3. Atur **Ukuran input (n)** dari 1 sampai 1.000 pasien.
4. Atur **Kapasitas (W)** dari 5 sampai 200 bed-day.
5. Tekan **Cari alokasi pasien** untuk menghitung kombinasi optimum dan melihat ringkasan serta rincian pasien.
6. Pilih **Pola data perbandingan**: `Dataset Healthcare lokal`, `Kasus ringan rekursif`, atau `Kasus padat rekursif`.
7. Tekan **Bandingkan waktu** untuk memperbarui grafik dan tabel pada ukuran input sampai n.
8. Baca grafik: sumbu X = jumlah pasien; sumbu Y = waktu rata-rata milidetik; biru = iteratif dan jingga = rekursif. Cocokkan titik dengan baris `n` yang sama di tabel.
9. Buka **Rincian pasien** untuk membaca lama rawat, skor prioritas, dan status alokasi.

Benchmark melakukan satu pemanasan dan lima pengukuran per algoritma pada setiap titik, lalu menampilkan rata-rata waktu. Angka waktu dapat berubah menurut perangkat dan beban browser.

## 📦 Dataset lokal

File `data/healthcare_dataset.csv` berisi 55.500 baris data. Saat dibaca, aplikasi memproses paling banyak 1.000 baris pasien pertama agar ukuran input rekursif tetap praktis. Dataset dimuat otomatis melalui `fetch('data/healthcare_dataset.csv')` ketika halaman dibuka. Data diproses di browser dan tidak dikirim ke server lain.

Aplikasi menggunakan kolom berikut:

| Kolom dataset | Penggunaan |
| --- | --- |
| `Name` | Label nama pasien pada rincian |
| `Medical Condition` | Kondisi untuk konteks pasien |
| `Date of Admission` | Awal perhitungan lama rawat |
| `Discharge Date` | Akhir perhitungan lama rawat |
| `Admission Type` | Dipetakan ke skor prioritas simulasi |

Bobot dihitung sebagai selisih tanggal keluar dan tanggal masuk dalam hari. Durasi nol dibuat minimal 1 bed-day. Skor simulasi: Emergency 100, Urgent 80, Newborn 70, Elective 50, dan jenis lain 60. Ini adalah asumsi demonstrasi, bukan penilaian klinis.

## 🔄 Alur aplikasi

```mermaid
flowchart TD
  A([Buka website dari server]) --> B[Fetch CSV lokal di folder data]
  B --> C[Parse header dan 1.000 baris pertama]
  C --> D[Hitung bed-day dan skor simulasi]
  D --> E[Tampilkan status dataset aktif]
  E --> F{Pilih tindakan}
  F -->|Cari alokasi| G[Pilih metode, n, dan W]
  G --> H[Hitung optimum dan rekonstruksi pasien]
  H --> I[Tampilkan metrik dan rincian]
  F -->|Bandingkan waktu| J[Ukur iteratif dan rekursif pada n bertingkat]
  J --> K[Tampilkan tabel operasi/waktu dan grafik]
```

## 🧮 Model dan kompleksitas

Untuk pasien ke-i: `wᵢ` adalah bed-day, `vᵢ` skor, `xᵢ` bernilai 0 atau 1, dan `W` kapasitas.

```text
Maksimalkan   jumlah(vᵢ × xᵢ)
Dengan syarat jumlah(wᵢ × xᵢ) ≤ W, xᵢ ∈ {0,1}
```

`DP[i][c]` adalah nilai maksimum untuk `i` pasien pertama pada kapasitas `c`:

```text
DP[0][c] = 0
Jika wᵢ > c: DP[i][c] = DP[i-1][c]
Jika wᵢ ≤ c: DP[i][c] = max(DP[i-1][c], vᵢ + DP[i-1][c-wᵢ])
```

**Iteratif:** mengisi tepat `n×(W+1)` sel, lalu backtracking O(n). Waktu O(nW), ruang tabel O(nW). Contoh `n=36`, `W=90`: `36×91=3.276` sel DP.

**Rekursif dengan memoization:** state adalah `(indeks pasien, kapasitas sisa)`. Setiap state non-dasar dihitung sekali; waktu terburuk O(nW), ruang memo O(nW), dan stack O(n). Counter rekursif menghitung cache miss state non-dasar yang dikunjungi, sehingga nilainya berubah menurut data.

Counter state hanya menghitung cache miss. Implementasi juga menginisialisasi seluruh tabel memo `(n+1)×(W+1)`, sehingga waktu solver lengkap tetap `Θ(nW)` dan ruang memo `Θ(nW)` meskipun angka state pada pola ringan lebih kecil. Penurunan rumus dan contoh hitung menurut materi kuliah ada di panduan belajar.

Kolom operasi/state adalah ukuran kerja model, bukan seluruh instruksi mesin. Kolom milidetik mengukur waktu nyata di browser. Untuk trace, recurrence, dan source per fungsi, baca **[Panduan Belajar AKA2 (Markdown)](Panduan_Belajar_AKA2.md)** atau **[Panduan Belajar AKA2 (PDF)](Panduan_Belajar_AKA2.pdf)**.

## 🗂️ Struktur folder

```text
AKA2/
├── data/
│   └── healthcare_dataset.csv
├── index.html
├── script.js
├── style.css
├── README.md
├── Panduan_Belajar_AKA2.md
└── Panduan_Belajar_AKA2.pdf
```

- `data/healthcare_dataset.csv` adalah dataset lokal yang dimuat otomatis.
- `index.html` membentuk antarmuka dan tabel.
- `script.js` memuat dan memetakan dataset, menjalankan solver, benchmark, grafik, dan interaksi.
- `style.css` mengatur font, warna, grid, tombol, tabel, dan tata letak responsif.
- `Panduan_Belajar_AKA2.md` adalah naskah modul yang dapat diedit.
- `Panduan_Belajar_AKA2.pdf` adalah modul untuk dibaca atau dicetak.

## ⚠️ Batasan dan referensi

- Batas data aktif `n=1.000` dan kapasitas `W=200` menjaga aplikasi praktis di browser.
- Dataset harus disertakan di folder `data/`; website perlu dibuka melalui HTTP(S) agar `fetch()` dapat membaca berkas relatif.
- Model menganggap pasien independen dan memakai bobot/skor bulat; kondisi klinis nyata tidak dimodelkan.
- Waktu benchmark bergantung pada browser, perangkat, dan beban sistem.

**Referensi:** Deskripsi Tugas Besar Analisis Kompleksitas Algoritma, Semester Ganjil 2026/2027; Topik 103 — 0/1 Knapsack, Kesehatan; [Healthcare Dataset (Kaggle)](https://www.kaggle.com/datasets/prasad22/healthcare-dataset).
