# TaskMind

TaskMind membantu mahasiswa mencatat tugas per mata kuliah, memantau tenggat, dan menandai pekerjaan yang sudah selesai. Pilih kartu mata kuliah dan tanggal untuk melihat tugas yang perlu dikerjakan. Aplikasi berjalan di peramban tanpa akun atau server basis data.

[Mulai menggunakan TaskMind](#menjalankan-taskmind) · [Panduan filter](#menggunakan-filter) · [Penyimpanan](#penyimpanan-dan-privasi) · [Pengujian](#pengujian)

![Tampilan desktop TaskMind dengan filter Pemrograman Web Lanjutan aktif](docs/desktop.png)

[Tampilan ponsel](docs/mobile.png) · Kedua tangkapan layar menggunakan data simulasi.

## Menjalankan TaskMind

Siapkan peramban modern yang mendukung `localStorage` dan `crypto.randomUUID()`. Untuk menyajikan berkas secara lokal, gunakan PHP CLI atau Python 3. Tidak ada paket aplikasi yang perlu diinstal.

1. Ekstrak ZIP proyek atau buka salinan repositori.
2. Buka terminal di direktori yang berisi `index.html`.
3. Jalankan **satu** dari dua perintah berikut.

**PHP CLI**

```sh
php -S 127.0.0.1:8175
```

**Python 3**

```sh
python -m http.server 8175 --bind 127.0.0.1
```

Buka [TaskMind di peramban](http://127.0.0.1:8175/). Biarkan terminal berjalan selama aplikasi digunakan. Tekan **Ctrl+C** untuk menghentikan server. Jika port 8175 sudah digunakan, ganti nomor port pada perintah dan alamat peramban. Port baru memiliki ruang penyimpanan tersendiri.

## Mencatat dan memperbarui tugas

1. Pilih **Tambah tugas**. Isi judul, mata kuliah, dan tanggal tenggat. Semua kolom wajib diisi.
2. Pilih salah satu saran mata kuliah atau ketik nama sendiri. Gunakan tombol panah untuk menelusuri saran, **Enter** untuk memilih, dan **Esc** untuk menutup daftar.
3. Pilih **Simpan tugas**. Daftar diurutkan dari tanggal tenggat paling awal. Dua mata kuliah boleh memiliki tugas dengan judul yang sama.
4. Centang tugas untuk menandainya selesai. Lepaskan centang untuk mengembalikan statusnya.
5. Pilih **Edit** untuk mengubah judul, mata kuliah, atau tanggal tanpa mengubah status. Pilih **Simpan perubahan** atau **Batal**.

Versi ini belum menyediakan penghapusan tugas. Gunakan profil peramban terpisah jika ingin mencoba dengan data simulasi.

## Menggunakan filter

| Tindakan | Hasil |
|---|---|
| Pilih kartu mata kuliah | Daftar hanya menampilkan tugas mata kuliah tersebut. Pilih kartu lain untuk berpindah. |
| Pilih lagi kartu yang aktif | Filter mata kuliah dilepas. Tanggal yang dipilih tetap berlaku. |
| Pilih tanggal pada **Semua tanggal** | Daftar menampilkan tugas dengan tenggat tepat pada tanggal itu, termasuk tugas selesai. |
| Pilih **Hapus filter** | Filter tanggal dilepas. Kartu mata kuliah yang aktif tetap berlaku. |

**Contoh.** Pilih **Statistika** dan tanggal **10 Januari 2027**. Daftar hanya menampilkan tugas Statistika dengan tenggat 10 Januari. Ringkasan kartu tetap menghitung seluruh tugas Statistika dari semua tanggal. Progres pada banner mencakup semua mata kuliah.

Jika tugas yang baru disimpan tidak muncul, periksa kedua filter. Tugas yang diedit bisa keluar dari hasil saat mata kuliah atau tenggatnya berubah.

| Kartu | Nama mata kuliah |
|---|---|
| Web Lanjutan | Pemrograman Web Lanjutan |
| Jaringan | Jaringan Komputer |
| Statistika | Statistika |
| SIM | Sistem Informasi Manajemen |
| PBO | Pemrograman Berorientasi Objek |
| Bisnis Informasi | Bisnis Informasi |

Filter kartu mencocokkan nama lengkap tanpa membedakan huruf besar dan kecil. Gunakan saran yang tersedia agar nama cocok. Mata kuliah lain tetap bisa dicatat dan muncul dalam daftar saat filter mata kuliah dilepas.

## Penyimpanan dan privasi

TaskMind menyimpan daftar tugas sebagai JSON di `localStorage` dengan kunci `taskmind.tasks.v1`. Setiap tugas memiliki ID unik, nama mata kuliah, judul, tanggal tenggat dalam format `YYYY-MM-DD`, dan status selesai.

- Gunakan perangkat, profil peramban, protokol, nama host, dan port yang sama untuk membuka kembali data. Alamat `localhost` dan `127.0.0.1` memiliki penyimpanan berbeda.
- Tidak ada sinkronisasi antarperangkat. ZIP dan riwayat Git hanya memuat berkas proyek. Menghapus data situs atau mengakhiri sesi privat dapat menghilangkan daftar tugas.
- Orang lain yang menggunakan profil peramban yang sama dapat melihat tugas yang tersimpan. Hindari memasukkan informasi sensitif.

### Pemecahan masalah

| Gejala | Langkah yang disarankan |
|---|---|
| Halaman tidak terbuka | Pastikan server berjalan dari direktori yang berisi `index.html`. Cocokkan alamat dan port, lalu buka melalui HTTP lokal. |
| Data berubah di tab lain | Salin isian yang belum tersimpan, muat ulang halaman, lalu periksa versi terbaru sebelum mengedit kembali. |
| Perubahan gagal disimpan | Periksa izin penyimpanan situs dan ruang penyimpanan perangkat. Pertahankan isian sampai penyimpanan berhasil. |
| Data lama tidak dapat dibaca | Hindari menghapus data situs. Periksa izin peramban dan amankan salinan nilai penyimpanan sebelum pemulihan. |

## Struktur proyek

| Lokasi | Peran |
|---|---|
| [index.html](index.html) | Struktur halaman, formulir, dan ilustrasi SVG isometrik |
| [css/style.css](css/style.css) | Tata letak responsif dan komponen dasar |
| [css/isometric.css](css/isometric.css) | Kartu, perspektif, animasi, dan dukungan pengurangan gerak |
| [css/](css/) | Aset ilustrasi lokal dan lembar gaya |
| [js/app.js](js/app.js) | Validasi, pengelolaan tugas, penyimpanan, filter, dan progres |
| [docs/](docs/) | Tangkapan layar desktop dan ponsel |

## Pengujian

Versi aplikasi pada commit `abebd7c` diperiksa menggunakan Playwright dan Chrome dalam profil sementara. Pengujian filter menggunakan klik pada lebar 1280 piksel dan simulasi sentuhan pada lebar 390 piksel.

| Kelompok pengujian | Hasil |
|---|---:|
| Fungsi utama, validasi, dan penyimpanan | 11/11 lulus |
| Notifikasi dan daftar saran | 2/2 lulus |
| Filter mata kuliah pada desktop | 13/13 lulus |
| Filter mata kuliah pada simulasi ponsel | 13/13 lulus |

Total 39 eksekusi lulus. Skenario filter yang sama diuji pada dua ukuran layar. Hasil ini belum mencakup perangkat seluler fisik atau peramban lain.

**Temuan visual terbuka.** Ikon centang putih di sebelah nama TaskMind tidak terlihat pada latar header putih.

### Pemeriksaan singkat setelah instalasi

Dalam profil uji, buat dua tugas dengan tenggat sama dan mata kuliah berbeda. Aktifkan satu kartu dan pilih tanggal tersebut. Pastikan hanya tugas yang cocok terlihat. Centang tugas, muat ulang, lalu pastikan kedua tugas masih ada dan status terakhir tersimpan.

## Konteks pengembangan

TaskMind dikembangkan untuk Misi 5 dalam tugas eksplorasi AI Agent. Mahasiswa menentukan kebutuhan, meninjau rancangan, dan mengubah kapitalisasi serta elemen logo di HTML. Codex membantu implementasi aplikasi, termasuk filter mata kuliah, pengujian, dan dokumentasi. Tag `taskmind-agent-v1` menandai versi awal agen untuk penelusuran perubahan melalui Git.
