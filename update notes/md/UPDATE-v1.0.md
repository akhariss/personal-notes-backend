# 📋 Personal Notes Backend - Development Plan v1.0

**Project**: Personal Notes Backend API  
**Version**: 1.0.0  
**Status**: Planning & Implementation  
**Date**: Januari 2026

---

## 🎯 Project Overview

Backend API lengkap untuk aplikasi catatan pribadi yang aman, scalable, dan siap digunakan untuk web, mobile, dan desktop applications.

### Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.18
- **Database**: PostgreSQL 15+
- **Authentication**: JWT (JSON Web Tokens)
- **Testing**: Jest + Supertest
- **Documentation**: Markdown + OpenAPI-style

---

## 📊 Development Milestones

### Phase 1: Foundation ✅

#### 1.1 Project Setup ✅

- [x] Initialize npm project
- [x] Install core dependencies
  - express, pg, bcryptjs, jsonwebtoken
  - cors, helmet, morgan, dotenv
  - express-validator, csv-writer, uuid
- [x] Setup development dependencies
  - jest, supertest, nodemon
- [x] Create .env.example template
- [x] Create .gitignore
- [x] Setup project structure (MVC pattern)

#### 1.2 Documentation Foundation ✅

- [x] Create README.md dengan project overview
- [x] Create LICENSE (MIT)
- [x] Create CHANGELOG.md
- [x] Create COMMIT_GUIDE.md
- [x] Create how to run.md

---

### Phase 2: Database Design 📝

#### 2.1 Schema Design

- [ ] Design users table
  - id, email, password_hash, name
  - created_at, updated_at
  - Unique constraint pada email
- [ ] Design notes table
  - id, user_id, title, content
  - is_pinned, is_archived
  - created_at, updated_at, deleted_at (soft delete)
  - Foreign key ke users
  - Index pada user_id, created_at
- [ ] Design tags table
  - id, user_id, name
  - created_at
  - Unique constraint pada (user_id, name)
- [ ] Design note_tags junction table
  - note_id, tag_id, created_at
  - Composite primary key
  - Foreign keys ke notes dan tags

#### 2.2 Database Objects

- [ ] Create triggers
  - auto update updated_at timestamp
  - validate soft delete constraints
- [ ] Create views
  - active_notes (exclude deleted)
  - pinned_notes (untuk quick access)
- [ ] Create indexes for performance
  - notes: user_id, created_at, is_pinned
  - tags: user_id, name
  - Full-text search index untuk title dan content

#### 2.3 Database Files

- [ ] `src/config/db.js` - Connection pool & query helpers
- [ ] `src/config/schema.sql` - Complete schema
- [ ] `src/config/seed.js` - Demo data seeder

---

### Phase 3: Authentication System 📝

#### 3.1 Core Authentication

- [ ] POST `/api/auth/register`
  - Email validation (format & uniqueness)
  - Password validation (min 6 characters)
  - Hash password with bcrypt (saltRounds: 10)
  - Return user data (exclude password)
- [ ] POST `/api/auth/login`
  - Verify email exists
  - Compare password dengan hash
  - Generate JWT token (7 days expiry)
  - Return token + user data

#### 3.2 Protected Routes & Profile

- [ ] Middleware: `auth.js`
  - Verify JWT token
  - Attach user data ke req.user
  - Handle expired/invalid tokens
- [ ] GET `/api/auth/profile`
  - Return current user profile
- [ ] PUT `/api/auth/profile`
  - Update name, email
  - Validate new email uniqueness
- [ ] PUT `/api/auth/password`
  - Verify old password
  - Hash dan update new password

#### 3.3 Files

- [ ] `src/routes/auth.js`
- [ ] `src/controllers/authController.js`
- [ ] `src/services/authService.js`
- [ ] `src/middleware/auth.js`

---

### Phase 4: Notes Management 📝

#### 4.1 CRUD Operations

- [ ] POST `/api/notes`
  - Create note dengan title & content
  - Auto-attach tags if provided
  - Return created note dengan tags
- [ ] GET `/api/notes`
  - List all user notes (exclude deleted)
  - Pagination (limit, offset)
  - Sort by: created_at DESC, title ASC, pinned first
  - Filter by: is_archived, is_pinned, tag_id
  - Include tags dalam response
- [ ] GET `/api/notes/:id`
  - Get single note by ID
  - Verify ownership
  - Include tags
  - Return 404 if not found or deleted
- [ ] PUT `/api/notes/:id`
  - Update title, content, tags
  - Auto-update updated_at
  - Return updated note
- [ ] DELETE `/api/notes/:id`
  - Soft delete (set deleted_at)
  - Remove dari pinned/archived jika aktif
  - Return success message

#### 4.2 Advanced Features

- [ ] GET `/api/notes/search`
  - Query param: `q` (search term)
  - Search di title dan content (case-insensitive)
  - Full-text search dengan PostgreSQL
  - Return hasil dengan relevance score
- [ ] PATCH `/api/notes/:id/pin`
  - Toggle is_pinned status
  - If pinned, set is_archived = false
  - Return updated note
- [ ] PATCH `/api/notes/:id/archive`
  - Toggle is_archived status
  - If archived, set is_pinned = false
  - Return updated note

#### 4.3 Files

- [ ] `src/routes/note.js`
- [ ] `src/controllers/noteController.js`
- [ ] `src/services/noteService.js`
- [ ] `src/middleware/validators.js` (note validation)

---

### Phase 5: Tag System 📝

#### 5.1 Tag Management

- [ ] POST `/api/tags`
  - Create new tag
  - Validate uniqueness per user
  - Return created tag
- [ ] GET `/api/tags`
  - List all user tags
  - Include note count per tag
  - Sort by name ASC
- [ ] PUT `/api/tags/:id`
  - Update tag name
  - Verify uniqueness
  - Return updated tag
- [ ] DELETE `/api/tags/:id`
  - Delete tag
  - Remove from note_tags
  - Return success message

#### 5.2 Tag Relations

- [ ] POST `/api/notes/:noteId/tags`
  - Attach tags to note
  - Accept array of tag IDs
  - Prevent duplicates
- [ ] DELETE `/api/notes/:noteId/tags/:tagId`
  - Remove tag from note
- [ ] GET `/api/tags/:id/notes`
  - Get all notes with specific tag
  - Pagination support

#### 5.3 Statistics

- [ ] GET `/api/tags/stats`
  - Tag usage statistics
  - Most used tags
  - Tags dengan note count

#### 5.4 Files

- [ ] `src/routes/tag.js`
- [ ] `src/controllers/tagController.js`
- [ ] `src/services/tagService.js`

---

### Phase 6: Export Functionality 📝

#### 6.1 CSV Export

- [ ] GET `/api/export/notes/csv`
  - Export notes to CSV format
  - Columns: title, content, tags, pinned, archived, created_at
  - Query params: date range, include_archived
  - Stream untuk large datasets
- [ ] GET `/api/export/tags/csv`
  - Export tags to CSV
  - Columns: name, note_count, created_at

#### 6.2 JSON Backup

- [ ] GET `/api/export/backup/json`
  - Export all user data
  - Include: notes (with tags), tags
  - Formatted JSON
  - Can be used for import/restore

#### 6.3 Files

- [ ] `src/routes/export.js`
- [ ] `src/controllers/exportController.js`
- [ ] `src/services/exportService.js`

---

### Phase 7: Testing 📝

#### 7.1 Test Setup

- [ ] `tests/jest.config.js` - Jest configuration
- [ ] `tests/setup.js` - Test utilities & helpers
- [ ] `tests/run-tests.js` - Custom test runner

#### 7.2 Test Suites

- [ ] Health Check Tests (2 tests)
  - Server responds
  - Database connection
- [ ] Authentication Tests (12 tests)
  - Register success/failure
  - Login success/failure
  - Token validation
  - Profile CRUD
  - Password change
- [ ] Notes CRUD Tests (15 tests)
  - Create note
  - List notes dengan pagination
  - Get single note
  - Update note
  - Delete note (soft)
  - Pin/unpin
  - Archive/unarchive
  - Search functionality
- [ ] Tags Tests (8 tests)
  - Create tag
  - List tags
  - Update tag
  - Delete tag
  - Attach/detach from notes
  - Tag statistics
- [ ] Export Tests (2 tests)
  - CSV export
  - JSON backup

#### 7.3 Coverage

- [ ] Achieve >80% code coverage
- [ ] Generate coverage reports
- [ ] Document testing workflow

---

### Phase 8: Documentation 📝

#### 8.1 API Documentation

- [ ] `docs/API_DOCS.md`
  - Complete endpoint reference
  - Request/response examples
  - Error codes
  - Authentication flow
  - Pagination guide

#### 8.2 Database Documentation

- [ ] `docs/DATABASE.md`
  - Schema diagram (ERD)
  - Table descriptions
  - Relationships
  - Indexes
  - Triggers & views
  - Design decisions

#### 8.3 Guides

- [ ] `docs/LEARNING_GUIDE.md` (Bahasa Indonesia)
  - Penjelasan arsitektur
  - Konsep-konsep backend
  - Code walkthrough
  - Best practices
- [ ] `docs/TESTING_GUIDE.md`
  - How to run tests
  - Writing new tests
  - CI/CD integration
  - Coverage reports

#### 8.4 Postman Collection

- [ ] `docs/POSTMAN.json`
  - All endpoints
  - Pre-request scripts
  - Tests
  - Environment variables
  - Collections organization

---

### Phase 9: Polish & Optimization 📝

#### 9.1 Error Handling

- [ ] Centralized error handler middleware
- [ ] Custom error classes
- [ ] PostgreSQL error mapping
- [ ] Validation error formatting
- [ ] JWT error handling
- [ ] Meaningful error messages

#### 9.2 Logging

- [ ] Request logging (Morgan)
- [ ] Colored console output
- [ ] Optional file logging
- [ ] Query logging (development only)
- [ ] Error logging

#### 9.3 Security

- [ ] Helmet.js - Security headers
- [ ] CORS configuration
- [ ] Rate limiting (optional)
- [ ] SQL injection prevention
- [ ] XSS protection
- [ ] Input sanitization

#### 9.4 Performance

- [ ] Database query optimization
- [ ] Proper indexing
- [ ] Connection pooling
- [ ] Caching strategy (optional)

---

## 📁 Final File Structure

```
personal-notes-backend/
├── package.json
├── server.js
├── .env.example
├── .gitignore
├── LICENSE
├── README.md
├── CHANGELOG.md
├── COMMIT_GUIDE.md
├── how to run.md
│
├── src/
│   ├── app.js
│   ├── config/
│   │   ├── db.js
│   │   ├── schema.sql
│   │   └── seed.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   ├── logger.js
│   │   └── validators.js
│   ├── routes/
│   │   ├── health.js
│   │   ├── auth.js
│   │   ├── note.js
│   │   ├── tag.js
│   │   └── export.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── noteController.js
│   │   ├── tagController.js
│   │   └── exportController.js
│   └── services/
│       ├── authService.js
│       ├── noteService.js
│       ├── tagService.js
│       └── exportService.js
│
├── docs/
│   ├── API_DOCS.md
│   ├── DATABASE.md
│   ├── LEARNING_GUIDE.md
│   ├── TESTING_GUIDE.md
│   └── POSTMAN.json
│
└── tests/
    ├── api.test.js
    ├── jest.config.js
    ├── setup.js
    └── run-tests.js
```

---

## 🎯 Success Criteria

### Functionality

- ✅ All CRUD operations working
- ✅ Authentication & authorization secure
- ✅ Search functionality accurate
- ✅ Export working correctly
- ✅ Soft delete implemented

### Code Quality

- ✅ Clean, readable code
- ✅ Proper separation of concerns (MVC)
- ✅ Error handling comprehensive
- ✅ Input validation thorough
- ✅ Code comments where needed

### Testing

- ✅ 40+ test cases passing
- ✅ >80% code coverage
- ✅ Edge cases covered
- ✅ Error scenarios tested

### Documentation

- ✅ API fully documented
- ✅ Database schema documented
- ✅ Setup instructions clear
- ✅ Learning guide complete
- ✅ Postman collection ready

---

## 📝 Next Steps

1. Complete database schema implementation
2. Implement authentication system
3. Build notes CRUD operations
4. Implement tag system
5. Add export functionality
6. Write comprehensive tests
7. Complete all documentation
8. Prepare for deployment

---

**Happy Coding! 🚀**
