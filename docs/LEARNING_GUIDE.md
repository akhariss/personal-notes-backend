# 📚 Panduan Belajar - Personal Notes Backend

**Panduan lengkap belajar backend development dalam Bahasa Indonesia**

---

## 🎯 Tujuan Pembelajaran

Setelah mempelajari project ini, kamu akan:

✅ Memahami arsitektur REST API  
✅ Bisa implement authentication dengan JWT  
✅ Menguasai PostgreSQL & relational database  
✅ Paham konsep MVC (Model-View-Controller)  
✅ Bisa menulis automated tests  
✅ Siap build backend untuk production

---

## 📋 Prerequisites

### Yang Perlu Dikuasai Dulu:

1. **JavaScript Basics**

   - Variables, functions, objects
   - Async/await, Promises
   - ES6+ features (arrow functions, destructuring)

2. **Node.js Basics**

   - NPM package management
   - Modules (require/import)
   - Environment variables

3. **HTTP Basics**
   - Request methods (GET, POST, PUT, DELETE)
   - Status codes (200, 404, 500, dll)
   - Headers & body

### Tools yang Dibutuhkan:

- ✅ Node.js 18+
- ✅ PostgreSQL 15+
- ✅ Git
- ✅ Code editor (VS Code recommended)
- ✅ Postman atau Thunder Client (untuk testing)

---

## 🏗 Arsitektur Project

### MVC Pattern

Project ini menggunakan **MVC (Model-View-Controller)** pattern yang dimodifikasi untuk backend API:

```
Client (Browser/Mobile)
        ↓
   HTTP Request
        ↓
    ROUTES ────────→ Define endpoints & validation
        ↓
  CONTROLLERS ─────→ Handle HTTP requests/responses
        ↓
   SERVICES ────────→ Business logic & database operations
        ↓
   DATABASE ────────→ PostgreSQL (data storage)
        ↓
   HTTP Response
        ↓
Client (Browser/Mobile)
```

### Layer Responsibilities

| Layer           | Tanggung Jawab                      | Contoh File                     |
| --------------- | ----------------------------------- | ------------------------------- |
| **Routes**      | Define endpoints, apply middleware  | `routes/note.js`                |
| **Controllers** | Handle HTTP req/res, call services  | `controllers/noteController.js` |
| **Services**    | Business logic, database queries    | `services/noteService.js`       |
| **Middleware**  | Authentication, validation, logging | `middleware/auth.js`            |
| **Database**    | Connection, schema, queries         | `config/db.js`                  |

---

## 🔄 Request Flow

Mari kita ikuti alur request dari user create note:

### 1. User Send Request

```http
POST /api/notes
Authorization: Bearer eyJhbGc...
Content-Type: application/json

{
  "title": "My Note",
  "content": "Content here",
  "tags": ["work"]
}
```

### 2. Routes Layer (`routes/note.js`)

```javascript
router.post(
  "/",
  authenticate, // Middleware: Check JWT token
  createNoteValidator, // Middleware: Validate input
  noteController.createNote // Handler
);
```

**Yang terjadi:**

- ✅ Cek token valid
- ✅ Validate title (required, max 500 chars)
- ✅ Validate tags (array)
- ✅ Jika lolos, lanjut ke controller

### 3. Controller Layer (`controllers/noteController.js`)

```javascript
const createNote = async (req, res, next) => {
  try {
    // Extract data dari request
    const { title, content, tags } = req.body;
    const userId = req.user.id; // Dari auth middleware

    // Call service
    const note = await noteService.createNote(userId, req.body);

    // Send response
    res.status(201).json({
      success: true,
      message: "Note created successfully",
      data: note,
    });
  } catch (error) {
    next(error); // Pass ke error handler
  }
};
```

**Tanggung jawab:**

- ✅ Extract data dari req.body
- ✅ Call service method
- ✅ Format response
- ✅ Handle errors

### 4. Service Layer (`services/noteService.js`)

```javascript
const createNote = async (userId, noteData) => {
  const { title, content, tags = [] } = noteData;

  // Start transaction
  const client = await getClient();

  try {
    await client.query("BEGIN");

    // 1. Insert note
    const noteResult = await client.query(
      `INSERT INTO notes (user_id, title, content)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [userId, title, content]
    );

    const note = noteResult.rows[0];

    // 2. Process tags
    if (tags.length > 0) {
      for (const tagName of tags) {
        // Create or get tag
        const tagResult = await client.query(
          `INSERT INTO tags (user_id, name)
           VALUES ($1, $2)
           ON CONFLICT (user_id, name) DO UPDATE 
           SET name = EXCLUDED.name
           RETURNING id`,
          [userId, tagName]
        );

        // Attach to note
        await client.query(
          "INSERT INTO note_tags (note_id, tag_id) VALUES ($1, $2)",
          [note.id, tagResult.rows[0].id]
        );
      }
    }

    await client.query("COMMIT");
    return note;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
```

**Tanggung jawab:**

- ✅ Database operations
- ✅ Business logic (transaction)
- ✅ Data transformation
- ✅ Error handling

### 5. Database Layer (`config/db.js`)

```javascript
const query = async (text, params) => {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;

  if (process.env.NODE_ENV === "development") {
    console.log("executed query", { text, duration, rows: res.rowCount });
  }

  return res;
};
```

**Tanggung jawab:**

- ✅ Connection pooling
- ✅ Query execution
- ✅ Query logging
- ✅ Error handling

### 6. Response ke User

```json
{
  "success": true,
  "message": "Note created successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "My Note",
    "content": "Content here",
    "tags": [{ "id": "...", "name": "work" }],
    "created_at": "2026-01-02T15:00:00.000Z"
  }
}
```

---

## 🔐 Authentication Flow

### Konsep JWT (JSON Web Token)

JWT adalah token yang berisi data user yang di-encode. Structur JWT:

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.  ← Header
eyJ1c2VySWQiOiIxMjM0NSIsImVtYWlsIjoi  ← Payload (user data)
dGVzdEBleGFtcGxlLmNvbSJ9.              ← Signature (verification)
SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV
```

**Keunggulan JWT:**

- ✅ Stateless (tidak perlu session storage)
- ✅ Self-contained (membawa data user)
- ✅ Secure (signed dengan secret key)

### Flow Register & Login

**1. Register**

```javascript
// User input
{ email, password, name }
     ↓
// Hash password dengan bcrypt
const passwordHash = await bcrypt.hash(password, 10);
     ↓
// Save ke database
INSERT INTO users (email, password_hash, name)
     ↓
// Generate JWT token
const token = jwt.sign({ userId: user.id }, JWT_SECRET);
     ↓
// Return user + token
{ user, token }
```

**2. Login**

```javascript
// User input
{ email, password }
     ↓
// Find user by email
SELECT * FROM users WHERE email = ?
     ↓
// Verify password
const isValid = await bcrypt.compare(password, user.password_hash);
     ↓
// If valid, generate token
const token = jwt.sign({ userId: user.id }, JWT_SECRET);
     ↓
// Return user + token
{ user, token }
```

**3. Protected Request**

```javascript
// Client sends
Header: Authorization: Bearer <token>
     ↓
// Server verifies
const decoded = jwt.verify(token, JWT_SECRET);
     ↓
// Get user from decoded data
const user = await getUserById(decoded.userId);
     ↓
// Attach to request
req.user = user;
     ↓
// Allow access
next();
```

---

## 🗄 Database Concepts

### Relational Database

PostgreSQL adalah **relational database** - data disimpan dalam tables dengan relationships.

**Contoh:**

```
USERS Table:
┌────────┬───────────────┬────────┐
│ id     │ email         │ name   │
├────────┼───────────────┼────────┤
│ user-1 │ john@test.com │ John   │
└────────┴───────────────┴────────┘

NOTES Table:
┌────────┬─────────┬─────────────┬──────────┐
│ id     │ user_id │ title       │ content  │
├────────┼─────────┼─────────────┼──────────┤
│ note-1 │ user-1  │ My Note     │ Content  │
│ note-2 │ user-1  │ Work Note   │ Work...  │
└────────┴─────────┴─────────────┴──────────┘
               ↑
               └─── Foreign Key (relationship)
```

### Relationship Types

**1. One-to-Many (1:N)**

```
1 User → Many Notes
1 User → Many Tags
```

**2. Many-to-Many (N:M)**

```
Notes ↔ Tags (via junction table note_tags)

Many notes can have many tags
Many tags can be on many notes
```

### SQL Query Examples

**SELECT dengan JOIN:**

```sql
-- Get note dengan tags-nya
SELECT n.*, STRING_AGG(t.name, ', ') as tags
FROM notes n
LEFT JOIN note_tags nt ON n.id = nt.note_id
LEFT JOIN tags t ON nt.tag_id = t.id
WHERE n.user_id = 'user-id'
GROUP BY n.id;
```

**INSERT dengan RETURNING:**

```sql
-- Insert dan langsung return data
INSERT INTO notes (user_id, title, content)
VALUES ($1, $2, $3)
RETURNING id, title, created_at;
```

**UPDATE dengan timestamp:**

```sql
-- Update akan trigger auto-update updated_at
UPDATE notes
SET title = $1
WHERE id = $2
RETURNING *;
```

**Soft DELETE:**

```sql
-- Tidak benar-benar delete, hanya set deleted_at
UPDATE notes
SET deleted_at = CURRENT_TIMESTAMP
WHERE id = $1;
```

---

## ⚠️ Error Handling

### Centralized Error Handler

Semua error ditangani di satu tempat (`middleware/errorHandler.js`):

```javascript
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";

  // PostgreSQL errors
  if (err.code === "23505") {
    statusCode = 400;
    message = "Data already exists";
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};
```

### Custom Error Class

```javascript
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

// Usage
throw new AppError("Note not found", 404);
```

---

## ✅ Input Validation

Menggunakan **express-validator** untuk validate input:

```javascript
const createNoteValidator = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ max: 500 })
    .withMessage("Title too long"),

  body("content").optional().trim(),

  body("tags").optional().isArray().withMessage("Tags must be an array"),

  handleValidationErrors,
];
```

**Kenapa penting?**

- ✅ Prevent SQL injection
- ✅ Ensure data integrity
- ✅ Better user experience
- ✅ Reduce database errors

---

## 🧪 Testing Strategy

### Integration Testing

Test complete API flows, bukan unit-test individual functions.

**Contoh:**

```javascript
test("should create note with authentication flow", async () => {
  // 1. Create user
  const registerRes = await request(app)
    .post("/api/auth/register")
    .send({ email: "test@test.com", password: "123456", name: "Test" });

  const token = registerRes.body.data.token;

  // 2. Create note with token
  const noteRes = await request(app)
    .post("/api/notes")
    .set("Authorization", `Bearer ${token}`)
    .send({ title: "Test Note", content: "Content" });

  // 3. Verify response
  expect(noteRes.status).toBe(201);
  expect(noteRes.body.data).toHaveProperty("id");
});
```

**Keunggulan:**

- ✅ Test complete user scenarios
- ✅ Catch integration issues
- ✅ More confidence in code

---

## 🚀 Best Practices

### 1. Gunakan Environment Variables

```javascript
// ❌ BAD - Hard-coded
const JWT_SECRET = "my-secret-key";

// ✅ GOOD - From .env
const JWT_SECRET = process.env.JWT_SECRET;
```

### 2. Never Store Plain Passwords

```javascript
// ❌ BAD
INSERT INTO users (password) VALUES ('password123');

// ✅ GOOD
const hash = await bcrypt.hash(password, 10);
INSERT INTO users (password_hash) VALUES ($1);
```

### 3. Use Parameterized Queries

```javascript
// ❌ BAD - SQL Injection risk!
query(`SELECT * FROM users WHERE email = '${email}'`);

// ✅ GOOD - Safe
query("SELECT * FROM users WHERE email = $1", [email]);
```

### 4. Handle Errors Properly

```javascript
// ✅ GOOD
try {
  const result = await someOperation();
  res.json({ success: true, data: result });
} catch (error) {
  next(error); // Pass to error handler
}
```

### 5. Use Async/Await

```javascript
// ❌ BAD - Callback hell
db.query("...", (err, result) => {
  if (err) return callback(err);
  db.query("...", (err2, result2) => {
    // Nested callbacks...
  });
});

// ✅ GOOD - Clean async/await
try {
  const result1 = await query("...");
  const result2 = await query("...");
} catch (error) {
  // Handle error
}
```

---

## 📖 Learning Path

### Level 1: Beginner (Week 1-2)

**Focus:** Understand basic flow

1. ✅ Study `routes/health.js` - Simplest endpoint
2. ✅ Study `routes/auth.js` - Authentication basics
3. ✅ Understand JWT token flow
4. ✅ Run tests: `npm test`
5. ✅ Modify a simple endpoint

**Exercise:**

- Tambah field `bio` di user profile
- Update register, profile endpoints
- Write test

### Level 2: Intermediate (Week 3-4)

**Focus:** CRUD operations

1. ✅ Study `services/noteService.js` - Complex queries
2. ✅ Understand transactions
3. ✅ Study many-to-many relationship (tags)
4. ✅ Learn pagination implementation
5. ✅ Understand full-text search

**Exercise:**

- Implement "favorite note" feature
- Add API endpoint
- Write tests

### Level 3: Advanced (Week 5-6)

**Focus:** Optimization & Production

1. ✅ Study indexes & query optimization
2. ✅ Understand connection pooling
3. ✅ Learn error handling patterns
4. ✅ Study testing strategies
5. ✅ Deploy to production

**Exercise:**

- Add rate limiting
- Setup CI/CD
- Deploy to Heroku/Railway

---

## 🎯 Common Mistakes

### 1. Lupa Close Database Connection

```javascript
// ❌ BAD
const result = await pool.query("...");
// Connection leak!

// ✅ GOOD
try {
  const client = await pool.connect();
  const result = await client.query("...");
  return result;
} finally {
  client.release(); // Always release!
}
```

### 2. Tidak Handle Async Errors

```javascript
// ❌ BAD - Error tidak tertangkap
router.get("/", async (req, res) => {
  const data = await getData();
  res.json(data);
});

// ✅ GOOD - Wrap with try-catch
router.get("/", async (req, res, next) => {
  try {
    const data = await getData();
    res.json(data);
  } catch (error) {
    next(error);
  }
});
```

### 3. Tidak Validate Input

```javascript
// ❌ BAD - Langsung pakai user input
const { email } = req.body;
await query("SELECT * FROM users WHERE email = $1", [email]);

// ✅ GOOD - Validate dulu
const { email } = req.body;
if (!email || !isValidEmail(email)) {
  throw new AppError("Invalid email", 400);
}
await query("SELECT * FROM users WHERE email = $1", [email]);
```

---

## 📚 Resources

### Documentation

- [Express.js Docs](https://expressjs.com/)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Jest Docs](https://jestjs.io/)
- [JWT.io](https://jwt.io/)

### Recommended Learning

1. **Node.js**: The Complete Node.js Developer Course (Udemy)
2. **PostgreSQL**: PostgreSQL Tutorial (tutorialspoint.com)
3. **API Design**: RESTful API Design Best Practices
4. **Testing**: JavaScript Testing Best Practices

---

## ❓ FAQ

**Q: Kenapa pakai UUID bukan auto-increment ID?**  
A: UUID lebih aman (tidak bisa ditebak), cocok untuk distributed systems, dan tidak ada ID collision.

**Q: Kenapa pakai soft delete?**  
A: Agar user bisa recover data yang tidak sengaja dihapus. Better untuk UX.

**Q: Kenapa perlu middleware terpisah?**  
A: Untuk code reusability. Auth middleware bisa dipakai di banyak routes.

**Q: Kapan pakai transaction?**  
A: Saat ada multiple related database operations yang harus success/fail together.

**Q: Bagaimana handle file upload?**  
A: Gunakan `multer` middleware untuk handle multipart/form-data.

---

## 🎓 Next Steps

Setelah menguasai project ini, kamu bisa:

1. **Build Similar Apps**

   - Todo app backend
   - Blog API
   - E-commerce backend

2. **Add More Features**

   - File uploads
   - Real-time (WebSocket)
   - Email notifications
   - OAuth login (Google, Facebook)

3. **Learn Advanced Topics**
   - Microservices
   - GraphQL
   - Docker & Kubernetes
   - Redis caching

---

<div align="center">

**Selamat Belajar! 🚀**

**Created with ❤️ by Abdul Kharis**

MIT License © 2026

</div>
