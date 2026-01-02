# 📖 API Documentation - Personal Notes Backend

## Base URL

```
http://localhost:3000/api
```

## Authentication

Semua endpoint (kecuali `/auth/register`, `/auth/login`, `/health`) membutuhkan authentication header:

```
Authorization: Bearer <token>
```

Dapatkan token dari endpoint `/auth/login`.

---

## 📋 Daftar Isi

1. [Health Check](#health-check)
2. [Authentication](#authentication-1)
3. [Notes](#notes)
4. [Tags](#tags)
5. [Export](#export)
6. [Error Handling](#error-handling)
7. [Testing](#testing)

📖 **Related Documentation:**

- [Testing Guide](./TESTING_GUIDE.md) - Panduan lengkap API testing
- [Database Documentation](./DATABASE.md) - Schema dan ERD
- [Learning Guide](./LEARNING_GUIDE.md) - Panduan belajar (Bahasa Indonesia)
- [Postman Collection](./POSTMAN.json) - Import untuk testing

---

## Health Check

### GET /health

Check status server dan database.

**Access:** Public

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "database": "connected",
    "uptime": 123.45,
    "timestamp": "2026-01-02T15:00:00.000Z"
  }
}
```

---

## Authentication

### POST /auth/register

Daftar user baru.

**Access:** Public

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Validation Rules:**

- `email`: Valid email format, unique
- `password`: Min 6 characters
- `name`: 2-100 characters, required

**Response (201 Created):**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "name": "John Doe",
      "created_at": "2026-01-02T15:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error (400 Bad Request):**

```json
{
  "success": false,
  "message": "Email already registered"
}
```

---

### POST /auth/login

Login untuk mendapatkan token.

**Access:** Public

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "name": "John Doe",
      "created_at": "2026-01-02T15:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error (401 Unauthorized):**

```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

---

### GET /auth/profile

Dapatkan profil user yang sedang login.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "name": "John Doe",
    "created_at": "2026-01-02T15:00:00.000Z"
  }
}
```

---

### PUT /auth/profile

Update profil user.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**Request Body:**

```json
{
  "name": "John Updated",
  "email": "newemail@example.com"
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "newemail@example.com",
    "name": "John Updated",
    "created_at": "2026-01-02T15:00:00.000Z"
  }
}
```

---

### PUT /auth/password

Ganti password.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**Request Body:**

```json
{
  "currentPassword": "old_password",
  "newPassword": "new_password123"
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

**Error (401 Unauthorized):**

```json
{
  "success": false,
  "message": "Current password is incorrect"
}
```

---

## Notes

### POST /notes

Buat catatan baru.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**Request Body:**

```json
{
  "title": "My First Note",
  "content": "This is the content of my note. It can be quite long...",
  "tags": ["work", "important"]
}
```

**Validation Rules:**

- `title`: Required, max 500 characters
- `content`: Optional, text
- `tags`: Optional, array of tag names

**Response (201 Created):**

```json
{
  "success": true,
  "message": "Note created successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "user_id": "660e8400-e29b-41d4-a716-446655440000",
    "title": "My First Note",
    "content": "This is the content of my note...",
    "is_pinned": false,
    "is_archived": false,
    "created_at": "2026-01-02T15:00:00.000Z",
    "updated_at": "2026-01-02T15:00:00.000Z",
    "tags": [
      {
        "id": "770e8400-e29b-41d4-a716-446655440000",
        "name": "work"
      },
      {
        "id": "880e8400-e29b-41d4-a716-446655440000",
        "name": "important"
      }
    ]
  }
}
```

---

### GET /notes

Dapatkan semua catatan dengan pagination dan filter.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**

| Parameter     | Type    | Default    | Description                                     |
| ------------- | ------- | ---------- | ----------------------------------------------- |
| `page`        | number  | 1          | Halaman                                         |
| `limit`       | number  | 10         | Jumlah per halaman (max 100)                    |
| `sortBy`      | string  | created_at | Sort field: `created_at`, `updated_at`, `title` |
| `order`       | string  | DESC       | Sort order: `ASC` atau `DESC`                   |
| `is_pinned`   | boolean | -          | Filter pinned notes                             |
| `is_archived` | boolean | -          | Filter archived notes                           |
| `tag`         | string  | -          | Filter by tag name                              |

**Example:** `GET /notes?page=1&limit=10&is_pinned=false&sortBy=created_at&order=DESC`

**Response (200 OK):**

```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "user_id": "660e8400-e29b-41d4-a716-446655440000",
      "title": "My First Note",
      "content": "This is the content...",
      "is_pinned": true,
      "is_archived": false,
      "created_at": "2026-01-02T15:00:00.000Z",
      "updated_at": "2026-01-02T15:00:00.000Z",
      "tags": [
        {
          "id": "770e8400-e29b-41d4-a716-446655440000",
          "name": "work"
        }
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

**Notes:**

- Pinned notes akan selalu muncul di atas
- Deleted notes (soft delete) tidak akan muncul
- Tags akan otomatis di-include

---

### GET /notes/search

Cari catatan berdasarkan title atau content.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**

| Parameter | Type   | Required | Description          |
| --------- | ------ | -------- | -------------------- |
| `q`       | string | Yes      | Search query         |
| `page`    | number | No       | Halaman (default: 1) |
| `limit`   | number | No       | Limit (default: 10)  |

**Example:** `GET /notes/search?q=javascript&page=1&limit=10`

**Response (200 OK):**

```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "JavaScript Tips",
      "content": "Here are some JavaScript best practices...",
      "is_pinned": false,
      "is_archived": false,
      "created_at": "2026-01-02T14:00:00.000Z",
      "updated_at": "2026-01-02T14:00:00.000Z",
      "rank": 0.607927,
      "tags": [
        {
          "id": "770e8400-e29b-41d4-a716-446655440000",
          "name": "programming"
        }
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 3,
    "totalPages": 1
  }
}
```

**Features:**

- Full-text search menggunakan PostgreSQL
- Search di title dan content
- Results diurutkan berdasarkan relevance (rank)

---

### GET /notes/:id

Dapatkan detail catatan by ID.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**URL Parameters:**

- `id`: UUID of the note

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "user_id": "660e8400-e29b-41d4-a716-446655440000",
    "title": "My First Note",
    "content": "This is the content of my note...",
    "is_pinned": false,
    "is_archived": false,
    "created_at": "2026-01-02T15:00:00.000Z",
    "updated_at": "2026-01-02T15:00:00.000Z",
    "tags": [
      {
        "id": "770e8400-e29b-41d4-a716-446655440000",
        "name": "work"
      }
    ]
  }
}
```

**Error (404 Not Found):**

```json
{
  "success": false,
  "message": "Note not found"
}
```

---

### PUT /notes/:id

Update catatan.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**URL Parameters:**

- `id`: UUID of the note

**Request Body:**

```json
{
  "title": "Updated Title",
  "content": "Updated content...",
  "tags": ["updated", "tags"]
}
```

**Notes:**

- Semua field optional
- Tags akan di-replace (bukan di-append)

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Note updated successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Updated Title",
    "content": "Updated content...",
    "is_pinned": false,
    "is_archived": false,
    "created_at": "2026-01-02T15:00:00.000Z",
    "updated_at": "2026-01-02T16:30:00.000Z",
    "tags": [
      {
        "id": "990e8400-e29b-41d4-a716-446655440000",
        "name": "updated"
      },
      {
        "id": "aa0e8400-e29b-41d4-a716-446655440000",
        "name": "tags"
      }
    ]
  }
}
```

---

### DELETE /notes/:id

Hapus catatan (soft delete).

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**URL Parameters:**

- `id`: UUID of the note

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Note deleted successfully"
}
```

**Notes:**

- Ini adalah soft delete (set `deleted_at` timestamp)
- Note tidak akan muncul di list tapi masih ada di database
- Pin dan archive status akan di-reset

---

### PATCH /notes/:id/pin

Toggle pin status catatan.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**URL Parameters:**

- `id`: UUID of the note

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Note pinned successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "My Pinned Note",
    "content": "Important content...",
    "is_pinned": true,
    "is_archived": false,
    "created_at": "2026-01-02T15:00:00.000Z",
    "updated_at": "2026-01-02T16:00:00.000Z",
    "tags": []
  }
}
```

**Notes:**

- Jika sudah pinned, akan jadi unpinned (toggle)
- Jika pin = true, maka archived akan otomatis jadi false
- Message akan menyesuaikan: "pinned" atau "unpinned"

---

### PATCH /notes/:id/archive

Toggle archive status catatan.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**URL Parameters:**

- `id`: UUID of the note

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Note archived successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Old Note",
    "content": "Archived content...",
    "is_pinned": false,
    "is_archived": true,
    "created_at": "2026-01-01T10:00:00.000Z",
    "updated_at": "2026-01-02T16:00:00.000Z",
    "tags": []
  }
}
```

**Notes:**

- Jika sudah archived, akan jadi unarchived (toggle)
- Jika archive = true, maka pinned akan otomatis jadi false
- Message akan menyesuaikan: "archived" atau "unarchived"

---

## Tags

### POST /tags

Buat tag baru.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**Request Body:**

```json
{
  "name": "work"
}
```

**Validation Rules:**

- `name`: Required, 1-100 characters
- Must be unique per user

**Response (201 Created):**

```json
{
  "success": true,
  "message": "Tag created successfully",
  "data": {
    "id": "770e8400-e29b-41d4-a716-446655440000",
    "user_id": "660e8400-e29b-41d4-a716-446655440000",
    "name": "work",
    "created_at": "2026-01-02T15:00:00.000Z"
  }
}
```

**Error (400 Bad Request):**

```json
{
  "success": false,
  "message": "Tag already exists"
}
```

---

### GET /tags

Dapatkan semua tag dengan note count.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**

```json
{
  "success": true,
  "data": [
    {
      "id": "770e8400-e29b-41d4-a716-446655440000",
      "name": "work",
      "created_at": "2026-01-02T15:00:00.000Z",
      "note_count": 12
    },
    {
      "id": "880e8400-e29b-41d4-a716-446655440000",
      "name": "personal",
      "created_at": "2026-01-02T14:00:00.000Z",
      "note_count": 8
    }
  ]
}
```

**Notes:**

- Tags diurutkan alphabetically (A-Z)
- `note_count` hanya menghitung active notes (not deleted)

---

### GET /tags/:id

Dapatkan detail tag.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "id": "770e8400-e29b-41d4-a716-446655440000",
    "name": "work",
    "created_at": "2026-01-02T15:00:00.000Z",
    "note_count": 12
  }
}
```

---

### PUT /tags/:id

Update tag name.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**Request Body:**

```json
{
  "name": "work-important"
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Tag updated successfully",
  "data": {
    "id": "770e8400-e29b-41d4-a716-446655440000",
    "name": "work-important",
    "created_at": "2026-01-02T15:00:00.000Z"
  }
}
```

---

### DELETE /tags/:id

Hapus tag.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Tag deleted successfully"
}
```

**Notes:**

- Tag akan otomatis terhapus dari semua notes (cascade delete)
- Tidak ada confirmasi, langsung dihapus

---

### GET /tags/:id/notes

Dapatkan semua catatan dengan tag tertentu.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**

- `page`: number (default: 1)
- `limit`: number (default: 10)

**Example:** `GET /tags/770e8400-e29b-41d4-a716-446655440000/notes?page=1&limit=10`

**Response (200 OK):**

```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Work Note",
      "content": "Content...",
      "is_pinned": false,
      "is_archived": false,
      "created_at": "2026-01-02T15:00:00.000Z",
      "updated_at": "2026-01-02T15:00:00.000Z",
      "tags": [
        {
          "id": "770e8400-e29b-41d4-a716-446655440000",
          "name": "work"
        }
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 12,
    "totalPages": 2
  }
}
```

---

### GET /tags/stats

Dapatkan statistik penggunaan tag.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**

```json
{
  "success": true,
  "data": [
    {
      "id": "770e8400-e29b-41d4-a716-446655440000",
      "name": "work",
      "note_count": 12,
      "last_used": "2026-01-02T15:00:00.000Z"
    },
    {
      "id": "880e8400-e29b-41d4-a716-446655440000",
      "name": "personal",
      "note_count": 8,
      "last_used": "2026-01-02T14:00:00.000Z"
    }
  ]
}
```

**Notes:**

- Diurutkan berdasarkan usage (most used first), lalu alphabetically
- `last_used` adalah created_at dari note terakhir dengan tag tersebut

---

## Export

### GET /export/notes/csv

Export catatan ke format CSV.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**

- `includeArchived`: boolean (default: false) - Include archived notes

**Example:** `GET /export/notes/csv?includeArchived=true`

**Response:** File download (CSV)

**CSV Columns:**

- ID
- Title
- Content
- Tags (comma-separated)
- Pinned (Yes/No)
- Archived (Yes/No)
- Created At
- Updated At

**File naming:** `notes_export_<timestamp>.csv`

---

### GET /export/tags/csv

Export tags ke format CSV.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**Response:** File download (CSV)

**CSV Columns:**

- ID
- Name
- Note Count
- Created At

**File naming:** `tags_export_<timestamp>.csv`

---

### GET /export/backup/json

Export semua data untuk backup.

**Access:** Protected

**Headers:** `Authorization: Bearer <token>`

**Response:** File download (JSON)

**JSON Structure:**

```json
{
  "export_date": "2026-01-02T15:00:00.000Z",
  "user": {
    "id": "660e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "name": "John Doe",
    "created_at": "2026-01-01T10:00:00.000Z"
  },
  "notes": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Note Title",
      "content": "Content...",
      "is_pinned": false,
      "is_archived": false,
      "created_at": "2026-01-02T15:00:00.000Z",
      "updated_at": "2026-01-02T15:00:00.000Z",
      "tags": [{ "id": "770e8400-e29b-41d4-a716-446655440000", "name": "work" }]
    }
  ],
  "tags": [
    {
      "id": "770e8400-e29b-41d4-a716-446655440000",
      "name": "work",
      "created_at": "2026-01-02T15:00:00.000Z"
    }
  ],
  "statistics": {
    "total_notes": 25,
    "total_tags": 8,
    "pinned_notes": 3,
    "archived_notes": 5
  }
}
```

**File naming:** `backup_<timestamp>.json`

---

## Error Handling

### Error Response Format

Semua error menggunakan format yang konsisten:

```json
{
  "success": false,
  "message": "Error description"
}
```

Development mode akan include stack trace:

```json
{
  "success": false,
  "message": "Error description",
  "stack": "Error: ...\n    at ..."
}
```

### Common HTTP Status Codes

| Status | Meaning               | Usage                              |
| ------ | --------------------- | ---------------------------------- |
| 200    | OK                    | Success response                   |
| 201    | Created               | Resource created successfully      |
| 400    | Bad Request           | Validation error, bad input        |
| 401    | Unauthorized          | Not authenticated or invalid token |
| 404    | Not Found             | Resource not found                 |
| 500    | Internal Server Error | Server error                       |

### Common Error Messages

**Authentication Errors:**

```json
{
  "success": false,
  "message": "You are not logged in. Please login to access this resource"
}
```

```json
{
  "success": false,
  "message": "Your token has expired. Please login again"
}
```

```json
{
  "success": false,
  "message": "Invalid token. Please login again"
}
```

**Validation Errors:**

```json
{
  "success": false,
  "message": "Title is required"
}
```

```json
{
  "success": false,
  "message": "Please provide a valid email"
}
```

**Not Found Errors:**

```json
{
  "success": false,
  "message": "Note not found"
}
```

```json
{
  "success": false,
  "message": "Tag not found"
}
```

**Duplicate Errors:**

```json
{
  "success": false,
  "message": "Email already registered"
}
```

```json
{
  "success": false,
  "message": "Tag already exists"
}
```

---

## Testing

### Automated Testing

API ini dilengkapi dengan automated testing menggunakan **Jest** dan **Supertest**.

```bash
# Jalankan semua tests (39+ test cases)
npm test

# Dengan coverage report
npm run test:coverage

# Watch mode
npm run test:watch

# Quick test (health & auth only)
npm run test:quick
```

### Test Coverage

Test suite mencakup:

- ✅ Health check (2 tests)
- ✅ Authentication (12 tests)
- ✅ Notes CRUD (15 tests)
- ✅ Tags (8 tests)
- ✅ Export (2 tests)

📖 Lihat [Testing Guide](./TESTING_GUIDE.md) untuk detail lengkap.

---

## Rate Limiting

Saat ini tidak ada rate limiting. Untuk production, direkomendasikan menggunakan library seperti `express-rate-limit`.

---

## CORS

CORS dikonfigurasi di `.env`:

```env
CORS_ORIGIN=http://localhost:3000,http://localhost:5173
```

Pisahkan multiple origins dengan koma.

---

## Pagination

Semua list endpoints mendukung pagination dengan format response yang konsisten:

```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

- `page`: Current page (1-indexed)
- `limit`: Items per page
- `total`: Total items
- `totalPages`: Total pages available

---

## Best Practices

1. **Always use HTTPS in production**
2. **Store JWT tokens securely** (httpOnly cookies recommended)
3. **Never commit `.env` file** to version control
4. **Use strong JWT_SECRET** in production
5. **Implement rate limiting** for production
6. **Validate all user input** (sudah diimplementasi)
7. **Use pagination** untuk large datasets
8. **Handle errors gracefully** di client

---

## Changelog

### v1.0.0 (2026-01-02)

- ✅ Initial release
- ✅ Authentication system (register, login, profile)
- ✅ Notes CRUD with soft delete
- ✅ Tags system with many-to-many relationship
- ✅ Full-text search
- ✅ Pin/Archive functionality
- ✅ Export to CSV and JSON
- ✅ 39+ automated tests
- ✅ Comprehensive documentation

---

**For more information, see:**

- [Database Documentation](./DATABASE.md)
- [Testing Guide](./TESTING_GUIDE.md)
- [Learning Guide (ID)](./LEARNING_GUIDE.md)
- [Postman Collection](./POSTMAN.json)

---

<div align="center">

**Created with ❤️ by Abdul Kharis**

MIT License © 2026

</div>
