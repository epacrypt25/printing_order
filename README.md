<p align="center">
  <img src="frontend/public/banner_github.png" alt="Order Print Banner" width="100%"/>
</p>

<div align="center">

  <h1>Order Print</h1>
  <p><strong>Web Pemesanan Percetakan Secara Online</strong></p>

  <p>
    Aplikasi web untuk memesan kebutuhan percetakan secara online—mulai dari memilih produk,
    mengunggah file desain, mengatur jumlah pesanan, membayar dengan saldo, hingga memantau status cetak.
  </p>

  <br/>

  <img src="https://img.shields.io/badge/Next.js-16.1.0-black?style=for-the-badge&logo=next.js" alt="Next.js"/>
  <img src="https://img.shields.io/badge/Go-1.25.5-00ADD8?style=for-the-badge&logo=go&logoColor=white" alt="Go"/>
  <img src="https://img.shields.io/badge/MySQL-8.0.46-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL"/>

## </div>

<p align="center">
  <img src="frontend/public/order-print-demo-60-detik-hd.gif" alt="Demo Order Print" width="90%"/>
</p>

## Tentang Order Print

Order Print dibuat untuk menyederhanakan proses pemesanan cetak yang biasanya dilakukan secara manual melalui chat. Semua kebutuhan penting tersedia dalam satu alur:

- melihat katalog dan harga produk;
- mengunggah file desain langsung saat membuat pesanan;
- membayar pesanan menggunakan saldo akun;
- memantau status pesanan secara transparan;
- mengelola operasional melalui dashboard admin.

Tujuannya adalah membuat pengalaman pemesanan percetakan sederhana bagi pelanggan dan mudah dikelola oleh admin.

## Alur Pengguna

```mermaid
flowchart LR
    A[Daftar akun] --> B[Login]
    B --> C[Lihat katalog]
    C --> D[Isi detail pesanan]
    D --> E[Unggah desain]
    E --> F{Saldo cukup?}
    F -- Tidak --> G[Ajukan top up]
    G --> H[Admin verifikasi]
    H --> F
    F -- Ya --> I[Pesanan dibuat]
    I --> J[Pantau status]
    J --> K[Pesanan selesai]
```

### Langkah pemesanan

1. Buat akun menggunakan username, email, dan password.
2. Login untuk masuk ke dashboard.
3. Pilih produk dan jumlah yang diinginkan.
4. Isi data penerima, alamat, catatan, dan spesifikasi pesanan.
5. Unggah desain dalam format PDF, PNG, atau JPG dengan ukuran maksimal 20 MB.
6. Pastikan saldo mencukupi lalu kirim pesanan.
7. Pantau perkembangan pesanan hingga selesai.

## Alur Top Up Saldo

```mermaid
sequenceDiagram
    participant U as Pengguna
    participant A as Aplikasi
    participant AD as Admin
    U->>A: Isi nominal dan metode pembayaran
    U->>A: Unggah bukti pembayaran
    A-->>AD: Tampilkan permintaan top up
    AD->>A: Setujui atau tolak
    A-->>U: Saldo diperbarui atau status ditolak
```

Metode pembayaran mengikuti pengaturan aplikasi, seperti QRIS atau DANA. Setelah disetujui admin, saldo dapat digunakan untuk membayar pesanan.

## Status Pesanan

| Status       | Keterangan                 |
| ------------ | -------------------------- |
| `pending`    | Pesanan menunggu diproses  |
| `paid`       | Pembayaran telah diterima  |
| `confirmed`  | Pesanan dikonfirmasi admin |
| `processing` | Pesanan sedang diproses    |
| `printing`   | Pesanan sedang dicetak     |
| `shipping`   | Pesanan sedang dikirim     |
| `completed`  | Pesanan telah selesai      |
| `cancelled`  | Pesanan dibatalkan         |

## Fitur Admin

- ringkasan jumlah pesanan, pengguna, produk, dan pendapatan;
- kelola katalog produk dan harga;
- lihat daftar pengguna;
- periksa dan proses permintaan top up;
- lihat detail pesanan dan file desain pelanggan;
- ubah status pesanan;
- buat laporan berdasarkan periode dan status;
- ekspor laporan penjualan ke CSV;
- atur informasi aplikasi dan status operasional.

## Teknologi

| Bagian            | Teknologi                                |
| ----------------- | ---------------------------------------- |
| Frontend          | Next.js, React, TypeScript, Tailwind CSS |
| Backend           | Go, Gin                                  |
| Database          | MySQL                                    |
| Autentikasi       | JWT dengan HttpOnly cookie               |
| HTTP client       | Axios                                    |
| Keamanan password | bcrypt                                   |

## Struktur Proyek

```text
.
├── frontend/              # Aplikasi web Next.js
│   ├── app/               # Halaman publik, dashboard, dan admin
│   ├── components/        # Komponen UI reusable
│   ├── contexts/          # State autentikasi dan data aplikasi
│   ├── lib/               # API client dan helper
│   └── public/            # Asset publik
├── backend/               # API server Go
│   ├── cmd/app/           # Entry point aplikasi
│   ├── internal/          # Modul auth, users, products, orders, balance, admin
│   ├── pkg/               # Router, middleware, config, database
│   └── uploads/           # Desain, bukti top up, dan foto pengguna
└── README.md
```

## Persiapan Instalasi

Pastikan sudah tersedia Node.js 20+, Go sesuai `backend/go.mod`, dan MySQL 8+.

### 1. Konfigurasi backend

Buat file `backend/.env`:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password_mysql
DB_NAME=printing
PORT=8080
APP_BASE_URL=http://localhost:8080
JWT_SECRET=ganti-dengan-secret-yang-panjang-dan-aman
COOKIE_SECURE=false
DANA_NUMBER=08xxxxxxxxxx
```

Pastikan tabel dasar `users` dan `roles` sudah tersedia. Tabel pendukung produk, pesanan, dan fitur lain disiapkan sesuai konfigurasi aplikasi.

### 2. Jalankan backend

```bash
cd backend
go mod download
go run ./cmd/app
```

Backend berjalan di `http://localhost:8080`.

### 3. Konfigurasi dan jalankan frontend

Buat `frontend/.env.local`:

```env
BACKEND_API_BASE_URL=http://localhost:8080/api/v1
```

Kemudian jalankan:

```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:3000` pada browser.

## Perintah Pengembangan

### Frontend

```bash
npm run dev       # development server
npm run lint      # pemeriksaan kualitas kode
npm run build     # build production
npm run start     # menjalankan build production
```

### Backend

```bash
go test ./...     # menjalankan seluruh test
go run ./cmd/app  # menjalankan API server
```

## API Utama

Semua endpoint API menggunakan prefix `/api/v1`.

| Fitur                | Endpoint                    | Akses          |
| -------------------- | --------------------------- | -------------- |
| Registrasi           | `POST /users/register`      | Publik         |
| Login                | `POST /auth/login`          | Publik         |
| Logout               | `POST /auth/logout`         | Pengguna login |
| Profil login         | `GET /auth/me`              | Pengguna login |
| Daftar produk        | `GET /products`             | Pengguna login |
| Buat pesanan         | `POST /orders`              | Pengguna       |
| Riwayat pesanan      | `GET /orders`               | Pengguna       |
| Daftar pesanan admin | `GET /admin/orders`         | Admin          |
| Statistik admin      | `GET /admin/stats`          | Admin          |
| Daftar pengguna      | `GET /users`                | Admin          |
| Daftar top up admin  | `GET /admin/balance/topups` | Admin          |

Autentikasi menggunakan cookie HttpOnly `access_token` dan `refresh_token`. Browser mengirim cookie secara otomatis selama request dilakukan pada host yang sama.

## Keamanan dan Validasi

- password disimpan sebagai hash bcrypt;
- token autentikasi menggunakan HttpOnly cookie;
- refresh token dirotasi dan disimpan dalam bentuk hash;
- akses admin dilindungi middleware role;
- file desain dibatasi maksimal 20 MB dan hanya menerima PDF, PNG, atau JPG;
- bukti top up dibatasi maksimal 5 MB dan menerima format gambar yang didukung;
- email dan username duplikat ditolak saat registrasi.

## Kontribusi

1. Buat branch baru dari branch utama.
2. Kerjakan perubahan secara terpisah dengan commit yang jelas.
3. Jalankan lint dan test sebelum membuat pull request.
4. Jelaskan tujuan perubahan, alur yang terpengaruh, dan cara mengujinya.

## Catatan Pengembangan

Jangan menyimpan password database, secret JWT, password SMTP, atau kredensial lain ke repository. Gunakan file `.env` lokal dan pastikan file tersebut masuk ke `.gitignore`.

<div align="center">

**Order Print — percetakan online yang lebih praktis, transparan, dan terorganisir.**

</div>
