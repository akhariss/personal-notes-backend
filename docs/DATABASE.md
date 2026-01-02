# 🗄 Database Documentation - Personal Notes Backend

Database ini menggunakan **PostgreSQL 15+** dengan best practices untuk aplikasi catatan pribadi.

---

## 📋 Daftar Isi

1. [Overview](#overview)
2. [Database Schema](#database-schema)
3. [Tables](#tables)
4. [Relationships](#relationships)
5. [Indexes](#indexes)
6. [Triggers](#triggers)
7. [Views](#views)
8. [Design Decisions](#design-decisions)

---

## Overview

### Technology Stack

- **Database**: PostgreSQL 15+
- **Primary Key**: UUID (gen_random_uuid())
- **Timestamps**: TIMESTAMP WITH TIME ZONE
- **Soft Delete**: Supported (deleted_at column)
- **Full-Text Search**: PostgreSQL tsvector

### Key Features

✅ UUID untuk better security & scalability  
✅ Timezone-aware timestamps  
✅ Soft delete untuk recovery  
✅ Full-text search index  
✅ Automatic timestamp updates (triggers)  
✅ Proper foreign key constraints  
✅ Optimized indexes

---

## Database Schema

### Entity Relationship Diagram (ERD)

```
┌─────────────────┐
│     USERS       │
├─────────────────┤
│ • id (PK)       │
│ • email         │
│ • password_hash │
│ • name          │
│ • created_at    │
│ • updated_at    │
└────────┬────────┘
         │
         │ 1:N
         │
         ▼
┌─────────────────┐
│     NOTES       │
├─────────────────┤
│ • id (PK)       │
│ • user_id (FK)  │───────┐
│ • title         │       │
│ • content       │       │ N:M via note_tags
│ • is_pinned     │       │
│ • is_archived   │       │
│ • created_at    │       │
│ • updated_at    │       │
│ • deleted_at    │       │
└─────────────────┘       │
                          │
         ┌────────────────┴──────────────┐
         │                               │
         ▼                               ▼
┌──────────────────┐            ┌─────────────────┐
│   NOTE_TAGS      │            │      TAGS       │
├──────────────────┤            ├─────────────────┤
│ • note_id (FK)   │            │ • id (PK)       │
│ • tag_id (FK)    │            │ • user_id (FK)  │
│ • created_at     │            │ • name          │
│ (PK: note+tag)   │            │ • created_at    │
└──────────────────┘            └─────────────────┘
                                         ▲
                                         │
                                         │ 1:N
         ┌───────────────────────────────┘
         │
┌─────────────────┐
│     USERS       │
│ (same as above) │
└─────────────────┘
```

---

## Tables

### 1. users

Tabel untuk menyimpan informasi user.

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

**Columns:**

| Column        | Type         | Constraints      | Description              |
| ------------- | ------------ | ---------------- | ------------------------ |
| id            | UUID         | PRIMARY KEY      | User ID (auto-generated) |
| email         | VARCHAR(255) | UNIQUE, NOT NULL | User email (login)       |
| password_hash | VARCHAR(255) | NOT NULL         | Hashed password (bcrypt) |
| name          | VARCHAR(255) | NOT NULL         | User display name        |
| created_at    | TIMESTAMPTZ  | DEFAULT NOW      | Account creation time    |
| updated_at    | TIMESTAMPTZ  | DEFAULT NOW      | Last update time         |

**Indexes:**

- PRIMARY: `id`
- UNIQUE: `email`
- INDEX: `idx_users_email` on `email`

**Sample Data:**

```sql
INSERT INTO users (email, password_hash, name) VALUES
('demo@example.com', '$2a$10$...', 'Demo User');
```

---

### 2. notes

Tabel untuk menyimpan catatan user.

```sql
CREATE TABLE notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(500) NOT NULL,
    content TEXT,
    is_pinned BOOLEAN DEFAULT FALSE,
    is_archived BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);
```

**Columns:**

| Column      | Type         | Constraints              | Description                      |
| ----------- | ------------ | ------------------------ | -------------------------------- |
| id          | UUID         | PRIMARY KEY              | Note ID                          |
| user_id     | UUID         | FK → users(id), NOT NULL | Note owner                       |
| title       | VARCHAR(500) | NOT NULL                 | Note title                       |
| content     | TEXT         | NULL                     | Note content (rich text support) |
| is_pinned   | BOOLEAN      | DEFAULT FALSE            | Pin status                       |
| is_archived | BOOLEAN      | DEFAULT FALSE            | Archive status                   |
| created_at  | TIMESTAMPTZ  | DEFAULT NOW              | Creation time                    |
| updated_at  | TIMESTAMPTZ  | DEFAULT NOW              | Last update time                 |
| deleted_at  | TIMESTAMPTZ  | NULL                     | Soft delete timestamp            |

**Indexes:**

- PRIMARY: `id`
- INDEX: `idx_notes_user_id` on `user_id`
- INDEX: `idx_notes_created_at` on `created_at DESC`
- INDEX: `idx_notes_is_pinned` on `is_pinned`
- INDEX: `idx_notes_deleted_at` on `deleted_at`
- FULL-TEXT: `idx_notes_search` on `to_tsvector('indonesian', title || ' ' || COALESCE(content, ''))`

**Foreign Keys:**

- `user_id` → `users(id)` ON DELETE CASCADE

**Sample Data:**

```sql
INSERT INTO notes (user_id, title, content, is_pinned) VALUES
('user-uuid', 'My First Note', 'This is the content...', true);
```

---

### 3. tags

Tabel untuk menyimpan tags user.

```sql
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_user_tag UNIQUE (user_id, name)
);
```

**Columns:**

| Column     | Type         | Constraints              | Description   |
| ---------- | ------------ | ------------------------ | ------------- |
| id         | UUID         | PRIMARY KEY              | Tag ID        |
| user_id    | UUID         | FK → users(id), NOT NULL | Tag owner     |
| name       | VARCHAR(100) | NOT NULL                 | Tag name      |
| created_at | TIMESTAMPTZ  | DEFAULT NOW              | Creation time |

**Indexes:**

- PRIMARY: `id`
- UNIQUE: `(user_id, name)` - User tidak bisa punya duplicate tag
- INDEX: `idx_tags_user_id` on `user_id`
- INDEX: `idx_tags_name` on `name`

**Foreign Keys:**

- `user_id` → `users(id)` ON DELETE CASCADE

**Sample Data:**

```sql
INSERT INTO tags (user_id, name) VALUES
('user-uuid', 'work'),
('user-uuid', 'personal');
```

---

### 4. note_tags (Junction Table)

Tabel junction untuk many-to-many relationship antara notes dan tags.

```sql
CREATE TABLE note_tags (
    note_id UUID NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (note_id, tag_id)
);
```

**Columns:**

| Column     | Type        | Constraints        | Description                |
| ---------- | ----------- | ------------------ | -------------------------- |
| note_id    | UUID        | FK → notes(id), PK | Note reference             |
| tag_id     | UUID        | FK → tags(id), PK  | Tag reference              |
| created_at | TIMESTAMPTZ | DEFAULT NOW        | Relationship creation time |

**Indexes:**

- PRIMARY: `(note_id, tag_id)` - Composite primary key
- INDEX: `idx_note_tags_note_id` on `note_id`
- INDEX: `idx_note_tags_tag_id` on `tag_id`

**Foreign Keys:**

- `note_id` → `notes(id)` ON DELETE CASCADE
- `tag_id` → `tags(id)` ON DELETE CASCADE

**Sample Data:**

```sql
INSERT INTO note_tags (note_id, tag_id) VALUES
('note-uuid', 'tag-uuid');
```

---

## Relationships

### 1. Users ← Notes (One-to-Many)

- **Relationship**: One user can have many notes
- **Foreign Key**: `notes.user_id` → `users.id`
- **Cascade**: ON DELETE CASCADE (hapus user → hapus semua notes-nya)

```sql
SELECT u.name, COUNT(n.id) as note_count
FROM users u
LEFT JOIN notes n ON u.id = n.user_id
GROUP BY u.id;
```

---

### 2. Users ← Tags (One-to-Many)

- **Relationship**: One user can have many tags
- **Foreign Key**: `tags.user_id` → `users.id`
- **Cascade**: ON DELETE CASCADE
- **Constraint**: UNIQUE(user_id, name) - No duplicate tag names per user

```sql
SELECT u.name, STRING_AGG(t.name, ', ') as tags
FROM users u
LEFT JOIN tags t ON u.id = t.user_id
GROUP BY u.id;
```

---

### 3. Notes ↔ Tags (Many-to-Many)

- **Relationship**: One note can have many tags, one tag can be on many notes
- **Junction Table**: `note_tags`
- **Foreign Keys**:
  - `note_tags.note_id` → `notes.id`
  - `note_tags.tag_id` → `tags.id`
- **Cascade**: ON DELETE CASCADE (hapus note/tag → hapus relationship)

```sql
-- Get note dengan tags-nya
SELECT n.title, STRING_AGG(t.name, ', ') as tags
FROM notes n
LEFT JOIN note_tags nt ON n.id = nt.note_id
LEFT JOIN tags t ON nt.tag_id = t.id
GROUP BY n.id;

-- Get tag dengan note count
SELECT t.name, COUNT(nt.note_id) as note_count
FROM tags t
LEFT JOIN note_tags nt ON t.id = nt.tag_id
GROUP BY t.id;
```

---

## Indexes

### Purpose

Indexes dibuat untuk optimize query performance:

1. **User lookups** - Email login
2. **Note filtering** - By user, date, status
3. **Tag searching** - By name
4. **Full-text search** - Title & content search

### Index List

| Index Name              | Table     | Column(s)       | Type    | Purpose               |
| ----------------------- | --------- | --------------- | ------- | --------------------- |
| `users_pkey`            | users     | id              | PRIMARY | Primary key lookup    |
| `users_email_key`       | users     | email           | UNIQUE  | Login/duplicate check |
| `idx_users_email`       | users     | email           | BTREE   | Email search          |
| `notes_pkey`            | notes     | id              | PRIMARY | Primary key lookup    |
| `idx_notes_user_id`     | notes     | user_id         | BTREE   | Filter by user        |
| `idx_notes_created_at`  | notes     | created_at DESC | BTREE   | Sort by date          |
| `idx_notes_is_pinned`   | notes     | is_pinned       | BTREE   | Filter pinned         |
| `idx_notes_deleted_at`  | notes     | deleted_at      | BTREE   | Filter deleted        |
| `idx_notes_search`      | notes     | tsvector        | GIN     | Full-text search      |
| `tags_pkey`             | tags      | id              | PRIMARY | Primary key lookup    |
| `unique_user_tag`       | tags      | user_id, name   | UNIQUE  | Duplicate prevention  |
| `idx_tags_user_id`      | tags      | user_id         | BTREE   | Filter by user        |
| `idx_tags_name`         | tags      | name            | BTREE   | Sort/search by name   |
| `note_tags_pkey`        | note_tags | note_id, tag_id | PRIMARY | Composite key         |
| `idx_note_tags_note_id` | note_tags | note_id         | BTREE   | Join optimization     |
| `idx_note_tags_tag_id`  | note_tags | tag_id          | BTREE   | Join optimization     |

### Performance Impact

- ✅ Email lookup: O(log n) via UNIQUE index
- ✅ User's notes: O(log n) via user_id index
- ✅ Pinned notes: Filtered efficiently
- ✅ Full-text search: Fast via GIN index
- ✅ Tag joins: Optimized with junction indexes

---

## Triggers

### update_updated_at_column()

Auto-update `updated_at` timestamp saat record di-update.

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';
```

**Applied to:**

1. **users** table

```sql
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
```

2. **notes** table

```sql
CREATE TRIGGER update_notes_updated_at
    BEFORE UPDATE ON notes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
```

**Usage:**

```sql
-- updated_at akan otomatis di-set ke CURRENT_TIMESTAMP
UPDATE notes SET title = 'New Title' WHERE id = 'uuid';
```

---

## Views

### active_notes

View untuk notes yang tidak di-delete (exclude soft deleted).

```sql
CREATE OR REPLACE VIEW active_notes AS
SELECT
    n.*,
    u.name as user_name,
    u.email as user_email,
    ARRAY_AGG(t.name) FILTER (WHERE t.name IS NOT NULL) as tags
FROM notes n
JOIN users u ON n.user_id = u.id
LEFT JOIN note_tags nt ON n.id = nt.note_id
LEFT JOIN tags t ON nt.tag_id = t.id
WHERE n.deleted_at IS NULL
GROUP BY n.id, u.name, u.email;
```

**Usage:**

```sql
-- Get all active notes dengan user info dan tags
SELECT * FROM active_notes WHERE is_pinned = true;

-- Get active notes untuk specific user
SELECT * FROM active_notes WHERE user_email = 'demo@example.com';
```

**Columns:**

- All columns dari `notes`
- `user_name` - Joined dari users
- `user_email` - Joined dari users
- `tags` - Array of tag names

---

## Design Decisions

### 1. UUID vs Auto-increment ID

**Chosen: UUID**

**Pros:**

- ✅ Globally unique (good for distributed systems)
- ✅ Non-sequential (security: harder to guess)
- ✅ Can generate on client-side
- ✅ Merge-friendly (no ID conflicts)

**Cons:**

- ❌ Larger storage (16 bytes vs 4 bytes)
- ❌ Slower joins (but negligible dengan proper indexes)

**Conclusion:** UUID lebih baik untuk modern web apps.

---

### 2. Soft Delete vs Hard Delete

**Chosen: Soft Delete**

**Pros:**

- ✅ **Recovery capability** - Users can recover deleted notes
- ✅ Data retention untuk audit
- ✅ Undo functionality
- ✅ Better UX

**Cons:**

- ❌ Query complexity (must add `WHERE deleted_at IS NULL`)
- ❌ Storage overhead

**Implementation:**

```sql
-- Soft delete
UPDATE notes SET deleted_at = CURRENT_TIMESTAMP WHERE id = 'uuid';

-- Recover
UPDATE notes SET deleted_at = NULL WHERE id = 'uuid';

-- Hard delete (cleanup old deleted notes)
DELETE FROM notes WHERE deleted_at < CURRENT_TIMESTAMP - INTERVAL '30 days';
```

---

### 3. Timestamps WITH TIME ZONE

**Chosen: TIMESTAMP WITH TIME ZONE**

**Pros:**

- ✅ Timezone-aware (important untuk global apps)
- ✅ Automatic conversion
- ✅ Daylight saving handling

**Example:**

```sql
-- Stored in UTC internally
INSERT INTO notes (..., created_at) VALUES (..., '2026-01-02 15:00:00+07');

-- Retrieved as UTC atau bisa convert ke timezone lain
SELECT created_at AT TIME ZONE 'Asia/Jakarta' FROM notes;
```

---

### 4. Many-to-Many via Junction Table

**Chosen: Junction table `note_tags`**

**Why not store tags as array?**

- ❌ Hard to query individual tags
- ❌ No referential integrity
- ❌ Difficult to get tag statistics

**Junction table benefits:**

- ✅ Proper foreign key constraints
- ✅ Easy to query (`JOIN`)
- ✅ Tag statistics via `COUNT()`
- ✅ Cascade delete handling

---

### 5. Full-Text Search Index

**Index type: GIN (Generalized Inverted Index)**

**Why GIN instead of BTREE?**

- ✅ Optimized untuk full-text search
- ✅ Support `tsvector` dan `tsquery`
- ✅ Fast search pada large text

**Usage:**

```sql
-- Search di title dan content
SELECT * FROM notes
WHERE to_tsvector('indonesian', title || ' ' || COALESCE(content, ''))
      @@ plainto_tsquery('indonesian', 'javascript');
```

**Language: Indonesian**

- Stemming untuk bahasa Indonesia
- Stop words handling
- Better relevance ranking

---

### 6. Unique Constraint: (user_id, name) on tags

**Why composite unique constraint?**

- ✅ Prevent duplicate tag names per user
- ✅ Allow same tag name for different users
- ✅ Better UX (no "tag already exists" across users)

**Example:**

```sql
-- User A: OK
INSERT INTO tags (user_id, name) VALUES ('user-a-uuid', 'work');

-- User A: ERROR (duplicate)
INSERT INTO tags (user_id, name) VALUES ('user-a-uuid', 'work');

-- User B: OK (different user)
INSERT INTO tags (user_id, name) VALUES ('user-b-uuid', 'work');
```

---

## Performance Considerations

### Query Optimization

1. **Use indexes properly**

   - Always filter by indexed columns
   - Use `EXPLAIN ANALYZE` untuk check query plan

2. **Limit results**

   - Always use pagination (`LIMIT` dan `OFFSET`)
   - Default limit: 10-20 items

3. **Avoid N+1 queries**

   - Use `JOIN` atau subquery
   - Aggregate tags dengan `ARRAY_AGG`

4. **Connection pooling**
   - Use `pg.Pool` (sudah implemented di `db.js`)
   - Max connections: 20

---

## Security

### Best Practices Implemented

1. **Password Storage**

   - ✅ Never store plain text passwords
   - ✅ Use bcrypt with salt rounds: 10
   - ✅ Hash on server-side only

2. **SQL Injection Prevention**

   - ✅ Always use parameterized queries
   - ✅ Never concatenate user input to SQL
   - ✅ Use `pg` library's built-in sanitization

3. **Access Control**
   - ✅ All queries filtered by `user_id`
   - ✅ No cross-user data access
   - ✅ JWT token validation

**Example (Safe Query):**

```javascript
// ✅ SAFE - Parameterized
await query("SELECT * FROM notes WHERE user_id = $1", [userId]);

// ❌ UNSAFE - String concatenation
await query(`SELECT * FROM notes WHERE user_id = '${userId}'`);
```

---

## Maintenance

### Regular Maintenance Tasks

1. **Vacuum** (Reclaim storage):

```sql
VACUUM ANALYZE notes;
VACUUM ANALYZE tags;
```

2. **Reindex** (Rebuild indexes):

```sql
REINDEX TABLE notes;
REINDEX TABLE tags;
```

3. **Cleanup old deleted notes** (Optional):

```sql
DELETE FROM notes
WHERE deleted_at < CURRENT_TIMESTAMP - INTERVAL '90 days';
```

4. **Check database size**:

```sql
SELECT
    pg_size_pretty(pg_database_size(current_database())) as database_size;
```

---

## Backup & Restore

### Backup

```bash
# Full backup
pg_dump -U postgres personal_notes > backup.sql

# Backup specific tables
pg_dump -U postgres -t users -t notes personal_notes > backup.sql

# Backup data only (no schema)
pg_dump -U postgres --data-only personal_notes > data.sql
```

### Restore

```bash
# Restore full backup
psql -U postgres -d personal_notes < backup.sql

# Restore to new database
createdb personal_notes_restore
psql -U postgres -d personal_notes_restore < backup.sql
```

---

## Migration Guide

### Adding New Column

```sql
-- Add column
ALTER TABLE notes ADD COLUMN favorite BOOLEAN DEFAULT FALSE;

-- Add index
CREATE INDEX idx_notes_favorite ON notes(favorite);

-- Backfill data (if needed)
UPDATE notes SET favorite = false WHERE favorite IS NULL;
```

### Changing Column Type

```sql
-- Change column type
ALTER TABLE notes ALTER COLUMN title TYPE VARCHAR(1000);

-- Rebuild index
REINDEX INDEX idx_notes_search;
```

---

## Useful Queries

### Get database statistics

```sql
SELECT
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### Get active connections

```sql
SELECT * FROM pg_stat_activity WHERE datname = 'personal_notes';
```

### Get index usage

```sql
SELECT
    schemaname,
    tablename,
    indexname,
    idx_scan,
    pg_size_pretty(pg_relation_size(indexrelid)) AS size
FROM pg_stat_user_indexes
ORDER BY idx_scan DESC;
```

---

<div align="center">

**Created with ❤️ by Abdul Kharis**

MIT License © 2026

</div>
