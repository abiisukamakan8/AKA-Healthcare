# MODUL BELAJAR AKA2
## Alokasi Pasien dengan Algoritma 0/1 Knapsack

**Panduan memahami studi kasus, memakai aplikasi, membaca algoritma, menghitung kompleksitas di kertas, dan menelusuri seluruh source code AKA2.**

> Skor prioritas dalam aplikasi adalah asumsi simulasi pembelajaran. Hasilnya bukan rekomendasi medis, keputusan triase, atau panduan perawatan pasien.

## Cara memakai modul

Baca berurutan: masalah → contoh hitung → algoritma → kompleksitas → cara memakai website → penjelasan kode per bagian → lampiran source code utuh. Penjelasan tiap fungsi ada sebelum lampiran file. Lampiran menyalin isi `index.html`, `style.css`, dan `script.js` lengkap supaya kode yang dibaca cocok dengan proyek.

## Tujuan belajar

Setelah mempelajari modul ini, mahasiswa diharapkan bisa:

1. Memetakan bobot, nilai, dan kapasitas pada masalah 0/1 Knapsack.
2. Menjelaskan mengapa iteratif dan rekursif bermemoisasi menghitung masalah yang sama dengan cara berbeda.
3. Menulis recurrence dan mengisi contoh tabel DP di kertas.
4. Menghitung waktu dan ruang sebagai fungsi `n` dan `W`.
5. Membaca hasil, benchmark, grafik, dan jumlah operasi/state pada AKA2.
6. Menjelaskan fungsi-fungsi utama source code JavaScript, HTML, dan CSS saat coding on the spot.

## Ringkasan satu menit

AKA2 adalah aplikasi web yang membantu memahami keputusan alokasi pada kapasitas terbatas. Setiap pasien dipilih sepenuhnya atau dilewati. Lama rawat menjadi bobot, skor prioritas menjadi nilai, dan kapasitas bed-day menjadi batas. Aplikasi membaca dataset CSV yang tersimpan di folder proyek, lalu menghitung solusi dengan **iteratif bottom-up** atau **rekursif top-down dengan memoization** dan menampilkan pasien terpilih. Pengguna dapat mengukur waktu kedua pendekatan lewat grafik dan tabel.

```text
Muat otomatis data/healthcare_dataset.csv
        ↓
Parse hingga 1.000 pasien dan bentuk (ID, kondisi, bed-day, prioritas)
        ↓
Pilih algoritma + ukuran n + kapasitas W
        ↓
Hitung nilai optimum dan pasien terpilih
        ↓
Ringkasan + rincian pasien
        ↓
Benchmark dua algoritma + tabel + grafik
```

# 1. Masalah dan analogi

Misalkan rumah sakit simulasi memiliki `W` bed-day untuk periode tertentu dan terdapat `n` pasien yang dapat dipertimbangkan. Pasien ke-i membutuhkan `wᵢ` bed-day dan memiliki skor prioritas `vᵢ`. Kita ingin memilih pasien utuh agar jumlah skor sebesar mungkin tanpa memakai kapasitas melebihi W.

| Istilah 0/1 Knapsack | Makna pada AKA2 |
| --- | --- |
| Item/barang | Pasien |
| Bobot `wᵢ` | Lama rawat dalam bed-day |
| Nilai `vᵢ` | Skor prioritas simulasi |
| Kapasitas `W` | Batas bed-day |
| Ambil/lewati | Dialokasikan/tidak dipilih |

### Analogi tas dengan ruang terbatas

Bayangkan sebuah tas hanya mampu membawa 8 kg. Kita memiliki empat barang; setiap barang mempunyai berat dan poin manfaat. Barang tidak boleh dipotong. Kita harus memilih kombinasi yang poinnya paling besar tanpa membuat tas kelebihan berat. Barang paling berharga belum tentu pilihan terbaik jika terlalu berat; beberapa barang kecil bisa memberi total poin lebih tinggi.

Pada aplikasi, tas adalah kapasitas rawat. Barang adalah pasien. Bobot adalah hari rawat, nilai adalah skor prioritas simulasi. Kita mencari kombinasi terbaik, bukan sekadar mengurutkan pasien berdasarkan nilai.

### Asumsi model

- Keputusan setiap pasien adalah 0 atau 1: satu pasien dipilih sekali atau dilewati.
- Bobot dan nilai berupa bilangan bulat positif.
- Tidak ada ketergantungan antar pasien dalam model.
- `W` bernilai 5 sampai 200; `n` paling banyak 1.000 pada aplikasi.
- Skor Emergency 100, Urgent 80, Newborn 70, Elective 50, selainnya 60 adalah asumsi demonstrasi.
- Skor tersebut tidak menggambarkan kebijakan prioritas medis nyata.

# 2. Model matematis

Variabel keputusan `xᵢ` bernilai 1 bila pasien i dipilih dan 0 bila dilewati.

```text
Maksimalkan    jumlah(vᵢ × xᵢ), untuk i = 1..n
Dengan syarat  jumlah(wᵢ × xᵢ) ≤ W
               xᵢ ∈ {0, 1}
```

Definisikan `DP[i][c]` sebagai nilai prioritas maksimum dari `i` pasien pertama dengan kapasitas `c`.

```text
DP[0][c] = 0

Jika wᵢ > c:
    DP[i][c] = DP[i-1][c]

Jika wᵢ ≤ c:
    DP[i][c] = max(DP[i-1][c], vᵢ + DP[i-1][c-wᵢ])
```

Dua kandidat pada fungsi `max` berarti:

1. **Lewati pasien i:** hasilnya `DP[i-1][c]`.
2. **Ambil pasien i:** dapatkan `vᵢ`, lalu tambah solusi terbaik pasien-pasien sebelumnya dengan kapasitas tersisa `c-wᵢ`.

Indeks pasien pada kedua solusi lanjutan adalah `i-1`, bukan `i`. Hal ini yang menjaga sifat 0/1: pasien yang sedang dipertimbangkan tidak dapat dipakai berkali-kali.

# 3. Contoh menghitung tabel dengan tangan

Contoh kecil ini hanya untuk latihan, bukan data pasien nyata. Kapasitas `W=8`.

| Pasien | Bobot `w` | Nilai `v` |
| --- | ---: | ---: |
| A | 2 | 3 |
| B | 3 | 4 |
| C | 4 | 5 |
| D | 5 | 8 |

Kolom berisi kapasitas 0 sampai 8. Baris pertama adalah belum ada pasien.

| Pasien yang dipertimbangkan | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Belum ada pasien | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| A | 0 | 0 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| A dan B | 0 | 0 | 3 | 4 | 4 | 7 | 7 | 7 | 7 |
| A, B, dan C | 0 | 0 | 3 | 4 | 5 | 7 | 8 | 9 | 9 |
| A, B, C, dan D | 0 | 0 | 3 | 4 | 5 | 8 | 8 | 11 | **12** |

### Menghitung beberapa sel

**Pasien A, kapasitas 2:** A muat. Lewati A menghasilkan 0. Ambil A menghasilkan nilai 3 + solusi kapasitas 0, yaitu 3. Pilih maksimum: 3.

```text
DP[A][2] = max(DP[0][2], 3 + DP[0][0])
          = max(0, 3 + 0)
          = 3
```

**Pasien B, kapasitas 5:** Jika B dilewati, hasil sebelumnya pada kapasitas 5 adalah 3. Jika B diambil, nilainya 4 ditambah nilai pasien sebelumnya dengan sisa kapasitas 2, yaitu 3. Nilai terbaik 7.

```text
DP[A,B][5] = max(DP[A][5], 4 + DP[A][2])
            = max(3, 4 + 3)
            = 7
```

**Pasien D, kapasitas 8:** jika D dilewati nilainya 9; jika diambil nilainya 8 ditambah nilai A, B, C pada kapasitas 3, yaitu 4. Maka nilai optimum menjadi 12.

```text
DP[A,B,C,D][8] = max(9, 8 + 4) = 12
```

### Menemukan pasien terpilih

Mulai dari sel terakhir, nilainya 12. Pada baris D nilainya berbeda dari baris sebelumnya (9), jadi D dipilih. Sisa kapasitas `8-5=3`. Baris C pada kapasitas 3 tidak berubah, jadi C dilewati. Baris B berubah dari 3 menjadi 4, jadi B dipilih. Hasilnya B+D: bobot `3+5=8`, nilai `4+8=12`.

# 4. Iteratif dan rekursif: analogi dan alur

## Iteratif bottom-up

Iteratif mengisi tabel dari kasus dasar menuju kasus besar. Analogi: seperti mengisi spreadsheet, baris demi baris. Setiap baris mempertimbangkan satu pasien tambahan; setiap kolom mewakili kapasitas sisa berbeda. Untuk setiap sel, program menyalin nilai terbaik bila pasien dilewati, lalu membandingkannya dengan nilai bila pasien diambil.

Pada akhir pengisian, `dp[n][W]` adalah nilai maksimum. Program lalu berjalan dari baris terakhir ke baris pertama. Jika isi sel sekarang berbeda dari sel pada baris sebelumnya, pasien itu dipilih dan kapasitas dikurangi bobotnya.

## Rekursif top-down dengan memoization

Fungsi `best(i,c)` menjawab pertanyaan: **“Mulai dari pasien indeks i, dengan sisa kapasitas c, berapa nilai maksimum?”** Fungsi mencoba melewati pasien dan mengambilnya (jika muat), kemudian memilih hasil terbesar.

Analogi: tutor memecah pertanyaan besar menjadi dua pertanyaan lebih kecil. Sebuah buku catatan menyimpan jawaban untuk pasangan `(i,c)`. Jika pertanyaan yang sama muncul lagi, tutor membaca jawabannya dari catatan. Inilah memoization.

Tanpa catatan, cabang yang sama berulang dan banyak pekerjaan terduplikasi. Dengan memo, setiap state non-dasar dihitung satu kali. Rekursif tetap memiliki overhead pemanggilan fungsi; untuk data kecil dapat lebih lambat walaupun jumlah state lebih sedikit.

## Jejak recursive pada contoh empat pasien

Pemanggilan awal adalah `best(0,8)`. Fungsi membuat cabang lewati A dan ambil A. Jika B diambil, beberapa jalur dapat kembali meminta nilai state seperti `(indeks C, kapasitas 3)`. Jawaban untuk state tersebut disimpan. Saat state yang sama diminta lagi, fungsi mengembalikan isi memo tanpa menelusuri subpohon ulang.

Setelah `best(0,8)` memberi 12, rekonstruksi memeriksa pasien satu per satu. Bila `best(i,c)` lebih besar dari `best(i+1,c)`, artinya mengambil pasien i memberi keuntungan; kapasitas dikurangi bobotnya.

## Kesamaan dan perbedaan praktis

Keduanya menggunakan recurrence yang sama sehingga nilai optimum harus sama. Iteratif mengunjungi seluruh sel tabel. Rekursif hanya menghitung state yang diperlukan, tetapi mengalokasikan tabel memo berukuran `(n+1)×(W+1)` dan memakai stack panggilan. Pada kasus ringan, rekursif melewati sebagian besar kombinasi kapasitas; pada kasus padat, banyak kombinasi dapat dijangkau.

# 5. Kompleksitas: cara menghitung di kertas

Bagian ini mengikuti urutan analisis yang dipakai di materi Analisis Kompleksitas Algoritma S1 Informatika Telkom: tetapkan ukuran input, pilih operasi dasar, tentukan pengaruh bentuk data, tulis hitungan dalam bentuk penjumlahan atau recurrence, selesaikan hitungan, lalu sederhanakan dengan notasi asimtotik. Untuk AKA2, ukuran input memiliki **dua parameter**: `n` pasien dan kapasitas integer `W`. Keduanya perlu disebut; menyebut `n` saja dapat menyembunyikan biaya kapasitas.

## 5.1 Urutan standar analisis

1. **Tentukan ukuran input.** Di proyek ini `n` adalah banyak pasien yang diproses dan `W` adalah kapasitas bed-day. Nilai bobot pasien juga memengaruhi state rekursif yang terjangkau.
2. **Pilih operasi dasar.** Materi kuliah memilih operasi yang paling penting atau paling sering terjadi pada bagian terdalam. Counter AKA2 memakai satu **transisi sel DP** untuk iteratif dan satu **cache miss state non-dasar** untuk rekursif. Ini model kerja yang konsisten untuk perbandingan, bukan hitungan setiap instruksi mesin.
3. **Periksa apakah hitungan hanya bergantung pada ukuran input.** Loop iteratif selalu mengunjungi semua sel. Jumlah state rekursif bergantung pula pada bobot, sehingga analisisnya perlu membahas kasus ringan, padat, dan terburuk.
4. **Tuliskan hitungan.** Untuk loop gunakan sigma/penjumlahan. Untuk rekursi sederhana gunakan recurrence beserta kondisi awal. Untuk dynamic programming bermemo, hitung state berbeda yang benar-benar bisa dicapai.
5. **Selesaikan dan sederhanakan.** Pertahankan hitungan eksak untuk memahami counter; sesudah itu gunakan O, Ω, atau Θ untuk menyatakan laju pertumbuhan saat ukuran membesar.
6. **Pisahkan hitungan operasi dari waktu perangkat.** Pendekatan materi kuliah adalah `T(n) ≈ c_op × C(n)`: `C` adalah jumlah operasi dasar dan `c_op` waktu satu operasi pada mesin tertentu. Chart AKA2 mengukur waktu nyata dalam ms; angkanya dapat berubah karena perangkat dan browser.

## 5.2 Iteratif: hitung loop dengan sigma

Bagian terdalam mengunjungi setiap kapasitas `c=0,1,...,W` untuk setiap pasien `i=1,2,...,n`. Satu pasangan `(i,c)` mengisi satu sel/transisi. Formula penjumlahan dasar kuliah menyatakan jumlah bilangan satu dari batas bawah `l` sampai batas atas `u` adalah `u-l+1`.

```text
Untuk satu pasien i:
  jumlah sel = Σ(c=0 sampai W) 1
             = W - 0 + 1
             = W+1

Untuk n pasien:
  C_iteratif(n,W) = Σ(i=1 sampai n) Σ(c=0 sampai W) 1
                  = Σ(i=1 sampai n) (W+1)
                  = (W+1) × Σ(i=1 sampai n) 1
                  = n(W+1)
```

Langkah ketiga memakai aturan mengeluarkan konstanta dari sigma. Itulah cara formal menjelaskan dua loop bersarang: loop pasien dikalikan jumlah kapasitas di setiap pasien.

**Contoh dihitung di kertas, `n=4`, `W=8`:** ada 9 kapasitas, termasuk kapasitas 0. Setiap satu dari empat baris pasien mengisi 9 sel, jadi `4×9=36` transisi.

**Contoh nilai awal aplikasi, `n=36`, `W=90`:** `90+1=91` kapasitas per pasien; `36×91=3.276` transisi. Baris DP juga mempunyai baris dasar `i=0`, sehingga ruang tabel yang dialokasikan adalah `(36+1)×(90+1)=37×91=3.367` angka. Baris dasar termasuk ruang, tetapi bukan bagian dari 3.276 transisi yang dihitung counter.

Untuk `n=177`, `W=200`, counter tepat `177×201=35.577`. Backtracking menelusuri paling banyak n pasien, jadi tambahan waktunya O(n); ia tidak menaikkan counter `operations` di kode.

### Membuktikan kelas asimtotik iteratif

Untuk `n≥1` dan `W≥1`:

```text
nW ≤ n(W+1) ≤ 2nW
```

Batas kiri menggunakan `W+1≥W`. Batas kanan benar karena `W+1≤2W` untuk `W≥1`. Jadi konstanta bawah `c₁=1` dan konstanta atas `c₂=2` membuktikan `C_iteratif(n,W) ∈ Θ(nW)`. Dengan demikian juga berlaku `O(nW)` sebagai batas atas dan `Ω(nW)` sebagai batas bawah. Pada kode, DP menggunakan `(n+1)×(W+1)` slot; ruangnya juga `Θ(nW)`.

Jangan hilangkan `+1` saat mencari jumlah sel eksak: kapasitas nol memang dilewati loop. Saat menyatakan kelas asimtotik, `W+1` dan `W` memiliki laju yang sama untuk W positif, sehingga `n(W+1)` disederhanakan menjadi `Θ(nW)`.

## 5.3 Rekursif: recurrence nilai dan jumlah state berbeda

Sebelum menghitung kompleksitas, tulis pertanyaan yang dijawab fungsi `best(i,c)`: nilai maksimum mulai dari pasien indeks `i` ketika kapasitas tersisa `c`. Jika bobot pasien ke-i adalah `wᵢ` dan nilainya `vᵢ`, recurrence **nilai optimum** adalah:

```text
F(i,c) = 0                                      jika i=n atau c=0
F(i,c) = F(i+1,c)                              jika wᵢ>c
F(i,c) = max(F(i+1,c), vᵢ+F(i+1,c-wᵢ))         jika wᵢ≤c
```

Dua baris terakhir adalah keputusan lewati dan ambil. Keduanya mengarah ke indeks pasien berikutnya. Kondisi `i=n` atau `c=0` menghentikan rekursi. Catatan penting: `F` menghitung **nilai solusi**, bukan jumlah instruksi. Untuk menghitung kerja, lihat berapa banyak state baru yang dihitung.

Karena memo key-nya pasangan `(i,c)`, state non-dasar hanya mungkin memiliki `0≤i<n` dan `1≤c≤W`. Setiap state baru ditandai satu kali oleh `operations++`; pemanggilan berikutnya untuk pasangan sama mengambil jawaban cache. Misalkan `S` adalah himpunan state non-dasar yang benar-benar terjangkau:

```text
C_miss(n,W,data)
  = Σ(i=0 sampai n-1) Σ(c=1 sampai W) I((i,c) ada di S)
  = jumlah state non-dasar berbeda yang mengalami cache miss
  ≤ Σ(i=0 sampai n-1) Σ(c=1 sampai W) 1
  = nW
```

`I(...)` bernilai 1 jika state itu terjangkau dan 0 jika tidak. Inilah alasan jumlah cache miss paling banyak `nW`, bukan `2ⁿ`: memo membuat setiap pasangan state hanya dihitung pertama kali. Pemanggilan rekursif dan cache hit masih memiliki biaya konstan, tetapi jumlah panggilan yang keluar dari state yang dihitung tetap sebanding dengan jumlah state; semuanya masuk batas O(nW).

### Kasus ringan dan padat

- **Kasus ringan yang dibuat aplikasi:** setiap `weight=W+1`, sehingga pasien tidak muat. Dari `best(0,W)` hanya cabang lewati yang dipanggil. State baru adalah `(0,W),(1,W),...,(n-1,W)`, tepat n cache miss. Untuk `n=36`, hasilnya 36 state.
- **Kasus padat:** setiap bobot 1. Jika `W≥n`, pada tingkat indeks `i` kapasitas yang dapat dicapai adalah `W,W-1,...,W-i`; jumlahnya `i+1`. Maka:

```text
C_padat(n,W) = Σ(i=0 sampai n-1) (i+1)
             = 1+2+...+n
             = n(n+1)/2

n=36, W=90:
C_padat = 36×37/2 = 666 state
```

Jika `n>W` dan semua bobot 1, tingkat awal memiliki `i+1` state sampai i mencapai W; setelah itu ada paling banyak W kapasitas positif per tingkat. Rumusnya `Σ(i=0 sampai W-1)(i+1) + (n-W)W = W(W+1)/2+(n-W)W`. Ini menunjukkan `n` dan `W` sama-sama membatasi state.
- **Batas kasus terburuk:** paling banyak n indeks pasien dikali W kapasitas positif, sehingga `C_miss≤nW`. Batas ini ketat secara asimtotik untuk keluarga input padat: jika `n≥2W` dan bobot semua pasien 1, sedikitnya `(n-W)W≥nW/2` state dapat dicapai; batas atas dan bawah sama-sama proporsional terhadap `nW`. Jadi kasus terburuk cache miss adalah `Θ(nW)`.
- **Best/worst/average:** untuk iteratif, counter sel DP sama pada semua data dengan n dan W sama, jadi best = worst = `n(W+1)` untuk metrik itu. Untuk cache miss rekursif, pola bobot mengubah hitungan: skenario ringan mendekati nilai minimum n, pola padat dapat mendekati batas `nW`. Secara umum, jika tiap input `x` memiliki peluang `P(x)`, maka `C_avg(n,W)=Σ_x P(x)C(x)`; bila q input dianggap sama peluangnya, `C_avg=(1/q)Σ_x C(x)`. Aplikasi tidak menetapkan distribusi peluang pasien, sehingga tidak mengklaim average-case formal. Rerata lima pengukuran waktu di aplikasi adalah rerata pengulangan pada input yang sama, bukan average-case atas semua input.

### Bedakan counter state dan waktu total program

Counter recursive `operations` hanya menunjukkan cache miss state non-dasar. Namun kode juga membuat memo ukuran penuh dengan `n+1` baris dan `W+1` kolom, lalu mengisi setiap kolom dengan `-1`. Inisialisasi memo memerlukan `Θ(nW)` waktu dan ruang, meskipun skenario ringan hanya menghasilkan n cache miss. Jadi:

```text
biaya evaluasi state yang terlihat = C_miss, dengan n ≤ C_miss ≤ nW
biaya inisialisasi memo            = Θ(nW)
biaya total solver recursive       = Θ(nW) pada implementasi ini
ruang memo                         = Θ(nW)
ruang call stack                   = O(n)
```

Ini penting ketika membaca tabel: angka **State rekursif** adalah counter model state, bukan semua kerja fungsi dan bukan prediksi langsung waktu ms. Waktu benchmark mengukur fungsi solver lengkap termasuk inisialisasi memo, pemanggilan fungsi, cache lookup, dan rekonstruksi. Recursive dapat memiliki counter lebih kecil tetapi waktunya tetap dipengaruhi biaya tambahan tersebut.

## 5.4 Cara materi kuliah menyelesaikan penjumlahan

Beberapa rumus dasar yang dipakai dalam analisis loop:

```text
Σ(i=l sampai u) 1 = u-l+1
Σ(i=1 sampai n) i = n(n+1)/2
Σ c·f(i) = c·Σ f(i)
Σ (f(i)+g(i)) = Σf(i)+Σg(i)
```

Untuk memahami loop bertingkat, hitung loop terdalam untuk satu nilai loop luar, lalu jumlahkan atas loop luar. Contoh proyek: jumlah kapasitas untuk satu pasien `Σ(c=0..W)1=W+1`; ulangi untuk n pasien, sehingga total `Σ(i=1..n)(W+1)=n(W+1)`. Untuk pola bobot satu, jumlah state tiap tingkat berubah-ubah, maka jumlahkan `1+2+...+n` dan pakai rumus segitiga. Cara ini sama dengan slide analisis algoritma iteratif Telkom yang menjumlahkan banyak perbandingan pada loop bersarang.

## 5.5 O, Ω, dan Θ: batas atas, bawah, dan ketat

Untuk fungsi non-negatif `g(n,W)` dan pembanding `f(n,W)`, konsepnya:

- `g ∈ O(f)` jika ada konstanta `c>0` sehingga `g≤c·f` untuk ukuran input yang cukup besar. Ini **batas atas**, bukan sinonim kata “worst case”.
- `g ∈ Ω(f)` jika ada konstanta `c>0` sehingga `g≥c·f` untuk ukuran input yang cukup besar. Ini **batas bawah**.
- `g ∈ Θ(f)` jika ada `c₁,c₂>0` sehingga `c₁f≤g≤c₂f` untuk ukuran input yang cukup besar. Artinya laju pertumbuhan ketat.

Contoh pembuktian proyek di atas memakai `c₁=1`, `c₂=2` untuk `nW≤n(W+1)≤2nW`, maka sel DP iteratif `Θ(nW)`. Untuk jumlah cache miss recursive, `C≤nW` membuktikan `O(nW)`. Untuk menyebut batas **worst-case**-nya Θ(nW), tambahkan keluarga kasus padat saat `n≥2W`, yang memberi `C≥nW/2`; gabungkan `nW/2≤C≤nW`.

Ketika menyederhanakan polinom, konstanta pengali dan suku berderajat lebih rendah tidak menentukan laju pertumbuhan terbesar. Misalnya `(n²+n)/2` adalah `Θ(n²)`, sebab saat n membesar suku kuadrat mendominasi. Tetapi konstanta dan suku lebih kecil tetap dipertahankan saat menghitung hasil operasi persis seperti 3.276 sel.

Urutan kelas pertumbuhan yang umum dibahas di materi: konstanta, logaritma, linear, `n log n`, kuadratik, kubik, polinomial derajat lebih tinggi, lalu eksponensial. Kompleksitas knapsack `O(nW)` polinomial terhadap nilai numerik W, tetapi **pseudo-polynomial** terhadap panjang bit kapasitas: bila W ditulis dengan b bit, nilainya bisa sampai sekitar `2ᵇ`, sehingga tabel bergantung pada angka W, bukan hanya b.

## 5.6 Metode analisis rekursif lain di materi dan kapan dipakai

Materi recursive Telkom menyarankan: tentukan ukuran input, operasi dasar, kasus, recurrence dan kondisi awal, lalu selesaikan recurrence. Ada beberapa cara yang berguna untuk belajar.

### Ekspansi/substitusi dan pembuktian induksi

Untuk rekursi satu cabang `C(n)=C(n-1)+1`, dengan `C(0)=0`, buka recurrence bertahap:

```text
C(n) = C(n-1)+1
     = C(n-2)+2
     = C(n-k)+k
     = C(0)+n
     = n
```

Induksi mengecek hasilnya: basis `C(0)=0`; andaikan `C(k)=k`; maka `C(k+1)=C(k)+1=k+1`. Jadi `C(n)=n`, dengan kelas `Θ(n)`. Pola ini juga membantu memahami panjang satu rantai pemanggilan `best`: indeks maju satu pasien tiap langkah, sehingga kedalaman stack paling banyak n+1, yaitu O(n).

### Substitusi peubah untuk input yang menyusut dengan pembagian

Di materi, recurrence seperti `T(n)=T(n/2)+1` diasumsikan `n=2ᵏ`. Ambil `k=log₂n` dan definisikan `S(k)=T(2ᵏ)`. Maka `S(k)=S(k-1)+1`; ekspansi memberi `S(k)=S(0)+k`, sehingga `T(n)=Θ(log n)`. Teknik ini cocok ketika ukuran submasalah menyusut dengan rasio tetap. **Itu bukan recurrence solver AKA2**: indeks pasien bertambah satu dan kapasitas berkurang menurut bobot item, bukan selalu dibagi dua.

### Persamaan karakteristik dan rekursi tanpa memo sebagai pembanding

Persamaan karakteristik menyelesaikan recurrence linear dengan koefisien konstan. Contoh pembanding, rekursi ambil/lewati **tanpa memo** pada kasus saat dua cabang terus berjalan memiliki model biaya `R(n)=2R(n-1)+1`, dengan `R(0)=0`. Ekspansi memberi:

```text
R(n) = 2R(n-1)+1
     = 2²R(n-2)+(2+1)
     = 2ᵏR(n-k)+(2ᵏ-1)
     = 2ⁿR(0)+(2ⁿ-1)
     = 2ⁿ-1
```

Maka biaya itu `Θ(2ⁿ)`. Cara karakteristik memberi hasil sama: homogenisasi memiliki akar `r=2`, suku konstan non-homogen memberi akar `r=1`, sehingga solusi berbentuk `A·2ⁿ+B`. Dari `R(0)=0` dan `R(1)=1`, didapat `A=1`, `B=-1`, jadi `R(n)=2ⁿ-1`. Contoh ini **menjelaskan mengapa memo diperlukan**, bukan analisis kode recursive AKA2.

Kode AKA2 memakai memo dan state dua parameter `(i,c)`. Dua cabang dapat mencapai state sama; setelah state itu tersimpan, kunjungan berikutnya tidak menghitung subpohon lagi. Karena itu tidak tepat menganalisis kode yang ada dengan `2R(n-1)+1`. Untuk kode ini, jumlahkan state berbeda `M_i` di seluruh n tingkat dan gunakan `M_i≤W`, sehingga total cache miss `≤nW`. Kode juga menginisialisasi seluruh tabel memo, sehingga waktu lengkapnya `Θ(nW)` seperti dijelaskan di atas.

Materi juga membahas recurrence linear non-homogen `a₀tₙ+...+aₖtₙ₋ₖ=bⁿp(n)`: derajat `d` pada polinom p membuat faktor karakteristik tambahan `(r-b)^(d+1)`. Teknik ini penting untuk recurrence satu variabel seperti Fibonacci, factorial, atau metode pembagian dan penaklukan, tetapi bukan alat utama menghitung state knapsack bermemo. Untuk AKA2, metode yang paling tepat adalah hitung sel iteratif dengan sigma dan hitung state memo berbeda dengan batas jumlah state.

## 5.7 Peta materi kuliah ke perhitungan AKA2

| Materi terlampir | Gagasan analisis | Pemakaian di AKA2 |
| --- | --- | --- |
| `[AKA] 01a_Time Complexity_ID.pdf` | Ukuran input, operasi dasar, `C(n)`, aproksimasi `T≈c_opC`, perbandingan efisiensi | Memilih n dan W; menafsirkan `operations` sebagai model kerja dan ms sebagai waktu terukur |
| `iteratif-TELU.pdf` | Hitung iterasi loop, sigma, aturan jumlah, kasus terbaik/terburuk/rata-rata | Menurunkan `Σ_iΣ_c1=n(W+1)` dan jumlah state pola padat |
| `asymtotic notation-TELU.pdf` | Definisi batas O, Ω, Θ, konstanta dan suku dominan | Membuktikan sel iteratif Θ(nW) dan batas state rekursif |
| `[AKA] 03a_Mathematical Analysis of Recursive_ID.pdf` | Operasi dasar rekursif, kondisi awal, ekspansi, substitusi, induksi, karakteristik, peubah variabel | Menjelaskan rantai rekursi dan membandingkan recurrence sederhana dengan memo knapsack |
| `[AKA] 03b_Mathematical Analysis of Recursive_ID.pdf` | Recurrence homogen/non-homogen dan karakteristik akar berulang | Referensi metode recurrence lain; dijelaskan batas kecocokannya untuk algoritma AKA2 |

# 6. Pengukuran waktu dan pola input

AKA2 menjalankan pemanasan satu kali untuk tiap solver/data, lalu menjalankan lima pengukuran. Timer browser `performance.now()` mengukur milidetik. Rata-rata lima hasil ditampilkan. Waktu nyata berubah karena browser, perangkat, proses lain, dan ketelitian timer.

Ukuran benchmark dibuat dari `n^(i/8)` untuk `i=0..8`, dibulatkan, lalu nilai yang duplikat dihapus. Hasilnya maksimal sembilan ukuran dari 1 sampai n. Misalnya pada n=36, titik ukuran menyebar dari 1 sampai 36. Kapasitas W dipertahankan sama pada seluruh titik.

| Pola | Bobot | Tujuan eksperimen |
| --- | --- | --- |
| Dataset Healthcare lokal | CSV lokal atau simulasi cadangan | Melihat perilaku pada dataset proyek |
| Kasus ringan rekursif | Semua bobot `W+1` | Sebagian besar opsi ambil tidak layak; state recursive sedikit |
| Kasus padat rekursif | Semua bobot 1 | Banyak kapasitas sisa terjangkau; state recursive bertambah |

`Iteratif` dan `Rekursif` memakai data identik untuk setiap titik. Nilai optimum keduanya dibandingkan sebelum satu baris benchmark ditampilkan. Jumlah operasi iteratif adalah `n×(W+1)`; jumlah state recursive adalah cache miss non-dasar yang benar-benar dihitung.

# 7. Cara memasang dan menjalankan

## Cara termudah

1. Unduh ZIP repository melalui **Code → Download ZIP**, lalu ekstrak semua isi folder.
2. Pastikan folder `data/` berisi `healthcare_dataset.csv` dan berada sejajar dengan `index.html`, `style.css`, serta `script.js`.
3. Buka Terminal/PowerShell, pindah ke folder proyek yang diekstrak, lalu jalankan server.

   **macOS/Linux:**

   ```bash
   cd /lokasi/folder/AKA2
   python3 -m http.server 8000
   ```

   **Windows:**

   ```powershell
   cd C:\lokasi\folder\AKA2
   py -m http.server 8000
   ```

4. Buka `http://localhost:8000` di browser. Tunggu status **Dataset Healthcare lokal aktif**.
5. Untuk GitHub Pages, sertakan folder `data/` dan buka situs melalui alamat Pages. File dibaca otomatis.

### Saat website di-deploy ke publik

Jika folder proyek diunggah utuh ke hosting statis seperti GitHub Pages, **kode HTML/CSS/JavaScript tidak perlu diubah** selama `index.html`, `script.js`, `style.css`, dan `data/healthcare_dataset.csv` tetap berada pada struktur folder yang sama. `fetch('data/healthcare_dataset.csv')` memakai alamat relatif di situs yang sama. Pada hosting publik, jalankan situs dari URL hosting dan tidak perlu menjalankan `python3 -m http.server`; Python hanya untuk server lokal. Jika host menaruh halaman pada subfolder atau mengubah rute berkas, pastikan lokasi CSV relatif terhadap halaman tetap benar.

Seluruh perhitungan tetap berlangsung di browser pengunjung. CSV di folder publik dapat diunduh siapa pun yang membuka situs, jadi jangan taruh data pasien pribadi/rahasia di repository publik. Waktu benchmark di hosting juga bisa berbeda karena browser, perangkat, dan koneksi pengguna.

## Jika dibuka sebagai file bermasalah

Browser membatasi `fetch()` ke file lokal melalui alamat `file://`. Jalankan server HTTP lokal seperti langkah di atas agar browser dapat membaca CSV secara aman. Proyek tidak memerlukan build, framework, atau dependency JavaScript. Jika CSV tidak ditemukan, status memberi pesan dan aplikasi memakai data simulasi.

# 8. Cara menggunakan antarmuka

1. **Algoritma solusi:** pilih iteratif bottom-up atau rekursif memoization. Mengganti pilihan langsung menghitung ulang alokasi.
2. **Ukuran input n:** banyaknya pasien pertama yang digunakan. Nilai dibatasi 1 sampai 1.000, atau jumlah pasien valid yang berhasil dimuat jika jumlahnya lebih kecil.
3. **Kapasitas W:** batas bed-day, integer 5 sampai 200.
4. **Pola data perbandingan:** pilih data aktif, kasus ringan, atau kasus padat.
5. **Status dataset:** badge hijau menunjukkan CSV lokal berhasil dimuat dan jumlah pasien yang tersedia. Tidak ada berkas yang perlu dipilih.
6. **Cari alokasi pasien:** hitung solusi untuk metode aktif. Kartu menunjukkan nilai prioritas, kapasitas terpakai, jumlah pasien, waktu, serta operasi/state.
7. **Bandingkan waktu:** ukur kedua solver pada beberapa n dan tampilkan grafik serta tabel.
8. **Grafik:** sumbu X = jumlah pasien; sumbu Y = waktu milidetik. Biru = iteratif; jingga = rekursif. Cocokkan titik pada n yang sama dengan baris tabel.
9. **Rincian pasien:** buka panel untuk melihat ID, nama/kondisi, bed-day, prioritas, dan status. Maksimum 500 baris ditampilkan untuk menjaga tabel tetap ringan.

# 9. Format dan pembacaan CSV

Parser mengenali nama header setelah mengubahnya menjadi huruf kecil dan mengganti spasi/tanda baca dengan `_`. Kolom bobot yang dikenal adalah `weight`, `bed_day`, `bed_days`, `length_of_stay_days`, `length_of_stay`, dan `time_in_hospital`. Kolom nilai opsional: `value`, `priority`, atau `priority_score`.

```csv
Medical Condition,weight,priority
Cancer,5,100
Asthma,3,80
Diabetes,8,50
```

File tetap proyek `data/healthcare_dataset.csv` berisi 55.500 baris. Parser membaca header dan paling banyak 1.000 baris data pertama agar pemuatan lebih ringkas dan input rekursif tetap praktis. Dataset contoh ini memiliki semua kolom di bawah. Lama rawat dihitung sebagai tanggal keluar dikurangi tanggal masuk; durasi yang sama harinya dijadikan minimal 1 bed-day. Skor tipe admisi: Emergency 100, Urgent 80, Newborn 70, Elective 50, lain 60. Bila kolom `weight` dan `priority` tersedia pada dataset lain, parser dapat memakai nilai tersebut.

Tanggal ISO (`YYYY-MM-DD`) dan format bulan/hari/tahun (`MM/DD/YYYY`, `MM-DD-YYYY`) dikenali. Baris dengan bobot atau nilai bukan bilangan bulat positif dilewati. Paling banyak 1.000 baris awal diproses, dan pasien valid di antaranya dipakai. Berkas CSV dibaca oleh browser dari folder proyek dan hanya disimpan dalam memori halaman.

# 10. Membaca setiap bagian interface

## Header dan panel Atur simulasi

Header mengenalkan studi kasus. Panel kiri adalah area input dan tindakan:

- **Algoritma solusi** menentukan solver yang dipakai untuk ringkasan.
- **Ukuran input n** membatasi pasien yang ikut dihitung. Jika CSV memiliki 1.000 pasien tetapi n=36, solusi memakai 36 pasien valid pertama.
- **Kapasitas W** adalah batas total bed-day.
- **Pola data perbandingan** mengubah data benchmark saja. Pilihan dataset memakai pasien Healthcare lokal. Pencarian alokasi memakai pasien yang sama.
- **Status dataset** menunjukkan apakah CSV lokal berhasil dibaca. Jika aplikasi dibuka melalui `file://` atau folder `data` tidak ada, status memberi petunjuk server lokal dan memakai data simulasi.
- **Cari alokasi pasien** menghitung solusi.
- **Bandingkan waktu** membuat ulang tabel/grafik.
- **Status** memberi pesan selesai atau kesalahan.

## Kartu hasil

- **Prioritas terpilih:** jumlah skor pasien yang dipilih, bukan skor tertinggi seorang pasien saja.
- **Kapasitas terpakai:** bobot total hasil dibagi W; hasil tidak melampaui kapasitas.
- **Pasien terpilih:** jumlah pasien yang dialokasikan dibanding jumlah input.
- **Waktu solusi:** rerata lima solver untuk n penuh dan metode aktif.
- **Operasi dasar:** jumlah sel DP untuk iteratif atau cache-miss non-dasar untuk recursive.

## Perbandingan waktu dan tabel

Satu titik grafik mewakili satu ukuran input n; sumbu vertikal adalah rata-rata waktu dalam ms. Dua seri warna membandingkan metode. Tabel berisi n, waktu iteratif, waktu recursive, sel DP iteratif, dan state recursive. Karena W tetap, eksperimen mengamati pengaruh penambahan pasien.

Waktu aplikasi penuh dan waktu benchmark pada baris tabel terakhir dapat berbeda: benchmark memiliki pemanasan dan lima pemanggilan yang dirata-ratakan; satu solusi kartu memakai lima pengukuran untuk metode aktif pada n penuh. Keduanya adalah pengukuran terpisah.

## Rincian pasien dan catatan footer

Panel rincian menampilkan sampai 500 pasien meskipun perhitungan memakai sampai 1.000. `Dialokasikan` ditentukan oleh indeks yang direkonstruksi solver. Footer menjelaskan dynamic programming, kompleksitas, skor simulasi, dan sumber dataset.

# 11. Peta struktur dan bahasa pemrograman

```text
AKA2/
├── data/
│   └── healthcare_dataset.csv  # Dataset lokal yang dimuat otomatis
├── index.html                  # Struktur semantik dan elemen yang dibaca JavaScript
├── style.css                   # Font, warna, tata letak, tombol, tabel, media query
├── script.js                   # Parser, algoritma, benchmark, canvas, interaksi
├── README.md                   # Deskripsi singkat repo dan petunjuk GitHub
├── Panduan_Belajar_AKA2.md     # Modul belajar yang dapat diedit
└── Panduan_Belajar_AKA2.pdf    # Modul belajar untuk dibaca atau dicetak
```

- **HTML** menjelaskan elemen dan struktur: `header`, `main`, `aside`, `section`, `table`, `button`, `canvas`, `details`, dan `footer`.
- **CSS** mengatur bentuk: custom properties `--warna`, selector `.class`/`#id`, Flexbox, CSS Grid, pseudo-element, focus state, dan `@media` untuk layar sempit.
- **JavaScript** membuat logika interaksi: fungsi, array, object, `map/filter`, event listener, `async/await`, typed array, recursion, memoization, timer, dan Canvas API.

Tidak ada library pihak ketiga. Browser menyediakan DOM, Fetch API, `performance.now()`, typed array, dan canvas. Python bawaan perangkat hanya dipakai untuk menjalankan server web lokal.

# 12. Penjelasan source code per file dan per fungsi

## 12.1 `index.html`

### Bagian `<head>`

`<!doctype html>` memilih standar HTML modern. `<html lang="id">` memberi bahasa dokumen; `meta charset` mengaktifkan UTF-8; `meta viewport` menjaga layout mobile; judul tampil di tab browser. `link rel="stylesheet"` menghubungkan CSS lokal. `<script src="script.js" defer>` mengunduh/membaca JS dan menjalankannya setelah HTML selesai diparse agar `getElementById()` menemukan seluruh elemen.

### Header dan layout utama

`header.hero` berisi judul dan ringkasan tujuan. `main.layout` membagi halaman menjadi panel kontrol `aside.controls` dan hasil `section.results`. `aria-label` membantu pembaca layar memahami bagian.

### Form input

Elemen `select#method`, `input#size`, `input#capacity`, dan `select#scenario` adalah kontrol aplikasi. `label for` mengaitkan nama input dengan id. Tombol bertipe `button` menjalankan handler JavaScript tanpa mengirim form atau memuat ulang halaman. Status dataset menyampaikan hasil pemuatan berkas lokal.

### Badge dan status

`#datasetStatus` menandai bahwa dataset lokal sedang dimuat, sudah aktif, atau gagal dibaca. `#status` memiliki `role="status"` dan `aria-live="polite"` agar pesan pembaruan dapat diumumkan pembaca layar.

### Kartu metrik

`strong#total`, `#used`, `#count`, dan `#time` adalah placeholder yang diperbarui `solve()`. `#ops` memuat jumlah operasi/state. Elemen `small` menerangkan satuan dan konteks.

### Canvas, tabel, details

`canvas#chart` menjadi area gambar grafik. `tbody#bench` menerima baris benchmark. `details/summary` menyediakan rincian pasien yang dapat buka/tutup, dan `tbody#patients` menerima daftar pasien. Footer menjelaskan kompleksitas dan asumsi simulasi.

## 12.2 `style.css`

### Variabel tema dan reset

`:root` menyimpan warna teks, kertas, garis, biru, jingga, dan teal. `* { box-sizing: border-box; }` memasukkan padding/border dalam ukuran kotak agar layout lebih mudah dihitung. `body` memilih font sistem modern, warna latar, dan jarak baris.

### Header `.hero`

Gradien teal menjadi latar; pseudo-element `::after` membuat ring dekoratif. `clamp()` memilih ukuran adaptif dengan batas bawah dan atas. `overflow:hidden` memotong dekorasi yang keluar dari header.

### Grid `.layout`

CSS Grid menyusun kontrol dan hasil dalam dua kolom. `minmax(0,1fr)` mengizinkan kolom menyusut; `gap` mengatur jarak; `align-items:start` menyelaraskan bagian di atas. Media query di 900px mengubah ke satu kolom.

### Kontrol dan tombol

`.form-field` mengatur jarak form. Input diberi border, radius, font, dan fokus yang tampak. `.dataset-status.active` memberi badge hijau saat CSV lokal berhasil; `.dataset-status.error` menandai kegagalan pemuatan. Tombol alokasi dan perbandingan memiliki warna berbeda.

### Metrik dan comparison

`.metrics` memakai empat kolom dan garis pemisah. `.comparison` membagi grafik dan tabel. `.table-scroll` memberi overflow horizontal. Tabel measurement dan patient memiliki lebar minimum, lalu dapat digeser di layar kecil.

### Breakpoint responsif

Pada `max-width:900px`, kontrol berada di atas hasil dan comparison menjadi satu kolom. Pada `max-width:560px`, padding/ukuran judul menyesuaikan, input menjadi satu kolom, kartu metrik menjadi dua kolom, dan tinggi grafik diubah.

### Tambahan canvas

`#chart` adalah canvas yang digambar JavaScript. `width:100%` menyesuaikan kolom; `height:250px` memberi tinggi area plot. JavaScript membaca ukuran CSS tersebut, lalu mengalikan resolusi pixel dengan `devicePixelRatio` agar garis tajam.

## 12.3 `script.js`: variabel awal dan `demoData(n)`

IIFE `(() => {...})()` membungkus program agar variabel helper tidak menjadi global. `'use strict'` mengaktifkan mode JS yang lebih ketat. `$` adalah helper singkat untuk `document.getElementById`. `colors` mengumpulkan warna plot. `imported` menyimpan maksimal 1.000 pasien dari CSV lokal; `lastPoints` menyimpan titik benchmark untuk gambar ulang saat ukuran layar berubah.

`demoData(n)` membuat pasien demo deterministik. Seed 103 dan rumus perkalian menghasilkan urutan pseudo-acak yang sama setiap kali fungsi dipanggil dengan n yang sama. `Array.from` membuat n object pasien; bobot 1..12, nilai 15..100. Seed tetap membuat dua solver mengukur data yang sebanding.

## 12.4 `parseCSV(text)`

Parser membaca teks CSV karakter demi karakter agar koma di dalam tanda kutip tidak dianggap pemisah kolom. Variabel `quoted` melacak apakah posisi sedang di dalam tanda kutip. `row` menampung satu record; `field` menampung satu sel. Pemindaian berhenti setelah header dan 1.000 baris data pertama terkumpul.

Langkah fungsi:

1. Kenali tanda kutip ganda yang di-escape (`""`), kutip pembuka/penutup, koma di luar kutip, dan newline di luar kutip.
2. Tolak kutip yang tidak berpasangan dan file tanpa header atau baris pasien.
3. Normalisasi nama kolom dan cari indeks bobot, nilai, tanggal, tipe admisi, serta nama kondisi.
4. Jika kolom bobot tidak ada, butuhkan tanggal masuk dan tanggal keluar.
5. `days()` mengubah tanggal ISO atau format bulan/hari/tahun ke hari UTC. Tanggal kalender yang tidak valid menghasilkan `NaN`.
6. `priority()` memetakan Admission Type ke skor simulasi.
7. Hitung bobot dan nilai tiap baris; baris dengan bobot/nilai yang bukan integer positif atau nilai di atas 2.000.000 disaring.
8. Kembalikan `{patients, skipped}`. Bila tidak ada pasien valid, tampilkan pesan error.

Pencegahan HTML injection terjadi saat nama pasien dimasukkan ke tabel oleh `renderPatients()`, bukan saat membaca berkas.

## 12.5 `comparisonData(n,W,scenario)`

Fungsi menyediakan dataset khusus untuk eksperimen. `light` mengatur bobot `W+1` sehingga pasien tidak muat. `dense` mengatur bobot 1 sehingga kombinasi kapasitas mudah tercapai. `dataset` memakai n pasien pertama dari CSV lokal jika berhasil dimuat; bila tidak, memakai data demo.

## 12.6 `iterative(items,W)`

`items` adalah pasien; W adalah kapasitas integer. Fungsi membuat `dp[n+1][W+1]` sebagai array dari `Int32Array`. `operations` bertambah untuk tiap sel loop utama.

Pada pasien `i`, bobot/nilai diambil dari `items[i-1]`. Untuk setiap kapasitas `c`, jika pasien muat, nilai sel adalah maksimum dari skip dan take. Jika tidak muat, sel menyalin nilai sebelumnya. Sesudah tabel penuh, loop mundur membandingkan baris berdekatan. Perbedaan nilai berarti pasien itu dipilih dan kapasitas tersisa dikurangi.

Return object `{value, chosen, operations}` berisi skor optimum, indeks pasien terpilih, dan jumlah sel yang dievaluasi.

## 12.7 `recursive(items,W)`

Fungsi membuat memo dua dimensi yang diisi `-1`; nilai `-1` berarti belum dihitung, sedangkan skor sah positif atau nol. Fungsi dalam `best(i,c)` adalah rekursi.

- **Base case:** `i===n` atau `c===0`, nilai 0.
- **Cache hit:** bila `memo[i][c] !== -1`, langsung kembalikan nilai lama.
- **Cache miss:** naikkan counter, hitung skip, hitung take jika muat, simpan nilai maksimal.

Setelah `best(0,W)` menghasilkan nilai, loop rekonstruksi membandingkan hasil state saat ini dan state ketika pasien dilewati. Jika hasil turun saat pasien dilewati, pasien sekarang dipilih. Return format sama dengan `iterative()`.

## 12.8 `inputs()` dan `measure(fn,items,W)`

`inputs()` membaca `#size` dan `#capacity`, membatasi n sesuai dataset lokal yang berhasil dimuat dan rentang kapasitas 5..200, lalu memperbarui nilai input di UI. Nilai n adalah prefix pasien pertama.

`measure()` menjalankan satu pemanasan, lalu mengukur lima eksekusi dengan `performance.now()`. Durasi rata-rata dalam ms digabung dengan hasil solver terakhir. Pemanasan mengurangi dampak pemanggilan pertama terhadap angka pengukuran.

## 12.9 `renderPatients(items,result)`

Set `selected` mempercepat pemeriksaan apakah indeks termasuk solusi. Maksimum 500 item dimasukkan ke tabel agar halaman tidak terlalu berat. `patientNote` memberi tahu bila tabel dipotong. Nama di-escape untuk karakter `& < > " '` sebelum masuk ke `innerHTML`; ID dan angka berasal dari parser/data aplikasi. Status tabel adalah `Dialokasikan` atau `Tidak dipilih`.

## 12.10 `solve()`

Ambil input, pilih fungsi berdasar `#method`, panggil `measure`, jumlahkan bobot indeks terpilih, lalu perbarui metrik. `chosenLabel` menyebut metode. `renderPatients()` mengisi rincian. Pesan status menampilkan metode dan operasi/state.

## 12.11 `draw(points,W)`

Baca dimensi canvas dari layout, ubah resolusi internal canvas sesuai `devicePixelRatio`, dan buat context 2D. Padding menyisakan area untuk angka sumbu. `maxX` dan `maxY` menentukan skala. Loop grid menggambar lima garis dan label waktu; loop metode menggambar garis dan titik seri iteratif/rekursif. Label X adalah jumlah pasien, label Y waktu ms, dan `chartNote` menyebut kapasitas serta rerata pengukuran.

## 12.12 `compare()` dan `scenarioText(value)`

`compare()` mengambil n/W/pola, membuat sampai sembilan ukuran `round(n^(i/8))`, menghapus duplikat dengan `Set`, lalu membuat pasien yang sesuai pada setiap ukuran. Kedua solver diukur pada data dan W yang sama. Nilai optimum diperiksa sama; jika tidak, fungsi melempar error. Tabel menampilkan n, dua waktu, operasi iteratif, dan state rekursif. `draw()` membuat grafik, teks pola serta status diperbarui.

`scenarioText()` mengembalikan penjelasan pola ringan, padat, atau dataset. Fungsi dipakai pada bantuan dropdown dan keterangan grafik.

## 12.13 Event listener dan resize

- Form mencegah submit default agar halaman tidak reload.
- Klik **Cari alokasi pasien** memanggil `solve()`.
- Klik **Bandingkan waktu** memanggil `compare()`.
- Perubahan algoritma langsung menghitung ulang solusi.
- Perubahan pola mengganti teks bantuan.
- Saat halaman siap, `loadDataset()` menjalankan `fetch('data/healthcare_dataset.csv')`, membaca CSV lokal, mem-parse sampai 1.000 baris pertama, memperbarui badge, lalu menghitung solusi dan benchmark. Jika file tidak tersedia atau website dibuka melalui `file://`, status menyarankan server lokal dan aplikasi memakai data simulasi.
- Event `resize` menunggu 180 ms setelah perubahan ukuran sebelum menggambar ulang grafik agar tidak bekerja berulang pada setiap pixel resize.
- `loadDataset()` mengisi dataset lalu memanggil `solve()` dan `compare()`; ketika gagal, kedua fungsi tetap berjalan memakai data simulasi.

## 12.14 Peta hubungan fungsi

Bagian ini menghubungkan fungsi berdasarkan alur pemanggilannya. Fungsi yang tampak terpisah sebenarnya bekerja sebagai satu rangkaian.

```text
Halaman selesai dibuka
  └─ loadDataset()
       ├─ fetch('data/healthcare_dataset.csv') lalu parseCSV()
       ├─ sukses: simpan hingga 1.000 pasien ke imported
       └─ gagal: imported = null, gunakan demoData()
             ↓
       solve() dan compare()
       ├─ inputs()                 membaca n, W, dan data
       ├─ measure()                memanggil solver
       ├─ renderPatients()         menampilkan pilihan pasien
       └─ compare() → tabel + draw() untuk grafik

Klik tombol / ubah metode
  └─ event listener memanggil solve() atau compare() lagi
```

Jadi, `iterative()` dan `recursive()` adalah mesin pemecah masalahnya. Keduanya menerima bentuk data yang sama, yaitu `items` dan `W`, kemudian mengembalikan bentuk hasil yang sama: `value`, `chosen`, dan `operations`. Kesamaan bentuk hasil membuat `solve()` dapat memakai salah satu solver tanpa mengubah cara memperbarui tampilan.

## 12.15 Cara membaca penanda operasi dasar

Penanda `[OD-I]` dan `[OD-R]` di contoh berkomentar berikut adalah penanda belajar. Baris bertanda tersebut menunjukkan tepatnya kapan properti `operations` dalam source asli bertambah.

- `[OD-I]` berarti **satu transisi/sel DP iteratif dievaluasi**. Untuk setiap pasien, program mengunjungi kapasitas 0 sampai W. Maka angka penghitung persis `n×(W+1)`.
- `[OD-R]` berarti **satu state rekursif non-dasar baru dihitung**. Ini terjadi hanya setelah base case dan pemeriksaan memo terlewati. Cache hit tidak dihitung lagi. State dengan kapasitas 0 juga base case, jadi tidak menambah counter.
- Angka yang tampil adalah **model hitung operasi untuk membandingkan banyaknya kerja algoritma**, bukan jumlah semua instruksi JavaScript, akses memori, pemanggilan fungsi, atau operasi prosesor. Untuk analisis asimtotik, model satu kerja konstan per sel/state cukup untuk menghasilkan O(nW).
- Alokasi array, pengecekan kondisi, backtracking untuk mencari pilihan pasien, dan penyalinan/format tampilan tidak ditambahkan ke counter. Pekerjaan itu tetap masuk dalam analisis waktu total, tetapi tidak masuk angka penghitung yang ditampilkan. Backtracking menambah O(n), sedangkan pengisian tabel/memo mendominasi dengan O(nW).

### Kompleksitas dan peran fungsi lain

`n` adalah banyak pasien, `W` kapasitas, `L` jumlah karakter CSV, dan `k` jumlah pasien yang terpilih. “Dihitung counter?” menjawab apakah fungsi tersebut menaikkan angka **operasi dasar** pada kartu/tabel. Fungsi yang tidak menaikkan counter tetap mengerjakan pekerjaan lain.

| Fungsi | Tugas dan terhubung ke | Waktu/ruang utama | Dihitung counter algoritma? |
| --- | --- | --- | --- |
| `demoData(n)` | Membuat data cadangan; dipakai bila CSV lokal gagal dibaca | O(n) waktu, O(n) data | Tidak |
| `parseCSV(text)` | Membaca header dan sampai 1.000 baris awal dataset; dipanggil `loadDataset()` | O(L₁₀₀₀) waktu; O(1.000) record | Tidak |
| `comparisonData(n,W,scenario)` | Menyediakan data untuk satu titik pengukuran | O(n) waktu dan ruang | Tidak |
| `iterative(items,W)` | Mengisi DP dan backtracking; dipanggil `solve()`/`measure()`/`compare()` | O(nW) waktu, O(nW) ruang | Ya: satu tambah counter per sel DP |
| `recursive(items,W)` | Menghitung state take/skip dengan memo, lalu merekonstruksi pilihan | O(nW) waktu terburuk, O(nW) memo + O(n) stack | Ya: satu tambah counter per cache miss non-dasar |
| `inputs()` | Membaca/membatasi n dan W serta menyiapkan daftar pasien | O(n) waktu/ruang karena membuat atau menyalin daftar | Tidak |
| `measure(fn,items,W)` | Satu pemanasan dan lima pengukuran; dipakai `solve()` dan `compare()` | Enam pemanggilan `fn`; konstanta kali biaya solver | Mengembalikan counter dari solver, tidak punya counter sendiri |
| `renderPatients(items,result)` | Mengubah maksimal 500 pasien menjadi baris tabel; dipanggil `solve()` | O(min(n,500)+k) waktu, O(k) untuk Set pilihan | Tidak |
| `solve()` | Menghubungkan input, solver terpilih, metrik, rincian pasien | Biaya solver + O(n) pekerjaan ringkas | Menampilkan counter solver |
| `draw(points,W)` | Menggambar grafik Canvas dari titik benchmark | O(p), p paling banyak 9 titik | Tidak |
| `compare()` | Mengukur dua solver pada sampai sembilan ukuran input, mengisi tabel/grafik | Paling banyak 9 ukuran × pengukuran solver; asimtotik O(nW) untuk jumlah ukuran tetap | Menampilkan counter kedua solver |
| `scenarioText(value)` | Menghasilkan keterangan pola data | O(1) | Tidak |
| Event listener | Memanggil `solve()`, `compare()`, atau membaca CSV ketika user beraksi | Bergantung pada fungsi yang dipanggil | Tidak secara langsung |

Rumus tabel adalah model biaya utama, bukan jaminan waktu milidetik. `performance.now()` mengukur waktu nyata pada perangkat/browser; waktu bisa berbeda menurut CPU, browser, dan kondisi perangkat. Di sinilah pengguna sebaiknya membaca **kolom operasi/state** sebagai ukuran kerja algoritma dan **kolom ms** sebagai durasi hasil pengukuran.

### Hitungan kertas iteratif

Pada setiap pasangan `(i,c)`, program mengisi satu sel `dp[i][c]`. `i` bergerak dari 1 sampai n dan `c` dari 0 sampai W.

```text
pasien yang diproses = n
kapasitas per pasien = W+1   (kapasitas 0 juga dikunjungi)
counter iteratif     = n×(W+1)

n=36, W=90:
  36×(90+1) = 36×91 = 3.276 sel/transisi [OD-I]

n=177, W=200:
  177×(200+1) = 177×201 = 35.577 sel/transisi [OD-I]
```

### Hitungan kertas rekursif bermemoisasi

State solver adalah pasangan `(i,c)`: indeks pasien berikutnya dan kapasitas yang tersisa. Counter hanya bertambah untuk state yang benar-benar dihitung pertama kali, bukan ketika jawaban ditemukan di memo.

```text
0 ≤ i < n dan 1 ≤ c ≤ W untuk state non-dasar
jumlah maksimum state yang dapat dihitung = n×W
counter rekursif = jumlah cache miss non-dasar aktual
counter rekursif ≤ n×W
```

Untuk n=36 dan W=90, batas ketat berdasarkan domain state non-dasar adalah `36×90=3.240`. Aplikasi boleh menuliskan batas yang lebih longgar `36×91=3.276` jika memakai jumlah kolom tabel sebagai batas sederhana; keduanya menyederhana menjadi O(nW). Penghitung yang terlihat di UI bukan batas itu, melainkan jumlah aktual yang dihitung.

Sesuai fungsi `best()` di bawah:

- **Pola ringan:** bobot setiap pasien 91, sementara W=90. Semua pilihan “ambil” tidak layak, sehingga hanya ada satu state non-dasar untuk setiap indeks pasien: `36` state.
- **Pola padat:** semua bobot 1 dan jumlah pasien hanya 36. Di indeks ke-i, kapasitas yang mungkin adalah 90, 89, ..., `90-i`, berjumlah `i+1`. Maka hitungannya `1+2+...+36 = 36×37/2 = 666` cache miss non-dasar.
- **Iteratif di dua pola itu:** tetap `3.276` transisi karena semua sel tabel diisi, sekalipun banyak sel bernilai nol.

Waktu terburuk kedua solver adalah O(nW). Iteratif selalu mengunjungi semua sel; memoized recursive hanya menghitung state yang terjangkau dan belum ada di cache. Ruang keduanya O(nW) untuk tabel/memo. Recursive juga menggunakan stack hingga O(n). Penghitung pada UI membantu melihat pola state, tetapi tidak menggantikan pengukuran waktu milidetik.

## 12.16 Bedah kode iteratif dengan penanda

Contoh di bawah sama dengan fungsi `iterative()` pada `script.js`, dengan komentar pembelajaran ditambahkan. Komentar `[OD-I]` tidak mengubah program. Baris `operations++` adalah counter yang benar-benar ada pada source asli.

```javascript
function iterative(items, W) {
  const n = items.length; // n: banyak pasien yang diproses.

  // Tabel baris pasien 0..n, kolom kapasitas 0..W.
  // Ruang: (n+1)×(W+1) angka, yaitu O(nW).
  const dp = Array.from({ length: n + 1 }, () => new Int32Array(W + 1));
  let operations = 0;

  // Loop luar: tambah satu pasien pada setiap baris.
  for (let i = 1; i <= n; i++) {
    const { weight, value } = items[i - 1]; // destructuring objek pasien.

    // Loop dalam: evaluasi semua kapasitas termasuk c=0.
    for (let c = 0; c <= W; c++) {
      // Recurrence: maksimum antara melewati pasien dan mengambilnya.
      // Jika bobot lebih besar dari c, pasien tidak dapat diambil.
      dp[i][c] = weight <= c
        ? Math.max(dp[i - 1][c], dp[i - 1][c - weight] + value)
        : dp[i - 1][c];

      operations++; // [OD-I] SATU sel/transisi DP dievaluasi.
    }
  }

  // Backtracking: baca tabel dari pasien terakhir untuk mengetahui pilihan.
  // Ini O(n), dan tidak menambah operations.
  const chosen = [];
  for (let i = n, c = W; i > 0; i--) {
    if (dp[i][c] !== dp[i - 1][c]) {
      chosen.push(i - 1);          // pasien ke-i (index array i-1) diambil.
      c -= items[i - 1].weight;    // kapasitas sisa dikurangi bobot pasien.
    }
  }

  return { value: dp[n][W], chosen: chosen.reverse(), operations };
}
```

### Membaca syntax dan alurnya

1. `items.length` mengambil banyak pasien. `const` berarti referensi variabel tidak akan diarahkan ulang.
2. `Array.from({ length: n+1 }, callback)` membangun baris sebanyak `n+1`. `new Int32Array(W+1)` membuat kolom angka 32-bit dan awalnya bernilai nol.
3. Dua `for` bersarang berarti pekerjaan pengisian dikalikan: n baris pasien kali W+1 kolom kapasitas.
4. `items[i-1]` karena indeks array JavaScript dimulai dari 0, sementara nomor baris DP dimulai dari 1.
5. Operator ternary `kondisi ? nilai_jika_benar : nilai_jika_salah` memilih rumus. `Math.max(a,b)` menerapkan keputusan ambil/lewati.
6. `operations++` berada sekali di dalam loop terdalam, sehingga jumlah kenaikannya tepat sama dengan banyak pasangan `(i,c)`.
7. Backtracking tidak menghitung ulang optimum. Ia melihat apakah nilai baris sekarang berbeda dari nilai jika pasien dilewati. Bila berbeda, pasien tersebut diperlukan dalam solusi yang dibangun tabel.
8. `chosen.reverse()` membalik urutan karena pasien ditemukan dari indeks terakhir ke awal.

### Kaitan ke hasil website

`measure()` menerima `iterative` sebagai `fn`, menjalankannya, lalu membawa kembali `value`, `chosen`, dan `operations` bersama waktu rata-rata. `solve()` menampilkan nilai, kapasitas, jumlah pasien, dan operasi. `compare()` memakai nilai `operations` untuk kolom **Sel DP iteratif**. Jadi angka seperti 3.276 pada baris n=36, W=90 adalah `36×91`, bukan milidetik.

## 12.17 Bedah kode rekursif bermemoisasi dengan penanda

Contoh ini juga sama dengan fungsi `recursive()` pada `script.js`, dengan komentar tambahan untuk belajar. Algoritma top-down mulai dari state yang dibutuhkan `(0,W)`. Memo mencegah state yang sama dihitung ulang.

```javascript
function recursive(items, W) {
  const n = items.length;

  // Memo memiliki baris indeks pasien dan kolom kapasitas.
  // -1 berarti belum pernah dihitung; skor sah tidak negatif.
  const memo = Array.from(
    { length: n + 1 },
    () => new Int32Array(W + 1).fill(-1)
  );
  let operations = 0;

  function best(i, c) {
    // Base case: semua pasien sudah diputuskan atau kapasitas habis.
    // State dasar selesai konstan dan tidak dihitung sebagai [OD-R].
    if (i === n || c === 0) return 0;

    // Cache hit: state telah dihitung, jadi gunakan jawabannya langsung.
    // Cache hit tidak menaikkan counter.
    if (memo[i][c] !== -1) return memo[i][c];

    operations++; // [OD-R] SATU cache miss/state non-dasar baru dihitung.
    const item = items[i];

    // Cabang 1: lewati pasien i.
    const skip = best(i + 1, c);

    // Cabang 2: ambil pasien i hanya jika bobotnya muat.
    // c-item.weight membuat kapasitas masalah berikutnya lebih kecil.
    const take = item.weight <= c
      ? item.value + best(i + 1, c - item.weight)
      : -1;

    // Simpan hasil sebelum mengembalikannya: inilah memoization.
    return (memo[i][c] = Math.max(skip, take));
  }

  const value = best(0, W); // mulai dari pasien pertama dan kapasitas penuh.

  // Rekonstruksi jalur pilihan dengan membandingkan skip vs state sekarang.
  // Pemanggilan best di sini umumnya mengambil jawaban memo/base case.
  const chosen = [];
  for (let i = 0, c = W; i < n && c > 0; i++) {
    if (best(i, c) !== best(i + 1, c)) {
      chosen.push(i);
      c -= items[i].weight;
    }
  }

  return { value, chosen, operations };
}
```

### Membaca syntax dan alurnya

1. `best(i,c)` adalah fungsi di dalam `recursive()`. Fungsi ini dapat membaca `items`, `memo`, dan `operations` dari fungsi luarnya; hubungan ini disebut closure.
2. **Base case** wajib menghentikan rekursi. Ketika `i===n` atau kapasitas nol, tidak ada keputusan lanjutan sehingga nilai tambahannya 0.
3. Pemeriksaan memo dilakukan sebelum menghitung cabang. `!== -1` berarti jawaban tersedia. Jika pemeriksaan ini dihilangkan, cabang yang sama dapat dihitung berulang dan kerja dapat tumbuh mendekati O(2^n).
4. `operations++` hanya terjadi pada cache miss non-dasar. Karena posisinya setelah dua `if`, base case dan cache hit tidak dihitung.
5. `skip` menghitung jawaban tanpa pasien sekarang. `take` menghitung jawaban dengan pasien sekarang, jika `weight <= c`. Kedua cabang bergerak ke `i+1`, sehingga rekursi maju ke pasien berikutnya dan akan berhenti.
6. `memo[i][c] = Math.max(skip,take)` menyimpan hasil state. Tanda kurung mengembalikan nilai assignment, sehingga satu baris sekaligus menyimpan dan mengembalikan optimum.
7. Rekonstruksi sesudah `best(0,W)` menghasilkan nilai optimum. Perbandingan `best(i,c)` dengan `best(i+1,c)` menentukan apakah mengambil pasien i mempertahankan nilai terbaik.

### Rumus rekurensi dan kompleksitasnya

```text
best(i,c) = 0, jika i=n atau c=0
best(i,c) = best(i+1,c), jika weight[i] > c
best(i,c) = max(best(i+1,c), value[i]+best(i+1,c-weight[i])), selain itu
```

Ada paling banyak n pilihan indeks pasien dan W kapasitas sisa positif untuk state non-dasar. Setiap state baru dihitung satu kali; sesudah itu hasilnya diambil dari memo. Maka waktu terburuk O(nW), ruang memo O(nW), dan stack panggilan O(n). Tanpa memo, rumus cabang ambil/lewati dapat menghasilkan sampai sekitar `2^n` jalur karena submasalah yang sama terulang.

### Kaitan ke tabel dan angka website

`compare()` menjalankan `recursive()` dengan dataset dan kapasitas yang sama seperti `iterative()`. Kolom **State rekursif** berisi nilai `operations` dari fungsi ini: cache miss non-dasar. Angka tersebut bisa lebih kecil daripada sel DP iteratif karena state yang tidak terjangkau tidak dihitung. Angka state tidak selalu berarti rekursif lebih cepat; overhead pemanggilan fungsi dan perangkat juga memengaruhi waktu ms.

## 12.18 Jawaban lisan singkat saat coding on the spot

> “Iteratif memakai tabel `dp[i][c]`. Satu sel menjawab nilai terbaik dari i pasien pertama pada kapasitas c. Loop-nya mengisi n×(W+1) sel, jadi waktunya O(nW), ruangnya O(nW). Rekursif memakai state `(i,c)` dan rumus take/skip yang sama. Memo menyimpan state yang sudah dijawab agar tidak diulang. State non-dasar paling banyak n×W, jadi waktu terburuk O(nW), ruang memo O(nW), dan stack O(n). Counter di program menghitung satu sel untuk iteratif dan satu cache miss non-dasar untuk rekursif; itu metrik kerja model, bukan semua instruksi mesin.”

## 12.19 Bedah source code fungsi pendukung dan antarmuka

Betul bahwa dua solver adalah inti algoritma. Namun saat ditanya saat coding on the spot, alur fungsi pendukung juga perlu dipahami: dari data dibuat/dibaca, diperiksa, diberikan ke solver, sampai hasilnya digambar. Di bawah ini source setiap fungsi pendukung `script.js` ditampilkan utuh dengan komentar pembelajaran. Komentar tambahan menjelaskan fungsi baris/kumpulan baris dan **tidak mengubah source aplikasi**. Source asli tanpa komentar tambahan tetap tersedia utuh pada Lampiran A.

### 12.19.1 Lingkup program dan helper `$`

```javascript
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const colors = { iterative: '#315fe8', recursive: '#e37a58', grid: '#dfe5ec', text: '#687386' };
  let imported = null;
  let lastPoints = [];

  // Fungsi-fungsi lain berada di dalam lingkup ini.
})();
```

- `(() => { ... })()` adalah IIFE: fungsi panah dibuat lalu langsung dijalankan. Ini mencegah variabel seperti `memo`, `$`, dan `imported` menjadi global di `window`.
- `'use strict'` meminta JavaScript memakai aturan lebih ketat sehingga sejumlah kesalahan coding lebih mudah ditemukan.
- `$` adalah fungsi helper. Pemanggilan `$('size')` setara dengan `document.getElementById('size')`. Fungsi seperti `inputs()` dan `solve()` menggunakannya untuk membaca atau mengubah elemen HTML.
- `colors` menyimpan warna yang dipakai `draw()`. `imported` menyimpan pasien dari CSV proyek atau `null` bila pemuatan gagal. `lastPoints` menyimpan titik hasil perbandingan untuk digambar ulang saat ukuran jendela berubah.
- Setup ini O(1) waktu dan ruang. Ia tidak menambah `operations`.

### 12.19.2 `demoData(n)` — membuat dataset simulasi

```javascript
function demoData(n) {
  let seed = 103;
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  return Array.from({ length: n }, (_, i) => ({
    id: `P${String(i + 1).padStart(3, '0')}`,
    name: `Pasien simulasi ${i + 1}`,
    weight: 1 + Math.floor(random() * 12),
    value: 15 + Math.floor(random() * 86),
  }));
}
```

Seed tetap membuat data yang sama untuk ukuran input yang sama, sehingga pengukuran dapat diulang. `random()` adalah generator pseudoacak sederhana, bukan sumber acak kriptografis. `Array.from` membuat n objek pasien. `padStart(3,'0')` menghasilkan ID seperti P001. `weight` berada pada 1–12 bed-day dan `value` pada 15–100 poin. Fungsi ini dipakai `inputs()` bila dataset lokal tidak berhasil dimuat, serta `comparisonData()` saat perlu data simulasi.

**Kompleksitas:** O(n) waktu untuk membuat n pasien dan O(n) ruang untuk menyimpan array. **Counter operasi DP:** tidak bertambah; fungsi ini menyiapkan input, bukan menjalankan recurrence.

### 12.19.3 `parseCSV(text)` — membaca dan memvalidasi file

```javascript
function parseCSV(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length && rows.length <= 1000; i++) {
    const ch = text[i];
    if (quoted && ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
    else if (ch === '"') quoted = !quoted;
    else if (ch === ',' && !quoted) { row.push(field); field = ''; }
    else if ((ch === '\n' || ch === '\r') && !quoted) {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      if (row.some((cell) => cell.trim())) rows.push(row);
      row = []; field = '';
    } else field += ch;
  }
  row.push(field);
  if (row.some((cell) => cell.trim())) rows.push(row);
  if (quoted) throw new Error('Tanda kutip pada CSV belum berpasangan.');
  if (rows.length < 2) throw new Error('CSV harus berisi judul kolom dan data pasien.');

  const normalize = (s) => s.replace(/^\uFEFF/, '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  const headers = rows[0].map(normalize);
  const col = (...names) => headers.findIndex((h) => names.includes(h));
  const wi = col('weight', 'bed_day', 'bed_days', 'length_of_stay_days', 'length_of_stay', 'time_in_hospital');
  const vi = col('value', 'priority', 'priority_score');
  const ai = col('date_of_admission', 'admission_date');
  const di = col('discharge_date');
  const ti = col('admission_type', 'admissiontype');
  const ni = col('medical_condition', 'medicalcondition', 'primary_diagnosis', 'name');
  if (wi < 0 && (ai < 0 || di < 0)) throw new Error('CSV perlu kolom lama rawat atau tanggal masuk dan keluar.');

  const days = (value) => {
    const text = String(value || '').trim();
    let match = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    let year, month, day;
    if (match) [, year, month, day] = match.map(Number);
    else {
      match = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
      if (match) [, month, day, year] = match.map(Number);
    }
    if (match) {
      const timestamp = Date.UTC(year, month - 1, day), date = new Date(timestamp);
      return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
        ? timestamp / 86400000 : NaN;
    }
    const date = Date.parse(text);
    return Number.isFinite(date) ? Math.floor(date / 86400000) : NaN;
  };
  const priority = (type) => {
    const value = String(type || '').toLowerCase();
    return value.includes('emergency') ? 100 : value.includes('urgent') ? 80 : value.includes('newborn') ? 70 : value.includes('elective') ? 50 : 60;
  };
  const patients = rows.slice(1).map((data, i) => {
    const rawWeight = wi >= 0 ? Number(data[wi]) : days(data[di]) - days(data[ai]);
    const weight = wi >= 0 ? Math.round(rawWeight) : rawWeight >= 0 ? Math.max(1, Math.round(rawWeight)) : NaN;
    const value = Math.round(vi >= 0 ? Number(data[vi]) : priority(data[ti]));
    return {
      id: `P${String(i + 1).padStart(3, '0')}`,
      name: ni >= 0 ? data[ni] || `Pasien ${i + 1}` : `Pasien ${i + 1}`,
      weight,
      value,
    };
  });
  const validPatients = patients.filter((p) => Number.isSafeInteger(p.weight) && p.weight > 0 && Number.isSafeInteger(p.value) && p.value > 0 && p.value <= 2000000);
  if (!validPatients.length) throw new Error('Tidak ada data pasien valid di CSV. Periksa tanggal, lama rawat, dan skor prioritas.');
  return { patients: validPatients, skipped: patients.length - validPatients.length };
}
```

**Cara membacanya:** loop pertama membaca karakter satu per satu dan berhenti setelah header ditambah 1.000 baris data terkumpul. Berkas lampiran mempunyai 55.500 pasien, sehingga program memakai sampel baris awal yang konsisten untuk membatasi kedalaman rekursi. `fetch().text()` tetap mengambil isi CSV; batas loop mengurangi record yang diubah menjadi array dan objek. `quoted` menentukan apakah koma/newline sedang berada di dalam teks bertanda kutip. `row` adalah satu baris record dan `field` adalah satu nilai kolom. Sesudah record terkumpul, header dinormalisasi agar variasi nama seperti `Admission Type` dan `admission_type` dapat dipetakan. `col(...names)` mencari indeks header dari beberapa alias. `days()` mencoba format tanggal ISO atau bulan/hari/tahun, lalu mengubah tanggal menjadi jumlah hari UTC. `priority()` memetakan jenis admisi ke skor simulasi. `map()` mengubah tiap baris menjadi objek pasien; `filter()` membuang bobot/nilai yang tidak sah. `throw new Error(...)` menghentikan pemrosesan dengan pesan yang bisa ditampilkan oleh event handler.

Saat `loadDataset()` berhasil, fungsi mengisi `imported` dengan pasien valid hasil `parseCSV()` lalu memanggil `solve()` dan `compare()`. Pemindai berhenti pada 1.000 record awal. Pengambilan berkas tetap membaca teks berukuran L, sedangkan parsing record awal membutuhkan O(L₁₀₀₀) waktu dan ruang data kerja O(1.000). **Counter operasi DP:** tidak bertambah.

### 12.19.4 `comparisonData(n,W,scenario)` — menyiapkan pola benchmark

```javascript
function comparisonData(n, W, scenario) {
  if (scenario === 'light') return Array.from({ length: n }, (_, i) => ({ id: `P${i + 1}`, name: 'Kasus ringan', weight: W + 1, value: 60 }));
  if (scenario === 'dense') return Array.from({ length: n }, (_, i) => ({ id: `P${i + 1}`, name: 'Kasus padat', weight: 1, value: 60 }));
  return imported ? imported.slice(0, n) : demoData(n);
}
```

Dua `if` memilih input yang sengaja dibuat untuk menunjukkan pola state memo: bobot `W+1` untuk pola ringan (pasien tak muat) dan bobot 1 untuk pola padat. Selain dua pola itu, data memakai n pasien pertama dari CSV lokal atau dataset demo bila pemuatan gagal. `slice(0,n)` membuat salinan prefix array sehingga ukuran titik benchmark sesuai n.

**Kompleksitas:** O(n) waktu dan ruang untuk menghasilkan/menyalin n pasien. Tidak menaikkan penghitung solver.

### 12.19.5 `inputs()` — membaca dan membatasi parameter

```javascript
function inputs() {
  const size = $('size'), capacity = $('capacity');
  const maxN = imported ? imported.length : 1000;
  const n = Math.max(1, Math.min(maxN, Number.parseInt(size.value, 10) || 36));
  const W = Math.max(5, Math.min(200, Number.parseInt(capacity.value, 10) || 90));
  size.min = '1'; size.max = String(maxN); size.value = n; capacity.value = W;
  return { n, W, items: imported ? imported.slice(0, n) : demoData(n) };
}
```

`Number.parseInt(...,10)` mengubah teks input menjadi bilangan basis 10. `|| 36` dan `|| 90` memberi nilai default bila isian tidak menghasilkan angka yang dapat dipakai. `Math.min` membatasi nilai maksimum, lalu `Math.max` menjaga nilai minimum. Rentang W adalah 5–200; n dibatasi oleh dataset atau 1.000. Fungsi juga menyelaraskan kembali nilai HTML supaya sesuai batas. Return object memakai shorthand `{ n, W }` untuk mengembalikan dua variabel beserta daftar `items`.

`inputs()` dipanggil `solve()` dan `compare()`. Membuat/memotong array pasien perlu O(n) waktu dan ruang. Tidak menaikkan counter DP.

### 12.19.6 `measure(fn,items,W)` — mengukur waktu solver

```javascript
function measure(fn, items, W) {
  fn(items, W); // pemanasan agar pemanggilan pertama tidak mendominasi waktu.
  let result, total = 0;
  for (let i = 0; i < 5; i++) {
    const start = performance.now(); result = fn(items, W); total += performance.now() - start;
  }
  return { ...result, ms: total / 5 };
}
```

Parameter `fn` adalah fungsi yang bisa berupa `iterative` atau `recursive`. Pemanggilan pertama adalah pemanasan dan waktunya tidak dijumlahkan. `performance.now()` membaca waktu presisi tinggi; lima durasi berikut dijumlahkan lalu dibagi 5. `{ ...result, ms: ... }` menyalin properti hasil solver (`value`, `chosen`, `operations`) dan menambahkan `ms`.

**Biaya:** satu pemanasan + lima pengukuran = enam eksekusi solver. Karena 6 adalah konstanta, kompleksitas asimtotik tetap O(nW), walau waktu nyata kira-kira enam kali satu pemanggilan ditambah overhead. Fungsi ini tidak membuat penghitung operasi sendiri; ia meneruskan nilai `operations` dari hasil solver.

### 12.19.7 `renderPatients(items,result)` — menggambar isi tabel pasien

```javascript
function renderPatients(items, result) {
  const selected = new Set(result.chosen);
  const shown = items.slice(0, 500);
  $('patientNote').textContent = items.length > shown.length ? `Menampilkan 500 dari ${items.length.toLocaleString('id-ID')} pasien agar tabel tetap ringan.` : `${items.length.toLocaleString('id-ID')} pasien ditampilkan.`;
  $('patients').innerHTML = shown.map((p, i) => `<tr><td>${p.id}</td><td>${p.name.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])}</td><td class="num">${p.weight}</td><td class="num">${p.value}</td><td>${selected.has(i) ? 'Dialokasikan' : 'Tidak dipilih'}</td></tr>`).join('');
}
```

`Set` membuat pemeriksaan pilihan efisien: `selected.has(i)` mengecek apakah indeks pasien terpilih. UI membatasi baris yang ditampilkan maksimal 500 agar tabel tidak terlalu berat. `map()` membuat string satu baris per pasien; `join('')` menyatukannya dan `innerHTML` memasukkannya ke `<tbody>`. Nama pasien di-escape untuk karakter HTML khusus agar isi CSV tidak ditafsirkan sebagai tag. `textContent` digunakan untuk pesan biasa.

Waktu pembuatan tabel O(min(n,500)+k), dengan k pasien terpilih untuk membuat `Set`; ruang tambahan O(k) dan string baris tabel maksimal 500. Tidak menambah penghitung algoritma.

### 12.19.8 `solve()` — menghubungkan solver dengan tampilan

```javascript
function solve() {
  const { W, items } = inputs();
  const method = $('method').value;
  const result = measure(method === 'recursive' ? recursive : iterative, items, W);
  const used = result.chosen.reduce((sum, i) => sum + items[i].weight, 0);
  $('total').textContent = result.value.toLocaleString('id-ID');
  $('used').textContent = `${used} / ${W}`;
  $('count').textContent = result.chosen.length;
  $('countNote').textContent = `dari ${items.length} pasien`;
  $('ops').textContent = `${result.operations.toLocaleString('id-ID')} operasi dasar`;
  $('time').textContent = result.ms.toFixed(3).replace('.', ',');
  $('chosenLabel').textContent = method === 'recursive' ? 'Rekursif + memo' : 'Iteratif bottom-up';
  renderPatients(items, result);
  $('status').textContent = `Solusi ${method === 'recursive' ? 'rekursif bermemoisasi' : 'iteratif'} selesai; ${result.operations.toLocaleString('id-ID')} state dihitung.`;
}
```

Destructuring `const { W, items } = inputs()` mengambil dua properti dari object. Ternary memilih solver berdasarkan dropdown. `reduce()` menjumlahkan bed-day pasien yang dipilih. `toLocaleString('id-ID')` memformat angka sesuai locale Indonesia; `toFixed(3)` menampilkan tiga angka desimal. Fungsi lalu mengisi kartu metrik, memanggil `renderPatients()`, dan mengubah pesan status.

Alur: `inputs → measure → solver → metrik + renderPatients`. Biaya didominasi solver O(nW), lalu penjumlahan hasil O(k) dan tabel maksimal 500 baris. `solve()` tidak menambah operasi algoritmanya sendiri; ia hanya menampilkan counter dari solver.

### 12.19.9 `draw(points,W)` — menggambar canvas grafik

```javascript
function draw(points, W) {
  const canvas = $('chart'), box = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.round(box.width * dpr));
  canvas.height = Math.max(1, Math.round(box.height * dpr));
  const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);
  const width = box.width, height = box.height, pad = { l: 54, r: 12, t: 12, b: 30 };
  const plotW = Math.max(1, width - pad.l - pad.r), plotH = Math.max(1, height - pad.t - pad.b);
  const maxX = Math.max(1, ...points.map((p) => p.n));
  const maxY = Math.max(0.01, ...points.flatMap((p) => [p.iter, p.rec])) * 1.15;
  ctx.clearRect(0, 0, width, height); ctx.font = '11px system-ui'; ctx.fillStyle = colors.text;
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + plotH * i / 4;
    ctx.strokeStyle = colors.grid; ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(width - pad.r, y); ctx.stroke();
    ctx.textAlign = 'right'; ctx.fillText((maxY * (1 - i / 4)).toFixed(maxY < 1 ? 2 : 1), pad.l - 7, y + 4);
  }
  for (const [key, color] of [['iter', colors.iterative], ['rec', colors.recursive]]) {
    ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = 2.5;
    points.forEach((p, i) => {
      const x = pad.l + plotW * p.n / maxX, y = pad.t + plotH * (1 - p[key] / maxY);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.stroke();
    points.forEach((p) => {
      const x = pad.l + plotW * p.n / maxX, y = pad.t + plotH * (1 - p[key] / maxY);
      ctx.beginPath(); ctx.fillStyle = color; ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    });
  }
  ctx.fillStyle = colors.text; ctx.textAlign = 'center'; ctx.fillText('Jumlah pasien (n)', pad.l + plotW / 2, height - 3);
  ctx.save(); ctx.translate(12, pad.t + plotH / 2); ctx.rotate(-Math.PI / 2);
  ctx.fillText('Waktu (ms)', 0, 0); ctx.restore();
  $('chartNote').textContent = `Kapasitas ${W} bed-day · waktu rata-rata 5 pengukuran dalam milidetik.`;
}
```

Canvas mempunyai ukuran visual CSS dan ukuran pixel internal; `devicePixelRatio` membuat gambar tajam pada layar high-DPI. `getContext('2d')` memberi API gambar dua dimensi. `maxX` dan `maxY` menentukan skala, loop pertama menggambar lima garis bantu, lalu loop dua seri membuat garis dan titik. Rumus koordinat mengubah data n/waktu menjadi pixel. `save/translate/rotate/restore` memutar label sumbu Y. `points` paling banyak sembilan, sehingga biaya grafik O(p) dengan p≤9 dan tidak memengaruhi counter DP.

### 12.19.10 `compare()` — benchmark dan verifikasi dua algoritma

```javascript
function compare() {
  const { n, W } = inputs(), scenario = $('scenario').value;
  const sizes = [...new Set(Array.from({ length: 9 }, (_, i) => Math.max(1, Math.round(n ** (i / 8)))))];
  const points = sizes.map((size) => {
    const items = comparisonData(size, W, scenario);
    const iter = measure(iterative, items, W), rec = measure(recursive, items, W);
    if (iter.value !== rec.value) throw new Error(`Hasil algoritma berbeda pada n=${size}.`);
    return { n: size, iter: iter.ms, rec: rec.ms, iterOps: iter.operations, recOps: rec.operations };
  });
  lastPoints = points;
  $('bench').innerHTML = points.map((p) => `<tr><td>${p.n}</td><td class="num">${p.iter.toFixed(4).replace('.', ',')}</td><td class="num">${p.rec.toFixed(4).replace('.', ',')}</td><td class="num">${p.iterOps.toLocaleString('id-ID')}</td><td class="num">${p.recOps.toLocaleString('id-ID')}</td></tr>`).join('');
  draw(points, W);
  $('chartCapacity').textContent = `Kapasitas tetap ${W} bed-day pada setiap ukuran input.`;
  $('scenarioNote').textContent = `${scenarioText(scenario)} Sumbu X = jumlah pasien (n); sumbu Y = waktu rata-rata (ms). Setiap titik adalah rata-rata 5 pengukuran; nilainya sama dengan tabel.`;
  $('status').textContent = 'Perbandingan iteratif dan rekursif selesai.';
}
```

`Array.from` menghasilkan maksimal sembilan ukuran input berdasarkan pangkat `n^(i/8)`. `Set` menghapus ukuran yang sama; spread `...` mengubah Set menjadi array. Untuk setiap ukuran, fungsi membuat dataset yang sama untuk kedua metode, mengukur masing-masing, lalu memastikan `iter.value === rec.value`. Pemeriksaan ini penting: waktu hanya layak dibandingkan jika kedua algoritma memberikan jawaban optimum yang sama.

Hasil dirangkum menjadi `points`, diteruskan ke tabel dan `draw()`. `scenarioText()` membuat keterangan pola. Jumlah ukuran paling banyak 9, dan setiap solver dijalankan 6 kali per ukuran oleh `measure()`. Jadi total ada paling banyak `9×2×6=108` pemanggilan solver; analisis asimtotiknya tetap O(nW) untuk jumlah pengukuran tetap. **Counter DP** berasal dari dua solver, bukan dari `compare()`.

### 12.19.11 `scenarioText(value)` — keterangan pola

```javascript
function scenarioText(value) {
  return value === 'light'
    ? 'Kasus ringan memoization: lama rawat melebihi kapasitas sehingga sedikit state dihitung.'
    : value === 'dense'
      ? 'Kasus padat memoization: lama rawat satu bed-day sehingga banyak kapasitas dicapai.'
      : 'Data memakai Healthcare Dataset lokal atau data simulasi jika berkas tidak tersedia.';
}
```

Ternary bertingkat memilih salah satu keterangan berdasarkan nilai dropdown. Ia dipakai untuk teks bantuan saat pola berubah dan untuk keterangan benchmark. Kompleksitas O(1), tanpa penghitung operasi DP.

### 12.19.12 Event listener dan `loadDataset()` — menghubungkan aksi user ke fungsi

Event listener menghubungkan interaksi HTML dengan fungsi logika. `loadDataset()` dipanggil otomatis ketika script mencapai akhir, sehingga pengguna tidak perlu memilih file atau menekan tombol pemuatan.

```javascript
// Submit form tidak mengirim halaman ke alamat lain.
$('settingsForm').addEventListener('submit', (event) => event.preventDefault());
$('solve').addEventListener('click', solve);
$('compare').addEventListener('click', compare);
$('method').addEventListener('change', solve);
$('scenario').addEventListener('change', () => {
  $('scenarioHelp').textContent = scenarioText($('scenario').value);
});

async function loadDataset() {
  try {
    const response = await fetch('data/healthcare_dataset.csv');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const parsed = parseCSV(await response.text());
    imported = parsed.patients.slice(0, 1000);
    $('size').value = Math.min(36, imported.length);
    $('datasetStatus').classList.remove('error');
    $('datasetStatus').classList.add('active');
    $('datasetStatus').textContent = `Healthcare Dataset lokal aktif · ${imported.length.toLocaleString('id-ID')} pasien valid (maksimal 1.000)`;
    solve(); compare();
    $('status').textContent = `Dataset lokal siap. ${imported.length.toLocaleString('id-ID')} pasien tersedia untuk simulasi.`;
  } catch (error) {
    imported = null;
    $('datasetStatus').classList.remove('active');
    $('datasetStatus').classList.add('error');
    $('datasetStatus').textContent = 'Dataset lokal tidak dapat dibaca; data simulasi digunakan.';
    $('status').textContent = `Tidak dapat membaca data/healthcare_dataset.csv (${error.message}). Jalankan website melalui server lokal, misalnya python3 -m http.server 8000.`;
    solve(); compare();
  }
}

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (lastPoints.length) draw(lastPoints, Number($('capacity').value));
  }, 180);
});

loadDataset(); // Ambil CSV otomatis dan siapkan tampilan awal setelah berhasil.
```

`fetch()` membaca alamat relatif yang berada pada origin website. `response.ok` memeriksa apakah server berhasil mengembalikan file. `response.text()` membaca isi berkas; `parseCSV()` mengubah baris menjadi pasien; hasil valid disimpan pada `imported`. Sesudah status aktif ditampilkan, `solve()` mengisi kartu/rincian dan `compare()` mengisi tabel/grafik.

Jika akses gagal, `catch` menampilkan petunjuk menjalankan server lokal. Fungsi mengatur `imported = null`, sehingga `inputs()` dan `comparisonData()` menggunakan `demoData()` sebagai cadangan. Ini biasanya terjadi jika `index.html` dibuka langsung sebagai `file://`, karena browser membatasi permintaan `fetch()` dari file lokal. Jalankan `python3 -m http.server 8000` dari folder proyek lalu kunjungi `http://localhost:8000`.

Event resize memakai `clearTimeout()` dan `setTimeout()` untuk menunggu 180 ms sebelum menggambar ulang. Ini disebut debounce. Listener tidak menghitung operasi DP sendiri; kompleksitasnya mengikuti fungsi yang dipanggil.

### Ringkasan hubungan semua fungsi

```text
demoData / parseCSV
         ↓ menghasilkan items
inputs() → solve() → measure() → iterative() atau recursive()
                              ↓
                   renderPatients() + kartu hasil

inputs() → compare() → comparisonData() → measure(dua solver)
                                     ↓
                           tabel pengukuran + draw()
```

Dengan demikian seluruh fungsi di source mempunyai peran: `parseCSV` dan `demoData` menyiapkan pasien; `inputs` mengatur ukuran; dua solver menghitung optimum; `measure` mengukur; `solve` dan `compare` mengorkestrasi; `renderPatients` serta `draw` menyajikan hasil; listener menghubungkan semuanya ke tindakan user. Hanya dua solver yang menghitung `operations` DP; fungsi lain memiliki biaya waktu/ruang sendiri seperti dijelaskan di atas.

# 13. Kumpulan syntax yang dipakai

## JavaScript

| Syntax/API | Fungsi pada proyek |
| --- | --- |
| `const` / `let` | Deklarasi nilai tetap dan variabel yang berubah |
| `function` / `=>` | Membuat fungsi biasa dan arrow function |
| Object `{id,weight,value}` | Mewakili satu pasien atau hasil |
| Array `[]`, `Array.from`, `map`, `filter`, `reduce` | Membuat, mengubah, menyaring, dan menjumlahkan data |
| `Set` | Menghapus ukuran benchmark duplikat dan mengecek pilihan |
| `if`, `for`, `return` | Percabangan, perulangan, dan hasil fungsi |
| Rekursi `best(i+1,c)` | Memecah persoalan ke pasien berikutnya |
| Memo `memo[i][c]` | Menyimpan hasil state agar tidak dihitung dua kali |
| Template literal `` `${value}` `` | Membentuk teks dinamis |
| `fetch()` + `async/await` | Membaca CSV lokal secara otomatis dari server web |
| `addEventListener` | Menghubungkan tombol/select/resize ke fungsi |
| `textContent`, `innerHTML` | Mengubah teks dan baris tabel; data pengguna di-escape sebelum HTML |
| `Int32Array` | Menyimpan nilai DP integer dengan tipe tetap |
| `performance.now()` | Timer beresolusi tinggi untuk benchmark |
| Canvas 2D API | Menggambar grid, teks, garis, dan titik grafik |

## HTML

| Elemen/atribut | Fungsi |
| --- | --- |
| `header`, `main`, `aside`, `section`, `footer` | Menyusun makna bagian halaman |
| `label for` dan input `id` | Menghubungkan label dan kontrol |
| `select`, `option`, `input` | Menerima metode, ukuran, kapasitas, file, dan pola |
| `button type="button"` | Menjalankan aksi melalui JavaScript tanpa reload form |
| `table`, `thead`, `tbody`, `tr`, `th`, `td` | Menampilkan data pengukuran/pasien |
| `canvas` | Area grafik yang dilukis JavaScript |
| `details`, `summary` | Panel rincian yang dapat dibuka/tutup |
| `aria-label`, `role="status"`, `aria-live` | Membantu aksesibilitas pembaca layar |
| `defer` | Menjalankan script setelah HTML diparse |

## CSS

| Syntax | Fungsi |
| --- | --- |
| `:root` dan `--custom-property` | Variabel tema warna |
| `.class` / `#id` | Memilih elemen berdasar class/id |
| `box-sizing:border-box` | Menghitung padding dalam ukuran elemen |
| `display:grid`, `grid-template-columns` | Layout dua kolom responsif |
| `display:flex` | Menyusun elemen satu baris/kolom |
| `:hover`, `:focus-visible` | Tampilan hover dan fokus keyboard |
| `::before` / `::after` | Dekorasi header tanpa elemen tambahan |
| `clamp()` / `minmax()` | Ukuran yang adaptif dengan batas |
| `@media(max-width:...)` | Mengubah layout saat layar tablet/ponsel |
| `overflow:auto` | Mengizinkan tabel lebar digeser |

# 14. Pertanyaan coding on the spot

**Kenapa disebut 0/1?** Karena setiap pasien hanya dapat dipilih seluruhnya sekali atau tidak dipilih.

**Kenapa iteratif memakai baris `i-1`?** Agar pilihan pasien i hanya menambahkan nilai pasien sebelumnya; pasien i yang sama tidak dapat dipakai lagi.

**Apa state recursive?** Pasangan `(index pasien, kapasitas sisa)`. State yang sama selalu punya jawaban optimum yang sama.

**Apa fungsi memoization?** Mencatat jawaban state; pemanggilan berikutnya mengambil cache, bukan menghitung cabang ulang.

**Kenapa tabelnya `n+1` kali `W+1`?** Baris 0 berarti belum ada pasien; kolom 0..W berarti seluruh kapasitas integer termasuk nol.

**Mengapa dua metode `O(nW)`?** Iteratif mengisi maksimal n×W sel. Recursive bermemo menghitung maksimal n×W pasangan index/kapasitas satu kali.

**Mengapa jumlah operasi yang tampil berbeda?** Iteratif menghitung semua sel loop; recursive menghitung cache-miss non-dasar yang benar-benar dikunjungi. Sifat data menentukan state yang terjangkau.

**Apakah waktu ms selalu sama?** Tidak. Waktu bergantung perangkat, browser, beban sistem, dan timer. Kompleksitas menjelaskan pertumbuhan kerja, bukan satu angka pengukuran.

**Apakah skor adalah rekomendasi klinis?** Tidak. Itu nilai demonstrasi algoritma.

# 15. Checklist belajar

- [ ] Saya dapat memetakan pasien ke `(wᵢ,vᵢ)` dan kapasitas W.
- [ ] Saya dapat menulis rumus DP serta menjelaskan take/skip.
- [ ] Saya dapat mengisi tabel kecil dan melakukan backtracking.
- [ ] Saya dapat menjelaskan base case, cache hit, dan cache miss recursive.
- [ ] Saya dapat menghitung `n×(W+1)` dan menyederhanakan ke O(nW).
- [ ] Saya dapat menjelaskan ruang O(nW) dan recursion stack O(n).
- [ ] Saya dapat membaca satu baris pengukuran dan titik grafik yang sama.
- [ ] Saya dapat menerangkan bahwa skor pasien adalah asumsi simulasi.

# Lampiran A — Source code utuh

Lampiran berikut menyertakan setiap berkas source yang dijalankan aplikasi tanpa menghapus bagian. Penjelasan tiap bagian ada pada Bab 12.

## A.1 `index.html`

```html
<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f4f6f9"><meta name="description" content="Simulasi alokasi pasien dengan 0/1 knapsack.">
  <title>Alokasi Pasien — 0/1 Knapsack</title><link rel="stylesheet" href="style.css"><script src="script.js" defer></script>
</head>
<body>
  <header class="hero"><div class="hero-copy">
    <h1>Alokasi pasien berdasarkan kapasitas bed-day dan prioritas</h1>
    <p>Atur kapasitas rawat, pilih algoritma, lalu bandingkan alokasi dan waktu penyelesaian.</p>
  </div></header>
  <main class="layout">
    <aside class="controls" aria-label="Pengaturan simulasi">
      <h2>Atur simulasi</h2>
      <form id="settingsForm">
        <div class="form-field"><label for="method">Algoritma solusi</label><select id="method"><option value="iterative">Iteratif · bottom-up</option><option value="recursive">Rekursif · memoization</option></select></div>
        <div class="form-field"><label for="size">Ukuran input · pasien (n)</label><input id="size" type="number" min="1" max="1000" value="36" required><small>Hingga 1.000 pasien agar metode rekursif bermemoisasi tetap stabil.</small></div>
        <div class="form-field"><label for="capacity">Kapasitas · bed-day (W)</label><input id="capacity" type="number" min="5" max="200" value="90" required></div>
        <div class="form-field"><label for="scenario">Pola data perbandingan</label><select id="scenario"><option value="dataset">Dataset Healthcare lokal</option><option value="light">Kasus ringan rekursif</option><option value="dense">Kasus padat rekursif</option></select><p class="help" id="scenarioHelp">Perbandingan memakai dataset yang tersimpan di folder proyek.</p></div>
        <div class="dataset-status" id="datasetStatus" role="status" aria-live="polite">Memuat dataset lokal...</div>
        <button class="action-solve" id="solve" type="button">Cari alokasi pasien</button>
        <button class="action-compare" id="compare" type="button">Bandingkan waktu</button>
      </form>
      <p id="status" role="status" aria-live="polite">Sedang membaca dataset dari folder proyek.</p>
    </aside>
    <section class="results" aria-label="Hasil analisis">
      <div class="metrics">
        <div><span>Prioritas terpilih</span><strong id="total">—</strong><small>poin maksimum</small></div>
        <div><span>Kapasitas terpakai</span><strong id="used">— / —</strong><small>bed-day</small></div>
        <div><span>Pasien terpilih</span><strong id="count">—</strong><small id="countNote">dari — pasien</small></div>
        <div><span>Waktu solusi · ms</span><strong id="time">—</strong><small id="ops">— operasi dasar</small></div>
      </div>
      <section class="comparison" aria-label="Perbandingan waktu algoritma">
        <div><h2>Perbandingan waktu</h2><p class="muted" id="chartCapacity">Kapasitas tetap 90 bed-day pada setiap ukuran input.</p>
          <div class="legend"><span><i class="blue"></i>Iteratif</span><span><i class="coral"></i>Rekursif</span></div>
          <p class="muted" id="scenarioNote">Data memakai pasien yang dipilih. Sumbu X = jumlah pasien (n), sumbu Y = waktu rata-rata (ms). Setiap titik adalah rata-rata 5 pengukuran; nilainya sama dengan tabel.</p>
          <div class="chart-wrap"><canvas id="chart" role="img" aria-label="Grafik perbandingan waktu eksekusi iteratif dan rekursif">Grafik waktu kedua algoritma tampil setelah perbandingan dijalankan.</canvas></div>
          <p class="muted" id="chartNote">Grafik akan muncul setelah perbandingan dijalankan.</p>
        </div>
        <div><h2>Data pengukuran</h2><p class="muted">n = ukuran input; waktu ditulis dalam milidetik.</p><div class="table-scroll">
          <table class="measurement-table"><thead><tr><th>n</th><th>Iteratif<br>(ms)</th><th>Rekursif<br>(ms)</th><th>Sel DP<br>iteratif</th><th>State<br>rekursif</th></tr></thead><tbody id="bench"><tr><td colspan="5" class="empty">Jalankan perbandingan untuk mengisi tabel waktu.</td></tr></tbody></table>
        </div></div>
      </section>
      <details><summary>Rincian pasien <span id="chosenLabel">Belum dihitung</span></summary><p class="muted" id="patientNote">Hasil alokasi pasien akan tampil di sini.</p><div class="table-scroll">
        <table class="patient-table"><thead><tr><th>ID</th><th>Pasien / kondisi</th><th>Bed-day</th><th>Prioritas</th><th>Status</th></tr></thead><tbody id="patients"><tr><td colspan="5" class="empty">Jalankan algoritma untuk melihat alokasi pasien.</td></tr></tbody></table>
      </div></details>
      <footer>Iteratif mengisi semua sel DP; rekursif dengan memoization menghitung state yang dikunjungi. Keduanya memiliki waktu O(n · W).<br>Skor Emergency 100, Urgent 80, Elective 50 (tipe lain 60) adalah asumsi simulasi, bukan rekomendasi klinis. <a href="https://www.kaggle.com/datasets/prasad22/healthcare-dataset" target="_blank" rel="noreferrer">Healthcare Dataset (Kaggle)</a>.</footer>
    </section>
  </main>
</body>
</html>
```

## A.2 `style.css`

```css
:root {
  --ink: #172033;
  --muted: #687386;
  --paper: #f4f6f9;
  --line: #dfe5ec;
  --blue: #315fe8;
  --coral: #d96d4c;
  --teal: #075e68;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  background: var(--paper);
  color: var(--ink);
  font: 15px/1.55 Inter, "Aptos", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: 270px;
  padding: 42px clamp(24px, 5vw, 72px);
  display: flex;
  align-items: center;
  background: linear-gradient(112deg, #064e59 0%, #08727d 47%, #d5e8e8 100%);
}

.hero::after {
  content: "";
  position: absolute;
  z-index: -1;
  top: -220px;
  right: 3%;
  width: 460px;
  height: 460px;
  border: 1px solid rgb(255 255 255 / 20%);
  border-radius: 50%;
  box-shadow: 0 0 0 35px rgb(255 255 255 / 7%), 0 0 0 75px rgb(255 255 255 / 5%);
}

.hero-copy { width: min(100%, 900px); color: #fff; }
.hero h1 { max-width: 850px; margin: 0 0 14px; font-size: clamp(32px, 4.4vw, 56px); line-height: 1.08; letter-spacing: -.04em; }
.hero p { max-width: 760px; margin: 0; color: #e6f3f4; font-size: 16px; }

.layout {
  width: min(1600px, 100%);
  margin: auto;
  padding: 30px clamp(18px, 4vw, 64px) 48px;
  display: grid;
  grid-template-columns: minmax(250px, 310px) minmax(0, 1fr);
  gap: 36px;
  align-items: start;
}

.controls { position: sticky; top: 16px; min-width: 0; padding: 2px 26px 15px 0; border-right: 1px solid var(--line); }
.results { min-width: 0; }
h2 { margin: 0 0 5px; font-size: 19px; line-height: 1.35; letter-spacing: -.025em; }

.controls form { display: grid; gap: 11px; }
.form-field { display: grid; min-width: 0; gap: 5px; }
.controls label { font-size: 13px; font-weight: 700; }
.controls input, .controls select {
  display: block;
  width: 100%;
  min-height: 42px;
  margin-top: 5px;
  padding: 9px 11px;
  border: 1px solid #d4dce7;
  border-radius: 8px;
  background: #fff;
  color: var(--ink);
  font: inherit;
}
.controls input:focus-visible, .controls select:focus-visible, button:focus-visible, summary:focus-visible, a:focus-visible { outline: 3px solid rgb(49 95 232 / 24%); outline-offset: 2px; }
.help { margin: 0; color: var(--muted); font-size: 11px; line-height: 1.45; }
.dataset-status { min-width: 0; padding: 8px 10px; border: 1px solid #dfe5ec; border-radius: 8px; background: #f7f8fa; color: var(--muted); font-size: 11px; line-height: 1.4; overflow-wrap: anywhere; }
.dataset-status.active { border-color: #b8dfce; background: #edf8f2; color: #17633d; font-weight: 650; }
.dataset-status.active::before { content: "✓  "; font-weight: 800; }
.dataset-status.error { border-color: #f0c7ba; background: #fff3ef; color: #923a24; }
.controls button { min-height: 44px; margin-top: 3px; padding: 10px 13px; border: 1px solid transparent; border-radius: 9px; font: inherit; font-weight: 700; cursor: pointer; box-shadow: 0 2px 5px rgb(23 32 51 / 9%); transition: background .15s ease, border-color .15s ease, transform .15s ease, box-shadow .15s ease; }
.controls button:hover { transform: translateY(-1px); box-shadow: 0 5px 12px rgb(23 32 51 / 13%); }
.controls button:active { transform: translateY(0); }
.action-solve { background: var(--blue); color: #fff; }
.action-solve:hover { background: #244ac1; }
.action-compare { border-color: #cdd7e5 !important; background: #fff; color: #33445f; }
.action-compare:hover { border-color: #9eacc1 !important; background: #f8faff; }
#status { min-height: 36px; margin: 13px 0 0; color: var(--teal); font-size: 12px; font-weight: 650; }
.muted { color: var(--muted); font-size: 12px; }
.controls > .muted { margin: 8px 0; }

.metrics { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); padding-bottom: 18px; border-bottom: 1px solid var(--line); }
.metrics > div { min-width: 0; padding: 0 15px; border-left: 1px solid var(--line); }
.metrics > div:first-child { padding-left: 0; border: 0; }
.metrics span, .metrics small { display: block; color: var(--muted); font-size: 12px; }
.metrics span { font-weight: 700; }
.metrics strong { display: block; margin: 4px 0; font-size: clamp(21px, 2.3vw, 27px); line-height: 1.2; letter-spacing: -.035em; font-variant-numeric: tabular-nums; }

.comparison { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(285px, .8fr); gap: 28px; padding: 22px 0; border-bottom: 1px solid var(--line); }
.comparison > div { min-width: 0; }
.comparison .muted { margin: 5px 0 10px; line-height: 1.45; }
.legend { display: flex; flex-wrap: wrap; gap: 14px; margin: 10px 0; color: var(--muted); font-size: 12px; }
.legend span { display: flex; align-items: center; gap: 6px; }
.legend i { width: 9px; height: 9px; border-radius: 50%; background: var(--blue); }
.legend .coral { background: var(--coral); }
.chart { display: block; width: 100%; height: auto; min-height: 215px; overflow: visible; }
.chart text { fill: var(--muted); font: 11px Inter, system-ui, sans-serif; }
.gridline { stroke: var(--line); stroke-width: 1; }

.table-scroll { min-width: 0; overflow: auto; }
table { width: 100%; border-collapse: collapse; font-size: 12px; }
th { padding: 9px 7px; border-bottom: 1px solid var(--line); color: var(--muted); font-size: 11px; white-space: nowrap; }
td { padding: 9px 7px; border-bottom: 1px solid #e9edf2; }
.measurement-table { min-width: 480px; table-layout: fixed; }
.measurement-table th, .measurement-table td { text-align: center; }
.patient-table { min-width: 650px; table-layout: fixed; }
.patient-table th, .patient-table td { text-align: center; }
.patient-table th:nth-child(1) { width: 72px; }
.patient-table th:nth-child(2) { width: 30%; }
.patient-table th:nth-child(3), .patient-table th:nth-child(4) { width: 15%; }
.patient-table th:nth-child(5) { width: 24%; }
.patient-table td { overflow-wrap: anywhere; }
tbody tr:last-child td { border: 0; }
tbody tr:hover { background: #f8f9fb; }
.num { font-variant-numeric: tabular-nums; }
.empty { padding: 18px; color: var(--muted); text-align: center; }
details { padding: 18px 0; border-bottom: 1px solid var(--line); }
summary { display: flex; justify-content: space-between; gap: 14px; cursor: pointer; font-weight: 750; }
summary span { color: var(--muted); font-size: 12px; font-weight: 500; }
details > .muted { margin: 12px 0 4px; }
footer { padding: 14px 0; color: var(--muted); font-size: 11px; line-height: 1.65; }
footer a { color: #244ac1; }

@media (max-width: 900px) {
  .layout { grid-template-columns: 1fr; gap: 24px; }
  .controls { position: static; padding: 0 0 20px; border: 0; border-bottom: 1px solid var(--line); }
  .controls form { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 16px; }
  .controls h2, .controls > #status { grid-column: 1 / -1; }
  .dataset-status, .controls button { grid-column: 1 / -1; }
  .comparison { grid-template-columns: 1fr; }
}

@media (max-width: 560px) {
  .hero { min-height: 285px; padding: 30px 20px; }
  .hero h1 { font-size: 35px; }
  .hero p { font-size: 14px; }
  .layout { padding: 22px 16px 32px; }
  .controls form { grid-template-columns: 1fr; }
  .dataset-status, .controls button, .controls h2, .controls > #status { grid-column: auto; }
  .metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 0; }
  .metrics > div:nth-child(3) { padding-left: 0; border-left: 0; }
  .metrics strong { font-size: 23px; }
  .chart { min-height: 185px; }
}

/* Canvas benchmark dan status dataset lokal. */
.chart-wrap { width: 100%; min-width: 0; }
#chart { display: block; width: 100%; height: 250px; }
.table-note { margin: 12px 0 4px; }
@media (max-width: 560px) { #chart { height: 215px; } }
```

## A.3 `script.js`

```javascript
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const colors = { iterative: '#315fe8', recursive: '#e37a58', grid: '#dfe5ec', text: '#687386' };
  let imported = null;
  let lastPoints = [];

  function demoData(n) {
    let seed = 103;
    const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    return Array.from({ length: n }, (_, i) => ({
      id: `P${String(i + 1).padStart(3, '0')}`,
      name: `Pasien simulasi ${i + 1}`,
      weight: 1 + Math.floor(random() * 12),
      value: 15 + Math.floor(random() * 86),
    }));
  }

  function parseCSV(text) {
    const rows = [];
    let row = [], field = '', quoted = false;
    // Berkas proyek menyediakan 1.000 baris pertama sebagai data kerja.
    for (let i = 0; i < text.length && rows.length <= 1000; i++) {
      const ch = text[i];
      if (quoted && ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = !quoted;
      else if (ch === ',' && !quoted) { row.push(field); field = ''; }
      else if ((ch === '\n' || ch === '\r') && !quoted) {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(field);
        if (row.some((cell) => cell.trim())) rows.push(row);
        row = []; field = '';
      } else field += ch;
    }
    row.push(field);
    if (row.some((cell) => cell.trim())) rows.push(row);
    if (quoted) throw new Error('Tanda kutip pada CSV belum berpasangan.');
    if (rows.length < 2) throw new Error('CSV harus berisi judul kolom dan data pasien.');

    const normalize = (s) => s.replace(/^\uFEFF/, '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    const headers = rows[0].map(normalize);
    const col = (...names) => headers.findIndex((h) => names.includes(h));
    const wi = col('weight', 'bed_day', 'bed_days', 'length_of_stay_days', 'length_of_stay', 'time_in_hospital');
    const vi = col('value', 'priority', 'priority_score');
    const ai = col('date_of_admission', 'admission_date');
    const di = col('discharge_date');
    const ti = col('admission_type', 'admissiontype');
    const ni = col('medical_condition', 'medicalcondition', 'primary_diagnosis', 'name');
    if (wi < 0 && (ai < 0 || di < 0)) throw new Error('CSV perlu kolom lama rawat atau tanggal masuk dan keluar.');

    const days = (value) => {
      const text = String(value || '').trim();
      let match = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
      let year, month, day;
      if (match) [, year, month, day] = match.map(Number);
      else {
        match = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
        if (match) [, month, day, year] = match.map(Number);
      }
      if (match) {
        const timestamp = Date.UTC(year, month - 1, day), date = new Date(timestamp);
        return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
          ? timestamp / 86400000 : NaN;
      }
      const date = Date.parse(text);
      return Number.isFinite(date) ? Math.floor(date / 86400000) : NaN;
    };
    const priority = (type) => {
      const value = String(type || '').toLowerCase();
      return value.includes('emergency') ? 100 : value.includes('urgent') ? 80 : value.includes('newborn') ? 70 : value.includes('elective') ? 50 : 60;
    };
    const patients = rows.slice(1).map((data, i) => {
      const rawWeight = wi >= 0 ? Number(data[wi]) : days(data[di]) - days(data[ai]);
      const weight = wi >= 0 ? Math.round(rawWeight) : rawWeight >= 0 ? Math.max(1, Math.round(rawWeight)) : NaN;
      const value = Math.round(vi >= 0 ? Number(data[vi]) : priority(data[ti]));
      return {
        id: `P${String(i + 1).padStart(3, '0')}`,
        name: ni >= 0 ? data[ni] || `Pasien ${i + 1}` : `Pasien ${i + 1}`,
        weight,
        value,
      };
    });
    const validPatients = patients.filter((p) => Number.isSafeInteger(p.weight) && p.weight > 0 && Number.isSafeInteger(p.value) && p.value > 0 && p.value <= 2000000);
    if (!validPatients.length) throw new Error('Tidak ada data pasien valid di CSV. Periksa tanggal, lama rawat, dan skor prioritas.');
    return { patients: validPatients, skipped: patients.length - validPatients.length };
  }

  function comparisonData(n, W, scenario) {
    if (scenario === 'light') return Array.from({ length: n }, (_, i) => ({ id: `P${i + 1}`, name: 'Kasus ringan', weight: W + 1, value: 60 }));
    if (scenario === 'dense') return Array.from({ length: n }, (_, i) => ({ id: `P${i + 1}`, name: 'Kasus padat', weight: 1, value: 60 }));
    return imported ? imported.slice(0, n) : demoData(n);
  }

  function iterative(items, W) {
    const n = items.length;
    const dp = Array.from({ length: n + 1 }, () => new Int32Array(W + 1));
    let operations = 0;
    for (let i = 1; i <= n; i++) {
      const { weight, value } = items[i - 1];
      for (let c = 0; c <= W; c++) {
        dp[i][c] = weight <= c ? Math.max(dp[i - 1][c], dp[i - 1][c - weight] + value) : dp[i - 1][c];
        operations++;
      }
    }
    const chosen = [];
    for (let i = n, c = W; i > 0; i--) {
      if (dp[i][c] !== dp[i - 1][c]) { chosen.push(i - 1); c -= items[i - 1].weight; }
    }
    return { value: dp[n][W], chosen: chosen.reverse(), operations };
  }

  // 0/1 Knapsack rekursif top-down dengan memo: paling banyak n·(W+1) state.
  function recursive(items, W) {
    const n = items.length;
    const memo = Array.from({ length: n + 1 }, () => new Int32Array(W + 1).fill(-1));
    let operations = 0;
    function best(i, c) {
      if (i === n || c === 0) return 0;
      if (memo[i][c] !== -1) return memo[i][c];
      operations++;
      const item = items[i];
      const skip = best(i + 1, c);
      const take = item.weight <= c ? item.value + best(i + 1, c - item.weight) : -1;
      return (memo[i][c] = Math.max(skip, take));
    }
    const value = best(0, W), chosen = [];
    for (let i = 0, c = W; i < n && c > 0; i++) {
      if (best(i, c) !== best(i + 1, c)) { chosen.push(i); c -= items[i].weight; }
    }
    return { value, chosen, operations };
  }

  function inputs() {
    const size = $('size'), capacity = $('capacity');
    const maxN = imported ? imported.length : 1000;
    const n = Math.max(1, Math.min(maxN, Number.parseInt(size.value, 10) || 36));
    const W = Math.max(5, Math.min(200, Number.parseInt(capacity.value, 10) || 90));
    size.min = '1'; size.max = String(maxN); size.value = n; capacity.value = W;
    return { n, W, items: imported ? imported.slice(0, n) : demoData(n) };
  }

  function measure(fn, items, W) {
    fn(items, W); // pemanasan agar pemanggilan pertama tidak mendominasi waktu.
    let result, total = 0;
    for (let i = 0; i < 5; i++) {
      const start = performance.now(); result = fn(items, W); total += performance.now() - start;
    }
    return { ...result, ms: total / 5 };
  }

  function renderPatients(items, result) {
    const selected = new Set(result.chosen);
    const shown = items.slice(0, 500);
    $('patientNote').textContent = items.length > shown.length ? `Menampilkan 500 dari ${items.length.toLocaleString('id-ID')} pasien agar tabel tetap ringan.` : `${items.length.toLocaleString('id-ID')} pasien ditampilkan.`;
    $('patients').innerHTML = shown.map((p, i) => `<tr><td>${p.id}</td><td>${p.name.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])}</td><td class="num">${p.weight}</td><td class="num">${p.value}</td><td>${selected.has(i) ? 'Dialokasikan' : 'Tidak dipilih'}</td></tr>`).join('');
  }

  function solve() {
    const { W, items } = inputs();
    const method = $('method').value;
    const result = measure(method === 'recursive' ? recursive : iterative, items, W);
    const used = result.chosen.reduce((sum, i) => sum + items[i].weight, 0);
    $('total').textContent = result.value.toLocaleString('id-ID');
    $('used').textContent = `${used} / ${W}`;
    $('count').textContent = result.chosen.length;
    $('countNote').textContent = `dari ${items.length} pasien`;
    $('ops').textContent = `${result.operations.toLocaleString('id-ID')} operasi dasar`;
    $('time').textContent = result.ms.toFixed(3).replace('.', ',');
    $('chosenLabel').textContent = method === 'recursive' ? 'Rekursif + memo' : 'Iteratif bottom-up';
    renderPatients(items, result);
    $('status').textContent = `Solusi ${method === 'recursive' ? 'rekursif bermemoisasi' : 'iteratif'} selesai; ${result.operations.toLocaleString('id-ID')} state dihitung.`;
  }

  function draw(points, W) {
    const canvas = $('chart'), box = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(box.width * dpr));
    canvas.height = Math.max(1, Math.round(box.height * dpr));
    const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);
    const width = box.width, height = box.height, pad = { l: 54, r: 12, t: 12, b: 30 };
    const plotW = Math.max(1, width - pad.l - pad.r), plotH = Math.max(1, height - pad.t - pad.b);
    const maxX = Math.max(1, ...points.map((p) => p.n));
    const maxY = Math.max(0.01, ...points.flatMap((p) => [p.iter, p.rec])) * 1.15;
    ctx.clearRect(0, 0, width, height); ctx.font = '11px system-ui'; ctx.fillStyle = colors.text;
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + plotH * i / 4;
      ctx.strokeStyle = colors.grid; ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(width - pad.r, y); ctx.stroke();
      ctx.textAlign = 'right'; ctx.fillText((maxY * (1 - i / 4)).toFixed(maxY < 1 ? 2 : 1), pad.l - 7, y + 4);
    }
    for (const [key, color] of [['iter', colors.iterative], ['rec', colors.recursive]]) {
      ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = 2.5;
      points.forEach((p, i) => {
        const x = pad.l + plotW * p.n / maxX, y = pad.t + plotH * (1 - p[key] / maxY);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      });
      ctx.stroke();
      points.forEach((p) => {
        const x = pad.l + plotW * p.n / maxX, y = pad.t + plotH * (1 - p[key] / maxY);
        ctx.beginPath(); ctx.fillStyle = color; ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
      });
    }
    ctx.fillStyle = colors.text; ctx.textAlign = 'center'; ctx.fillText('Jumlah pasien (n)', pad.l + plotW / 2, height - 3);
    ctx.save(); ctx.translate(12, pad.t + plotH / 2); ctx.rotate(-Math.PI / 2);
    ctx.fillText('Waktu (ms)', 0, 0); ctx.restore();
    $('chartNote').textContent = `Kapasitas ${W} bed-day · waktu rata-rata 5 pengukuran dalam milidetik.`;
  }

  function compare() {
    const { n, W } = inputs(), scenario = $('scenario').value;
    const sizes = [...new Set(Array.from({ length: 9 }, (_, i) => Math.max(1, Math.round(n ** (i / 8)))))];
    const points = sizes.map((size) => {
      const items = comparisonData(size, W, scenario);
      const iter = measure(iterative, items, W), rec = measure(recursive, items, W);
      if (iter.value !== rec.value) throw new Error(`Hasil algoritma berbeda pada n=${size}.`);
      return { n: size, iter: iter.ms, rec: rec.ms, iterOps: iter.operations, recOps: rec.operations };
    });
    lastPoints = points;
    $('bench').innerHTML = points.map((p) => `<tr><td>${p.n}</td><td class="num">${p.iter.toFixed(4).replace('.', ',')}</td><td class="num">${p.rec.toFixed(4).replace('.', ',')}</td><td class="num">${p.iterOps.toLocaleString('id-ID')}</td><td class="num">${p.recOps.toLocaleString('id-ID')}</td></tr>`).join('');
    draw(points, W);
    $('chartCapacity').textContent = `Kapasitas tetap ${W} bed-day pada setiap ukuran input.`;
    $('scenarioNote').textContent = `${scenarioText(scenario)} Sumbu X = jumlah pasien (n); sumbu Y = waktu rata-rata (ms). Setiap titik adalah rata-rata 5 pengukuran; nilainya sama dengan tabel.`;
    $('status').textContent = 'Perbandingan iteratif dan rekursif selesai.';
  }

  function scenarioText(value) {
    return value === 'light'
      ? 'Kasus ringan memoization: lama rawat melebihi kapasitas sehingga sedikit state dihitung.'
      : value === 'dense'
        ? 'Kasus padat memoization: lama rawat satu bed-day sehingga banyak state kapasitas dicapai.'
        : 'Data memakai dataset Healthcare lokal atau data simulasi jika berkas tidak tersedia.';
  }

  $('settingsForm').addEventListener('submit', (event) => event.preventDefault());
  $('solve').addEventListener('click', solve);
  $('compare').addEventListener('click', compare);
  $('method').addEventListener('change', solve);
  $('scenario').addEventListener('change', () => {
    $('scenarioHelp').textContent = scenarioText($('scenario').value);
  });
  async function loadDataset() {
    try {
      const response = await fetch('data/healthcare_dataset.csv');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const parsed = parseCSV(await response.text());
      imported = parsed.patients.slice(0, 1000);
      $('size').value = Math.min(36, imported.length);
      $('datasetStatus').classList.remove('error');
      $('datasetStatus').classList.add('active');
      $('datasetStatus').textContent = `Healthcare Dataset lokal aktif · ${imported.length.toLocaleString('id-ID')} pasien valid (maksimal 1.000)`;
      solve(); compare();
      $('status').textContent = `Dataset lokal siap. ${imported.length.toLocaleString('id-ID')} pasien tersedia untuk simulasi.`;
    } catch (error) {
      imported = null;
      $('datasetStatus').classList.remove('active');
      $('datasetStatus').classList.add('error');
      $('datasetStatus').textContent = 'Dataset lokal tidak dapat dibaca; data simulasi digunakan.';
      $('status').textContent = `Tidak dapat membaca data/healthcare_dataset.csv (${error.message}). Jalankan website melalui server lokal, misalnya python3 -m http.server 8000.`;
      solve(); compare();
    }
  }

  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { if (lastPoints.length) draw(lastPoints, Number($('capacity').value)); }, 180); });
  loadDataset();
})();
```
