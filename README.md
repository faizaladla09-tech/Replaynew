# ReplayHub

Web replay yang sudah disiapkan untuk deploy ke Vercel dengan arsitektur:

- Frontend statis: `index.html`, `catalog.html`, `watch.html`, `admin.html`
- API serverless Vercel: folder `api/`
- Database Supabase: tabel replay dan token akses
- Auth admin: JWT dari environment variable

Fitur yang tersedia:

- Replay dibuka memakai token
- Catalog replay
- Admin panel untuk edit replay
- Membership 30 hari
- Player bersih tanpa logo YouTube
- Pilihan resolusi video

## Struktur penting

- `api/`: endpoint serverless untuk Vercel
- `app.js`: logic frontend
- `styles.css`: styling utama
- `vercel.json`: rewrite route untuk halaman katalog, watch, dan admin
- `supabase/schema.sql`: schema database
- `supabase/seed.sql`: data demo awal
- `.env.example`: daftar environment variable

## Environment variable

Isi environment di Vercel dengan nilai berikut:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `APP_JWT_SECRET`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`

Opsional yang lebih aman:

- `ADMIN_PASSWORD_HASH`

Jika `ADMIN_PASSWORD_HASH` diisi, login admin akan memakai hash bcrypt dan `ADMIN_PASSWORD` tidak wajib dipakai.

## Setup Supabase

1. Buat project Supabase baru.
2. Jalankan isi file `supabase/schema.sql` di SQL Editor.
3. Jalankan isi file `supabase/seed.sql` untuk data demo.
4. Salin `Project URL` dan `service_role key`.

## Deploy ke Vercel

1. Import folder `replay-web` ke Vercel.
2. Tambahkan semua environment variable dari `.env.example`.
3. Deploy.

Setelah deploy:

- `/` membuka landing page
- `/catalog` membuka katalog replay
- `/watch/[slug]` membuka player replay
- `/admin` membuka admin panel
- `/api/*` berjalan sebagai serverless function

## Login admin

Login admin mengikuti environment variable:

- Username: nilai `ADMIN_USERNAME`
- Password: nilai `ADMIN_PASSWORD`, atau password yang cocok dengan `ADMIN_PASSWORD_HASH`

## Token demo

Jika Anda menjalankan file seed:

- Membership: `MEMBER30-DEMO`
- Replay tunggal: `REPLAY-DEMO-001`

## Catatan

- Player memakai HTML5 video, bukan embed YouTube, jadi tampil bersih tanpa logo YouTube.
- Resolusi diatur dari daftar source video per replay.
- Data replay dan token tidak lagi disimpan di file lokal, jadi aman untuk model deployment serverless seperti Vercel.
