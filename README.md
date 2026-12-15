# Website Bergo by Ayu

Alamat website: https://bergo-by-ayu.vercel.app/

Website toko online (HTML, CSS, JavaScript) tanpa proses build. Klik dua kali `index.html` untuk membukanya.

Ada dua mode:

| Mode | Kapan aktif | Data disimpan di |
|---|---|---|
| Demo | `js/config.js` masih kosong | Browser yang dipakai saat itu |
| Supabase | `js/config.js` sudah diisi | Database Supabase milik Anda |

## Akun mode demo

| Peran | Email | Password |
|---|---|---|
| Pelanggan | demo@bergobyu.com | BergoAyu123 |
| Admin | kerudungbyayu@gmail.com | AdminAyu123 |

Kedua akun ini hanya ada di mode demo. Di Supabase, akun harus dibuat dulu (langkah 4 dan 5).

## Menghubungkan Supabase

> Status: langkah 1 sampai 3 **sudah dikerjakan** untuk project `bergo-by-ayu`. Jangan jalankan ulang file SQL di project itu. Sisanya mulai dari langkah 4. Untuk kembali ke mode demo, kosongkan kedua nilai di `js/config.js`.

1. Buat project baru di https://supabase.com. Tunggu sampai siap.
2. Buka **SQL Editor**, tempel isi `supabase/01_skema.sql`, lalu Run. Setelah itu lakukan hal yang sama untuk `supabase/02_data_awal.sql`. Masing-masing cukup sekali.
3. Di pengaturan project, salin **Project URL** dan kunci **anon/publishable**, lalu isi `js/config.js`:

   ```js
   window.BA_CONFIG = {
     SUPABASE_URL: 'https://xxxx.supabase.co',
     SUPABASE_ANON_KEY: 'kunci-anon-anda'
   };
   ```

   Jangan pernah memakai kunci `service_role` atau `secret` di file ini.
4. **Akun admin.** Buka **Authentication > Users > Add user**, isi `kerudungbyayu@gmail.com` dengan password kuat pilihan Anda, dan centang konfirmasi otomatis. Lalu jalankan di SQL Editor:

   ```sql
   select public.jadikan_admin('kerudungbyayu@gmail.com');
   ```

   Hasilnya harus "BERHASIL". Admin sengaja tidak diberikan otomatis berdasarkan email, supaya orang lain tidak bisa merebutnya dengan mendaftar lebih dulu.
5. **Akun demo.** Dengan cara yang sama, tambahkan `demo@bergobyu.com` dengan password `BergoAyu123`. Tidak perlu dijadikan admin. Hapus akun ini sebelum toko dipakai sungguhan.
6. Di **Authentication > URL Configuration**, isi Site URL dan Redirect URLs dengan alamat website Anda. Ini dipakai untuk tautan konfirmasi email dan lupa password.

## Mengunggah ke internet

Unggah seluruh folder ini ke Netlify, Vercel, atau GitHub Pages. Tidak perlu perintah build. Panel admin ada di `/admin/`.

## Sebelum menerima pembeli sungguhan

- Ganti nomor WhatsApp dan nomor rekening contoh di **Admin > Pengaturan Toko**.
- Ganti foto kerudung dengan foto milik sendiri.
- Pembayaran masih simulasi: pelanggan bisa menandai pesanannya sendiri sebagai dibayar. Untuk pembayaran asli, pasang Midtrans atau Xendit, buat webhook (misalnya Supabase Edge Function) yang memeriksa tanda tangan notifikasi lalu memanggil `ganti_status(id, 'Dibayar')` dengan kunci service_role, kemudian hapus fungsi simulasi:

  ```sql
  drop function public.simulasi_bayar(uuid);
  ```

## Isi folder

| File | Isi |
|---|---|
| `index.html` | Kerangka halaman |
| `css/style.css` | Tampilan. Warna toko ada di bagian `:root` |
| `js/config.js` | Koneksi Supabase |
| `js/data.js` | Produk dan pengaturan awal |
| `js/ui.js` | Format Rupiah, formulir, notifikasi, cetak |
| `js/store-demo.js`, `js/store-supabase.js` | Penyimpanan data untuk tiap mode |
| `js/toko.js` | Halaman pelanggan |
| `js/admin.js` | Panel admin |
| `js/app.js` | Navigasi antarhalaman |
| `img/` | Logo dan foto. Timpa dengan nama file yang sama untuk mengganti |
| `supabase/` | Tabel, keamanan data, dan data awal |
