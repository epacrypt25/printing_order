# News Backend

Backend monolith menggunakan Go, `net/http`, dan MySQL. Satu proses menjalankan API, autentikasi, logika user, serta akses database melalui paket internal.

## Konfigurasi dan menjalankan

1. Salin `.env.example` menjadi `.env`, lalu isi konfigurasi database dan `JWT_SECRET` dengan secret acak minimal 32 byte.
2. Pastikan database MySQL sudah tersedia. Tabel `users` dibuat otomatis saat aplikasi mulai.
3. Jalankan `go run ./cmd` dari direktori `backend`.

Server berjalan di `:8080` secara default; alamat dapat diubah lewat `APP_ADDR`.

## API

- `GET /health` — health check.
- `POST /api/auth/register` — membuat user dengan body `{"name":"Nama","email":"user@example.com","password":"password-minimal-8-karakter"}`.
- `POST /api/auth/login` — login dengan body `{"email":"user@example.com","password":"..."}`; mengembalikan access token JWT berlaku 24 jam.
- `GET /api/users/me` — profil user aktif, menggunakan header `Authorization: Bearer <access_token>`.

Password disimpan sebagai bcrypt hash. Endpoint register menolak email duplikat; secret JWT dan kredensial database tidak ditanamkan di source code.
