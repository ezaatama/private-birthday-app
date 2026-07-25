# Supabase Setup Guide for Private Birthday App

Panduan langkah demi langkah ini ditujukan untuk **Junior Programmer** atau **AI Model** untuk mengonfigurasi backend **Supabase** secara lengkap dari nol.

---

## Tahapan Eksekusi Setup

### Langkah 1: Buat Proyek Supabase Baru
1. Buka [Supabase Dashboard](https://database.new) dan lakukan Sign In.
2. Klik tombol **New Project**.
3. Isi nama proyek (misal: `private-birthday-app`) dan atur kata sandi database.
4. Pilih region terdekat (misal: `Singapore`).
5. Tunggu proses pembuatan proyek hingga status proyek menjadi **Active**.

---

### Langkah 2: Jalankan Skrip Schema SQL
1. Di sidebar kiri Supabase Dashboard, klik menu **SQL Editor**.
2. Klik **New query** (Query Baru).
3. Salin seluruh isi skrip dari file [`supabase-schema.sql`](file:///d:/Project/private-birthday-app/supabase-schema.sql).
4. Tempel (*paste*) ke dalam editor query.
5. Klik tombol **Run** (Jalankan) di pojok kanan bawah.
6. Pastikan muncul pesan sukses: `Success. No rows returned`.

> **Apa yang dibuat oleh skrip ini?**
> - Tabel `birthday_cards` (Menyimpan data teks ucapan, tanggal ultah, link musik, slug).
> - Tabel `birthday_photos` (Menyimpan URL foto galeri).
> - *Row Level Security (RLS)* (Membuka akses publik hanya untuk baca/buka kartu ucapan, serta akses penuh khusus Admin).
> - Storage Bucket `birthday-assets` beserta aturan kebijakannya.

---

### Langkah 3: Buat Akun Admin Pertama
1. Di sidebar kiri, navigasi ke menu **Authentication** -> **Users**.
2. Klik tombol **Add User** -> **Create User**.
3. Masukkan Email Admin dan Password (misal: `admin@gmail.com` dan password yang kuat).
4. Klik **Create User**. Akun ini akan digunakan untuk login di halaman `/admin/login`.

---

### Langkah 4: Ambil API Credentials & Konfigurasi `.env.local`
1. Navigasi ke **Project Settings** (ikon roda gigi) -> **API**.
2. Salin data berikut:
   - **Project URL** (misal: `https://xyzpdq.supabase.co`)
   - **anon / public Key** (API Key publik)
3. Buka file `.env.local` pada root project aplikasi ini dan sesuaikan nilainya:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

---

## Cara Pengujian & Verifikasi Setup Backend

1. **Jalankan Aplikasi**:
   ```bash
   bun dev
   ```
2. **Uji Login Admin**:
   - Buka browser ke `http://localhost:5173/admin/login`.
   - Masukkan email dan password yang telah dibuat pada **Langkah 3**.
   - Jika berhasil, Anda akan diarahkan ke **Admin Dashboard** (`/admin`).
3. **Uji Buat Kartu & Upload Foto**:
   - Klik **Buat Ucapan Baru**, isi formulir, dan simpan.
   - Tambahkan foto galeri. Foto harus berhasil terunggah ke Supabase Storage bucket `birthday-assets`.
