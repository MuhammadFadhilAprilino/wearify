# Wearify

React + Vite frontend dan Express API untuk **Wearify - Inventory & Sales MIS**, dengan database MySQL.

## Prasyarat

- Node.js 18+
- MySQL 8.0+

## Setup

```bash
npm install
copy .env.example .env
```

Edit `.env` sesuai koneksi MySQL lokal:

```text
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=wearify
API_PORT=3001
CLIENT_ORIGIN=http://localhost:5173
VITE_API_URL=/api
```

Buat schema dan isi data awal:

```bash
npm run db:setup
```

Jalankan frontend dan backend bersamaan dari root project:

```bash
npm run dev
```

Frontend berjalan di:

```text
http://localhost:5173
```

API berjalan di:

```text
http://localhost:3001
```

## Login Awal

- Owner/Admin: `owner@wearify.test`
- Password: `password`

PIN kasir awal:

- Ino aja: `1234`
- Daffa Saputra: `2203`
- Saskia Karneza: `0000`
- Naufal Ahmad: `9999`

## Deploy Docker

Project ini menyediakan deploy per lapisan:

- Frontend: container `wearify`, image `wearify-frontend`
- Backend: container `wearify-server`, image `wearify-server`
- Database: container `wearify-database`, image `mysql:8.0`

Jalankan semua lapisan:

```bash
docker compose up --build -d
```

Jika Docker Compose versi lama masih memakai binary terpisah:

```bash
docker-compose up --build -d
```

Frontend tersedia di:

```text
http://localhost:5173
```

API backend tersedia di:

```text
http://localhost:3001
```

MySQL tersedia di:

```text
localhost:3306
user: root
password: root
database: wearify
```

Schema database otomatis dimuat dari `database/schema.sql` saat volume MySQL pertama kali dibuat. Jika ingin membuat ulang database dari awal:

```bash
docker compose down -v
docker compose up --build -d
```

## Struktur Penting

```text
client/
  src/
    components/
    constants/
    pages/
    services/
    utils/
    App.jsx
    main.jsx
    styles.css
  public/
  index.html
  vite.config.js
  package.json
server/
  config/
    db.js
    session.js
  controllers/
  middleware/
  models/
  routes/
  utils/
  index.js
  package.json
database/
  schema.sql
  seed.sql
specs/
```

Frontend sekarang memuat data dari `/api/bootstrap` dan operasi produk, kategori, transaksi, retur, stok, pengaturan, serta kasir disimpan melalui backend.
