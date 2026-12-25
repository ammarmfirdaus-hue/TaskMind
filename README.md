# TaskMind

Task tracker mahasiswa berbasis HTML, CSS dan JavaScript murni. Dari direktori ini, jalankan server lokal dengan PHP.

```sh
php -S 127.0.0.1:8175
```

Buka [TaskMind](http://127.0.0.1:8175/). Gunakan browser modern serta alamat, port dan profil yang sama untuk melihat kembali tugas. Hentikan server dengan Ctrl+C. Tidak ada instalasi paket aplikasi.

Pilih Tambah tugas, masukkan judul, pilih satu dari enam saran mata kuliah atau ketik sendiri, lalu tentukan tenggat. Edit mempertahankan status. Centang untuk menyelesaikan dan tekan lagi untuk membatalkan. Filter memakai tanggal tenggat. Hapus filter mengembalikan semua tugas.

Data disimpan pada localStorage dengan kunci taskmind.tasks.v1. Menghapus data situs atau menutup sesi privat dapat menghilangkan catatan. Belum ada sinkronisasi atau penghapusan tugas. Gunakan profil terpisah untuk data percobaan.
