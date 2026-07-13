# Wearify

Wearify adalah aplikasi **Inventory & Sales Management Information System (MIS)** berbasis web yang dikembangkan menggunakan **React**, **Express.js**, dan **MySQL**. Sistem ini membantu pengelolaan inventaris, stok barang, transaksi penjualan, retur, serta manajemen pengguna dalam satu platform yang mudah digunakan.

---

## 🚀 Features

- 🔐 Authentication & Session Management
- 📊 Dashboard
- 📦 Product Management
- 🏷️ Category Management
- 📥 Inventory & Stock Management
- 🛒 Sales Transaction
- 🔄 Return Transaction
- 👤 User & Cashier Management
- 🔢 Cashier PIN Login
- ⚙️ Application Settings
- 🐳 Docker Support

---

## 🛠️ Tech Stack

### Frontend
- React
- Vite
- React Router
- Axios

### Backend
- Node.js
- Express.js

### Database
- MySQL 8

### Tools
- Docker
- Docker Compose

---

# 📋 Prerequisites

Pastikan perangkat telah terpasang:

- Node.js 18 atau lebih baru
- MySQL 8.0 atau lebih baru
- Docker & Docker Compose (Opsional)

---

# ⚙️ Installation

Clone repository

```bash
git clone https://github.com/MuhammadFadhilAprilino/wearify-frontend-backend.git
cd wearify
```

Install seluruh dependency

```bash
npm install
```

---

# 🔑 Environment Variables

Salin file environment.

### Windows PowerShell

```powershell
Copy-Item .env.example .env
```

### Linux / macOS

```bash
cp .env.example .env
```

Isi file `.env` sesuai konfigurasi database lokal.

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=wearify

API_PORT=3001
CLIENT_ORIGIN=http://localhost:5173

VITE_API_URL=/api
```

---

# 🗄️ Database Setup

Membuat database beserta data awal.

```bash
npm run db:setup
```

---

# ▶️ Run Development

Menjalankan frontend dan backend secara bersamaan.

```bash
npm run dev
```

Aplikasi dapat diakses melalui:

Frontend

```
http://localhost:5173
```

Backend API

```
http://localhost:3001
```

---

# 👤 Login Credentials

## Owner / Administrator

| Email | Password |
|--------|----------|
| owner@wearify.test | password |

---

## Cashier PIN

| Cashier | PIN |
|----------|------|
| Ino Aja | 1234 |
| Daffa Saputra | 2203 |
| Saskia Karneza | 0000 |
| Naufal Ahmad | 9999 |

---

# 🐳 Docker Deployment

Build dan jalankan seluruh service.

```bash
docker compose up --build -d
```

Apabila menggunakan Docker Compose versi lama.

```bash
docker-compose up --build -d
```

---

## Service

| Service | URL |
|----------|-------------------------|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3001 |
| MySQL | localhost:3306 |

Database Docker

| Property | Value |
|----------|-------|
| User | root |
| Password | root |
| Database | wearify |

Schema database akan otomatis dimuat dari:

```
database/schema.sql
```

Apabila ingin membuat ulang database.

```bash
docker compose down -v
docker compose up --build -d
```

---

# 📁 Project Structure

```text
wearify/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── constants/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── validators/
│   ├── index.js
│   └── package.json
│
├── database/
│   ├── schema.sql
│   └── seed.sql
│
├── scripts/
├── specs/
├── docker-compose.yml
├── package.json
└── README.md
```

---

# 📡 API

Frontend mengambil data melalui endpoint backend:

```
/api/bootstrap
```

Seluruh operasi berikut diproses melalui Express API:

- Product Management
- Category Management
- Inventory Management
- Sales Transaction
- Return Transaction
- Cashier Management
- User Management
- Application Settings

---

# 📌 Notes

- Pastikan MySQL telah berjalan sebelum menjalankan aplikasi tanpa Docker.
- Gunakan `npm run db:setup` untuk membuat database dan data awal.
- Docker akan membuat schema database secara otomatis saat volume pertama kali dibuat.

---

# 📄 License

Project ini dibuat untuk keperluan pembelajaran, pengembangan, dan tugas akademik.
