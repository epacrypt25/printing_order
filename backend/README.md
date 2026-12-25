# News Backend

Backend monolith menggunakan Go, Gin, dan MySQL. Satu proses menjalankan API, autentikasi, logika user, serta akses database melalui paket internal.

## Konfigurasi dan menjalankan

1. Isi konfigurasi database dan `JWT_SECRET` dengan secret acak minimal 32 karakter.
2. Pastikan database MySQL dan tabel aplikasi (`users` serta `roles`) sudah tersedia.
3. Untuk production HTTPS, set `COOKIE_SECURE=true`; untuk localhost HTTP, default `false`.
4. Jalankan `go run ./cmd` dari direktori `backend`.

Server berjalan di `:8080` secara default; port dapat diubah lewat `PORT`.

## API

- `GET /health` — health check.
- `POST /api/v1/users/register` — membuat user baru.
- `POST /api/v1/auth/login` — login dengan body `{"email":"user@example.com","password":"..."}`; mengembalikan profil user dan memasang cookie HttpOnly access/refresh.
- `POST /api/v1/auth/refresh` — memakai refresh cookie secara otomatis, merotasi token, dan memperbarui kedua cookie.
- `POST /api/v1/auth/logout` — mencabut refresh token di database dan menghapus kedua cookie.
- `GET /api/v1/auth/me` — profil user; access cookie dikirim browser secara otomatis, termasuk saat URL dibuka langsung setelah login dari browser yang sama.
- `POST /api/v1/profile-users` — membuat profile untuk user yang sedang login. Body: `{"gender":"...","religion":"...","education":"..."}`.
- `GET /api/v1/profile-users/me`, `PUT /api/v1/profile-users/me`, `DELETE /api/v1/profile-users/me` — membaca, memperbarui, atau menghapus profile sendiri.
- `GET /api/v1/profile-users/:users_id`, `PUT /api/v1/profile-users/:users_id`, `DELETE /api/v1/profile-users/:users_id` — mengelola profile sendiri; admin juga dapat mengelola profile user lain.
- `POST /api/v1/profile-users/:users_id` — membuat profile untuk user lain (admin saja).
- `GET /api/v1/profile-users` — daftar semua profile (admin saja).
- `POST /api/v1/user-photos/upload` — upload file foto untuk user yang login memakai `multipart/form-data`, file pada field `photo`, dan `is_active` opsional. Maksimal 5 MB; format JPEG, PNG, GIF, atau WebP. File disimpan di `backend/uploads/user-photos` dan dapat diakses melalui URL `/uploads/user-photos/<nama-file>`.
- `POST /api/v1/user-photos` — menyimpan URL foto eksternal, body `{"photo_url":"https://...","is_active":true}`; `is_active` opsional dan default `true`.
- `GET /api/v1/user-photos/me` — daftar foto milik user yang login.
- `GET /api/v1/user-photos/:id`, `PUT /api/v1/user-photos/:id`, `DELETE /api/v1/user-photos/:id` — melihat, memperbarui URL/status, atau menghapus foto sendiri; admin dapat mengelola foto user lain. PUT menerima `photo_url` dan `is_active`.
- `PUT /api/v1/user-photos/:id/upload` — mengganti file foto yang sudah diupload; gunakan multipart field `photo`.
- `GET /api/v1/user-photos` — daftar semua foto (admin saja).
- `GET /api/v1/admin/users/:users_id/photos` dan `POST /api/v1/admin/users/:users_id/photos` — melihat daftar atau menyimpan URL untuk user tertentu (admin saja).
- `POST /api/v1/admin/users/:users_id/photos/upload` — upload file foto untuk user tertentu (admin saja), memakai multipart field `photo`.

Token tidak dikirim dalam JSON; cookie bernama `access_token` dan `refresh_token` diberi flag HttpOnly dan SameSite=Lax. Access cookie berlaku 15 menit; refresh cookie berlaku 30 hari. Browser/Postman harus melakukan login dan request berikutnya pada host yang sama agar cookie otomatis terikut. Cookie tidak dibagikan antara browser dan Postman.

Refresh token JWT tetap disimpan di database dalam bentuk hash dan dirotasi saat refresh agar token lama tidak bisa digunakan ulang.

Role dibaca melalui relasi `users.role_id` ke `roles.id`: response mengembalikan `role_id` serta nama role dari `roles.roles`.

Password disimpan sebagai bcrypt hash. Endpoint register menolak email duplikat; secret JWT dan kredensial database tidak ditanamkan di source code.
