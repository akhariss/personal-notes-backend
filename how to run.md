# 🚀 How To Run - Personal Notes Backend

Panduan lengkap untuk menjalankan Personal Notes Backend API.

---

## 📋 Prerequisites

Sebelum memulai, pastikan sudah terinstall:

| Software       | Versi  | Download                                               |
| -------------- | ------ | ------------------------------------------------------ |
| **Node.js**    | 18+    | [nodejs.org](https://nodejs.org/)                      |
| **PostgreSQL** | 15+    | [postgresql.org](https://www.postgresql.org/download/) |
| **Git**        | Latest | [git-scm.com](https://git-scm.com/)                    |

---

## ⚡ Quick Start (5 Menit)

```bash
# 1. Clone repository
git clone https://github.com/your-username/personal-notes-backend.git
cd personal-notes-backend

# 2. Install dependencies
npm install

# 3. Setup environment
cp .env.example .env
# Edit .env dengan credentials database Anda

# 4. Buat database
psql -U postgres -c "CREATE DATABASE personal_notes;"

# 5. Jalankan schema
psql -U postgres -d personal_notes -f src/config/schema.sql

# 6. (Opsional) Isi data dummy
npm run seed

# 7. Jalankan server
npm run dev
```

Server akan berjalan di **http://localhost:3000**

---

## 🔧 Setup Detail

### 1. Clone & Install

```bash
# Clone repository
git clone https://github.com/your-username/personal-notes-backend.git
cd personal-notes-backend

# Install dependencies
npm install
```

### 2. Konfigurasi Environment

Copy file `.env.example` ke `.env`:

```bash
cp .env.example .env
```

Edit file `.env`:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration (PostgreSQL)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=personal_notes
DB_USER=postgres
DB_PASSWORD=your_password_here  # <-- Ganti dengan password Anda

# JWT Configuration
JWT_SECRET=your_secret_key_here_change_in_production  # <-- Ganti dengan secret key random
JWT_EXPIRES_IN=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:3000,http://localhost:5173
```

### 3. Setup Database

```bash
# Masuk ke PostgreSQL
psql -U postgres

# Buat database
CREATE DATABASE personal_notes;

# Keluar
\q

# Jalankan schema SQL
psql -U postgres -d personal_notes -f src/config/schema.sql
```

### 4. Seed Data (Opsional)

Untuk mengisi data dummy testing:

```bash
npm run seed
```

Ini akan membuat:

- 2 user demo
- Catatan contoh (notes)
- Tag contoh
- Relasi note-tag

**Login dengan:**

- Email: `demo@example.com`
- Password: `demo123`

---

## 🏃 Running The Server

### Development Mode (dengan auto-reload)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

### Verifikasi Server

Buka browser atau gunakan curl:

```bash
curl http://localhost:3000/api/health
```

Response sukses:

```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "database": "connected",
    "uptime": 5.123
  }
}
```

---

## 🧪 Running Tests

### Semua Tests

```bash
npm test
```

### Dengan Coverage Report

```bash
npm run test:coverage
```

### Watch Mode (Auto-rerun)

```bash
npm run test:watch
```

### Quick Test (Health & Auth only)

```bash
npm run test:quick
```

### Verbose Output

```bash
npm run test:verbose
```

📖 Lihat [Testing Guide](./docs/TESTING_GUIDE.md) untuk detail lengkap.

---

## 📜 Available Scripts

| Script          | Command                 | Description                    |
| --------------- | ----------------------- | ------------------------------ |
| `start`         | `npm start`             | Jalankan server (production)   |
| `dev`           | `npm run dev`           | Jalankan server (development)  |
| `seed`          | `npm run seed`          | Isi database dengan data dummy |
| `test`          | `npm test`              | Jalankan semua tests           |
| `test:watch`    | `npm run test:watch`    | Tests dengan watch mode        |
| `test:coverage` | `npm run test:coverage` | Tests dengan coverage report   |
| `test:quick`    | `npm run test:quick`    | Quick tests (health & auth)    |
| `test:verbose`  | `npm run test:verbose`  | Tests dengan verbose output    |

---

## 📂 Project Structure

```
personal-notes-backend/
├── server.js           # Entry point
├── package.json        # Dependencies & scripts
├── .env.example        # Environment template
│
├── src/
│   ├── app.js          # Express configuration
│   ├── config/         # Database, schema, seed
│   ├── middleware/     # Auth, validation, error handling
│   ├── routes/         # Route definitions
│   ├── controllers/    # HTTP handlers
│   └── services/       # Business logic
│
├── tests/              # Test files
│   ├── api.test.js     # Main test suite
│   └── jest.config.js  # Jest configuration
│
└── docs/               # Documentation
    ├── API_DOCS.md     # API documentation
    ├── DATABASE.md     # Database documentation
    ├── TESTING_GUIDE.md # Testing guide
    └── POSTMAN.json    # Postman collection
```

---

## 🔗 Quick Links

| Link                                                                 | Description            |
| -------------------------------------------------------------------- | ---------------------- |
| [http://localhost:3000/api/health](http://localhost:3000/api/health) | Health Check           |
| [docs/API_DOCS.md](./docs/API_DOCS.md)                               | API Documentation      |
| [docs/DATABASE.md](./docs/DATABASE.md)                               | Database Documentation |
| [docs/TESTING_GUIDE.md](./docs/TESTING_GUIDE.md)                     | Testing Guide          |
| [docs/LEARNING_GUIDE.md](./docs/LEARNING_GUIDE.md)                   | Learning Guide (ID)    |
| [docs/POSTMAN.json](./docs/POSTMAN.json)                             | Postman Collection     |

---

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Windows
netstat -ano | findstr :3000

# Mac/Linux
lsof -i :3000

# Gunakan port lain
PORT=3001 npm run dev
```

### Database Connection Error

```bash
# Check PostgreSQL running
pg_isready -h localhost -p 5432

# Check service status (Windows)
net start postgresql-x64-15

# Check credentials di .env
cat .env | grep DB_
```

### Module Not Found

```bash
# Reinstall dependencies
rm -rf node_modules
npm install
```

### Schema Error

```bash
# Drop dan recreate database
psql -U postgres -c "DROP DATABASE personal_notes;"
psql -U postgres -c "CREATE DATABASE personal_notes;"
psql -U postgres -d personal_notes -f src/config/schema.sql
```

---

## 📱 Testing API dengan Client

### Postman

1. Import `docs/POSTMAN.json`
2. Set variable `baseUrl` = `http://localhost:3000/api`
3. Login untuk mendapatkan token
4. Token otomatis tersimpan di collection variables

### cURL

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","name":"Test"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'

# Get notes (dengan token)
curl http://localhost:3000/api/notes \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Create note (dengan token)
curl -X POST http://localhost:3000/api/notes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"title":"My First Note","content":"This is my first note"}'
```

---

**Happy Coding! 🎉**
