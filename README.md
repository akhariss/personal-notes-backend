# 📝 Personal Notes Backend API

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.18-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

**Backend API lengkap untuk aplikasi catatan pribadi yang aman dan scalable**

_Mendukung Mobile (React Native/Flutter), Web (React/Vue), dan Desktop (Electron)_

</div>

---

## 📑 Daftar Isi

1. [Fitur Utama](#-fitur-utama)
2. [Teknologi yang Digunakan](#-teknologi-yang-digunakan)
3. [Struktur Proyek](#-struktur-proyek)
4. [Instalasi & Setup](#-instalasi--setup)
5. [Konfigurasi Database](#-konfigurasi-database)
6. [Menjalankan Server](#-menjalankan-server)
7. [API Endpoints](#-api-endpoints)
8. [Testing](#-testing)
9. [Dokumentasi Lengkap](#-dokumentasi-lengkap)

---

## ✨ Fitur Utama

### 🔐 Autentikasi & Keamanan

- Register & Login dengan email/password
- JWT (JSON Web Token) authentication
- Password hashing dengan bcrypt
- Protected routes dengan middleware

### 📝 Manajemen Catatan

- Create, Read, Update, Delete (CRUD) notes
- Rich text content support
- Search notes berdasarkan title/content
- Pagination untuk data besar
- Soft delete (recovery capability)

### 🏷 Organisasi & Kategorisasi

- Tag system (many-to-many)
- Pin important notes
- Archive notes
- Filter berdasarkan tags
- Sort by date, title, pinned status

### 📊 Fitur Tambahan

- Note statistics
- Tag usage analytics
- Recent activity tracking
- Note versioning/timestamps

### 📤 Export Data

- Export notes ke CSV
- Export summary ke CSV
- Backup data ke JSON

---

## 🛠 Teknologi yang Digunakan

| Teknologi             | Fungsi           | Alasan Dipilih                         |
| --------------------- | ---------------- | -------------------------------------- |
| **Node.js**           | Runtime          | Non-blocking I/O, cocok untuk API      |
| **Express.js**        | Web Framework    | Minimalis, fleksibel, ecosystem besar  |
| **PostgreSQL**        | Database         | ACID compliant, JSON support, scalable |
| **JWT**               | Authentication   | Stateless, cocok untuk API             |
| **bcryptjs**          | Password Hashing | Industry standard, aman                |
| **express-validator** | Validasi Input   | Comprehensive, middleware-based        |
| **Helmet**            | Security Headers | Auto security best practices           |
| **Morgan**            | HTTP Logger      | Debugging & monitoring                 |
| **csv-writer**        | Export CSV       | Simple, efficient                      |

---

## 📁 Struktur Proyek

```
personal-notes-backend/
├── 📄 package.json           # Dependencies & scripts
├── 📄 server.js              # Entry point (start server)
├── 📄 .env.example           # Environment variables template
├── 📄 .gitignore             # Git ignore rules
├── 📄 CHANGELOG.md           # Riwayat perubahan
├── 📄 COMMIT_GUIDE.md        # Panduan commit message
├── 📄 how to run.md          # Panduan instalasi & troubleshooting
├── 📄 LICENSE                # Lisensi MIT
│
├── 📁 src/
│   ├── 📄 app.js             # Express app configuration
│   │
│   ├── 📁 config/
│   │   ├── 📄 db.js          # Database connection & helpers
│   │   ├── 📄 schema.sql     # Database schema (tables, triggers)
│   │   └── 📄 seed.js        # Database seeder (dummy data)
│   │
│   ├── 📁 middleware/
│   │   ├── 📄 auth.js        # JWT authentication middleware
│   │   ├── 📄 errorHandler.js # Centralized error handling
│   │   ├── 📄 logger.js      # Request logging
│   │   └── 📄 validators.js  # Input validation rules
│   │
│   ├── 📁 routes/
│   │   ├── 📄 health.js      # Health check endpoint
│   │   ├── 📄 auth.js        # Auth routes
│   │   ├── 📄 note.js        # Note routes
│   │   ├── 📄 tag.js         # Tag routes
│   │   └── 📄 export.js      # Export routes
│   │
│   ├── 📁 controllers/
│   │   ├── 📄 authController.js
│   │   ├── 📄 noteController.js
│   │   ├── 📄 tagController.js
│   │   └── 📄 exportController.js
│   │
│   └── 📁 services/
│       ├── 📄 authService.js
│       ├── 📄 noteService.js
│       ├── 📄 tagService.js
│       └── 📄 exportService.js
│
├── 📁 docs/
│   ├── 📄 API_DOCS.md        # API documentation
│   ├── 📄 DATABASE.md        # Database documentation
│   ├── 📄 LEARNING_GUIDE.md  # Learning guide (Bahasa Indonesia)
│   ├── 📄 TESTING_GUIDE.md   # Testing guide
│   └── 📄 POSTMAN.json       # Postman collection
│
├── 📁 tests/                # Test files
│   ├── 📄 api.test.js        # Main test suite
│   ├── 📄 jest.config.js     # Jest configuration
│   ├── 📄 run-tests.js       # Custom test runner
│   └── 📄 setup.js           # Test setup
│
└── 📁 logs/                  # Log files (auto-generated)
```

---

## 🚀 Instalasi & Setup

### Prerequisites

- Node.js 18+ ([Download](https://nodejs.org/))
- PostgreSQL 15+ ([Download](https://www.postgresql.org/download/))
- Git ([Download](https://git-scm.com/))

### Langkah Instalasi

```bash
# 1. Clone repository
git clone https://github.com/username/personal-notes-backend.git
cd personal-notes-backend

# 2. Install dependencies
npm install

# 3. Copy environment file
cp .env.example .env

# 4. Edit .env dengan konfigurasi database Anda
# (lihat bagian Konfigurasi Database)

# 5. Buat database di PostgreSQL
psql -U postgres -c "CREATE DATABASE personal_notes;"

# 6. Jalankan schema SQL
psql -U postgres -d personal_notes -f src/config/schema.sql

# 7. (Opsional) Isi data dummy
npm run seed

# 8. Jalankan server
npm run dev
```

---

## ⚙ Konfigurasi Database

### 1. Buat Database

```sql
-- Masuk ke PostgreSQL
psql -U postgres

-- Buat database
CREATE DATABASE personal_notes;

-- Sambungkan ke database
\c personal_notes
```

### 2. Edit File .env

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=personal_notes
DB_USER=postgres
DB_PASSWORD=password_anda

# JWT Configuration
JWT_SECRET=ganti_dengan_secret_key_yang_panjang_dan_random
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=3000
NODE_ENV=development
```

### 3. Jalankan Schema

```bash
psql -U postgres -d personal_notes -f src/config/schema.sql
```

---

## 🏃 Menjalankan Server

```bash
# Development (dengan auto-reload)
npm run dev

# Production
npm start

# Seed database dengan data dummy
npm run seed
```

Server akan berjalan di `http://localhost:3000`

### Verifikasi Server

```bash
curl http://localhost:3000/api/health
```

Response sukses:

```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "database": "connected"
  }
}
```

---

## 📡 API Endpoints

### Quick Overview

| Resource   | Method | Endpoint                 | Description       |
| ---------- | ------ | ------------------------ | ----------------- |
| **Health** | GET    | `/api/health`            | Health check      |
| **Auth**   | POST   | `/api/auth/register`     | Register user     |
| **Auth**   | POST   | `/api/auth/login`        | Login user        |
| **Auth**   | GET    | `/api/auth/profile`      | Get profile       |
| **Notes**  | GET    | `/api/notes`             | List notes        |
| **Notes**  | POST   | `/api/notes`             | Create note       |
| **Notes**  | GET    | `/api/notes/:id`         | Get note by ID    |
| **Notes**  | PUT    | `/api/notes/:id`         | Update note       |
| **Notes**  | DELETE | `/api/notes/:id`         | Delete note       |
| **Notes**  | GET    | `/api/notes/search?q=`   | Search notes      |
| **Notes**  | PATCH  | `/api/notes/:id/pin`     | Pin/unpin note    |
| **Notes**  | PATCH  | `/api/notes/:id/archive` | Archive/unarchive |
| **Tags**   | GET    | `/api/tags`              | List tags         |
| **Tags**   | POST   | `/api/tags`              | Create tag        |
| **Export** | GET    | `/api/export/notes/csv`  | Export notes CSV  |

📖 [Lihat API Documentation Lengkap](./docs/API_DOCS.md)

---

## 📚 Dokumentasi Lengkap

- [📖 API Documentation](./docs/API_DOCS.md) - Dokumentasi lengkap semua endpoint
- [🗄 Database Documentation](./docs/DATABASE.md) - Schema dan relasi database
- [🧪 Testing Guide](./docs/TESTING_GUIDE.md) - Panduan API testing automation
- [📝 Learning Guide](./docs/LEARNING_GUIDE.md) - Panduan belajar (Bahasa Indonesia)
- [📬 Postman Collection](./docs/POSTMAN.json) - Import ke Postman untuk testing
- [🚀 How to Run](./how%20to%20run.md) - Panduan instalasi, running, dan troubleshooting
- [📝 Commit Guide](./COMMIT_GUIDE.md) - Panduan konvensi commit message
- [📜 Changelog](./CHANGELOG.md) - Riwayat perubahan per versi
- [⚖️ License](./LICENSE) - Detail lisensi penggunaan

---

## 🧪 Testing

### Menjalankan Tests

```bash
# Jalankan semua tests
npm test

# Dengan coverage report
npm run test:coverage

# Watch mode
npm run test:watch

# Quick test (health & auth only)
npm run test:quick
```

### Test Categories

| Category          | Tests | Description                |
| ----------------- | ----- | -------------------------- |
| 🏥 Health Check   | 2     | Server & database status   |
| 🔐 Authentication | 12    | Register, login, profile   |
| 📝 Notes          | 15    | CRUD, pin, archive, search |
| 🏷 Tags            | 8     | CRUD, attach to notes      |
| 📤 Export         | 2     | CSV, JSON export           |

📖 [Lihat Testing Guide Lengkap](./docs/TESTING_GUIDE.md)

---

## 🔑 Demo Account

Setelah run `npm run seed`:

```
Email: demo@example.com
Password: demo123
```

---

## 📄 License

MIT License - Copyright (c) 2026 Abdul Kharis.
Lihat file [LICENSE](./LICENSE) untuk detail lengkap.

---

## 🤝 Contributing

1. Fork repository
2. Buat feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

<div align="center">

**Created by [Abdul Kharis](https://github.com/akhariss)**

abdulkharis2234@gmail.com

**MIT License**
Copyright © 2026

</div>
