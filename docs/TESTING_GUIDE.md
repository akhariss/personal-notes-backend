# 🧪 Testing Guide - Personal Notes Backend

Panduan lengkap untuk API testing automation menggunakan **Jest** dan **Supertest**.

---

## 📋 Daftar Isi

1. [Overview](#overview)
2. [Setup](#setup)
3. [Running Tests](#running-tests)
4. [Test Structure](#test-structure)
5. [Test Categories](#test-categories)
6. [Writing Tests](#writing-tests)
7. [Best Practices](#best-practices)

---

## Overview

### Testing Stack

- **Framework**: Jest 29.7.0
- **HTTP Testing**: Supertest 6.3.3
- **Test Database**: Same as development (dengan cleanup)
- **Coverage Tool**: Jest built-in

### Test Philosophy

✅ **Integration Testing** - Test complete API flows  
✅ **Real Database** - No mocking, test terhadap actual PostgreSQL  
✅ **Automatic Cleanup** - BeforeEach/AfterAll hooks  
✅ **Fast Execution** - Sequential running untuk avoid conflicts

### Test Statistics

| Category          | Count   | Description              |
| ----------------- | ------- | ------------------------ |
| 🏥 Health Check   | 2       | Server & database status |
| 🔐 Authentication | 12      | Register, login, profile |
| 📝 Notes CRUD     | 15      | Full CRUD + pin/archive  |
| 🏷 Tags            | 8       | CRUD + relationships     |
| 📤 Export         | 2       | CSV & JSON export        |
| **Total**         | **39+** | **Complete coverage**    |

---

## Setup

### Install Dependencies

```bash
npm install --save-dev jest supertest
```

### Configuration Files

**tests/jest.config.js**:

```javascript
module.exports = {
  testEnvironment: "node",
  coverageDirectory: "coverage",
  testMatch: ["**/tests/**/*.test.js"],
  verbose: true,
  forceExit: true,
  testTimeout: 10000,
};
```

**tests/setup.js** - Test utilities:

- `createTestUser()` - Create user dengan token
- `cleanupTestData()` - Clean database
- `createTestNote()` - Create test note
- `createTestTag()` - Create test tag

---

## Running Tests

### All Tests (39+ tests)

```bash
npm test
```

**Output:**

```
 PASS  tests/api.test.js
  Health Check
    ✓ GET /api/health - should return healthy status (45ms)
    ✓ GET /api/health - should have timestamp (12ms)
  Authentication
    POST /api/auth/register
      ✓ should register new user successfully (123ms)
      ✓ should fail with invalid email (67ms)
      ...
  Notes Management
    POST /api/notes
      ✓ should create note successfully (89ms)
      ...

Test Suites: 1 passed, 1 total
Tests:       39 passed, 39 total
Snapshots:   0 total
Time:        5.678s
```

---

### With Coverage Report

```bash
npm run test:coverage
```

**Output:**

```
--------------------|---------|----------|---------|---------|
File                | % Stmts | % Branch | % Funcs | % Lines |
--------------------|---------|----------|---------|---------|
All files           |   85.23 |    78.45 |   92.15 |   86.34 |
 controllers/       |   92.45 |    85.23 |   95.67 |   93.12 |
 services/          |   88.34 |    82.15 |   91.23 |   89.45 |
 middleware/        |   78.23 |    65.45 |   85.34 |   79.12 |
 routes/            |   95.67 |    90.23 |   98.45 |   96.23 |
--------------------|---------|----------|---------|---------|
```

**Coverage files generated:**

- `coverage/lcov-report/index.html` - HTML report
- `coverage/lcov.info` - LCOV format (untuk CI/CD)

---

### Watch Mode

```bash
npm run test:watch
```

Auto-rerun tests saat file berubah. Berguna untuk TDD (Test-Driven Development).

---

### Quick Test (Health & Auth only)

```bash
npm run test:quick
```

Hanya run health check dan authentication tests (~2 seconds).

---

## Test Structure

### File Organization

```
tests/
├── api.test.js         # Main test suite (39+ tests)
├── jest.config.js      # Jest configuration
├── setup.js            # Test utilities
└── run-tests.js        # Custom test runner
```

### Test File Structure

```javascript
// 1. Imports
const request = require("supertest");
const app = require("../src/app");
const { createTestUser, cleanupTestData } = require("./setup");

// 2. Setup/Teardown
beforeAll(async () => {
  await cleanupTestData();
});

afterAll(async () => {
  await cleanupTestData();
  await pool.end();
});

// 3. Test Suites
describe("Feature Name", () => {
  beforeEach(async () => {
    // Cleanup before each test
  });

  describe("Specific Endpoint", () => {
    test("should do something", async () => {
      // Arrange
      const { user, token } = await createTestUser();

      // Act
      const response = await request(app)
        .get("/api/endpoint")
        .set("Authorization", `Bearer ${token}`);

      // Assert
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});
```

---

## Test Categories

### 1. Health Check Tests (2 tests)

```javascript
describe("Health Check", () => {
  test("GET /api/health - should return healthy status", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe("healthy");
    expect(response.body.data.database).toBe("connected");
  });

  test("GET /api/health - should have timestamp", async () => {
    const response = await request(app).get("/api/health");

    expect(response.body.data).toHaveProperty("timestamp");
    expect(new Date(response.body.data.timestamp)).toBeInstanceOf(Date);
  });
});
```

---

### 2. Authentication Tests (12 tests)

**Categories:**

- ✅ Register (4 tests) - Success, validation, duplicates
- ✅ Login (3 tests) - Success, wrong password, non-existent
- ✅ Profile (3 tests) - Get, update, unauthorized
- ✅ Password (2 tests) - Change success, wrong current password

**Example:**

```javascript
describe("POST /api/auth/register", () => {
  test("should register new user successfully", async () => {
    const response = await request(app).post("/api/auth/register").send({
      email: "newuser@example.com",
      password: "password123",
      name: "New User",
    });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user).toHaveProperty("id");
    expect(response.body.data).toHaveProperty("token");
  });

  test("should fail with duplicate email", async () => {
    await createTestUser("duplicate@example.com");

    const response = await request(app).post("/api/auth/register").send({
      email: "duplicate@example.com",
      password: "password123",
      name: "Duplicate User",
    });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });
});
```

---

### 3. Notes CRUD Tests (15 tests)

**Categories:**

- ✅ Create (3 tests) - Success, validation, without content
- ✅ List (3 tests) - Get all, pagination, filtering
- ✅ Get by ID (3 tests) - Success, invalid ID, not found
- ✅ Update (2 tests) - Success, tags update
- ✅ Delete (1 test) - Soft delete
- ✅ Search (2 tests) - By title, by content
- ✅ Pin/Archive (2 tests) - Toggle pin, toggle archive

**Example:**

```javascript
describe("POST /api/notes", () => {
  test("should create note with tags", async () => {
    const { token } = await createTestUser();

    const response = await request(app)
      .post("/api/notes")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Test Note",
        content: "Content here",
        tags: ["work", "important"],
      });

    expect(response.status).toBe(201);
    expect(response.body.data.title).toBe("Test Note");
    expect(response.body.data.tags).toHaveLength(2);
  });
});

describe("GET /api/notes/search", () => {
  test("should search notes by content", async () => {
    const { user, token } = await createTestUser();
    await createTestNote(user.id, "Note 1", "Content about React");

    const response = await request(app)
      .get("/api/notes/search?q=React")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
  });
});
```

---

### 4. Tags Tests (8 tests)

**Categories:**

- ✅ Create (2 tests) - Success, duplicate check
- ✅ List (1 test) - Get all with count
- ✅ Update (1 test) - Change name
- ✅ Delete (1 test) - Remove tag
- ✅ Get notes by tag (1 test) - Filter
- ✅ Statistics (1 test) - Usage stats
- ✅ Validation (1 test) - Required name

**Example:**

```javascript
describe("Tags Management", () => {
  test("POST /api/tags - should create tag", async () => {
    const { token } = await createTestUser();

    const response = await request(app)
      .post("/api/tags")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "work" });

    expect(response.status).toBe(201);
    expect(response.body.data.name).toBe("work");
  });

  test("GET /api/tags - should get all tags with count", async () => {
    const { user, token } = await createTestUser();
    await createTestTag(user.id, "Tag1");
    await createTestTag(user.id, "Tag2");

    const response = await request(app)
      .get("/api/tags")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.data[0]).toHaveProperty("note_count");
  });
});
```

---

### 5. Export Tests (2 tests)

```javascript
describe("Export Functionality", () => {
  test("GET /api/export/notes/csv - should export to CSV", async () => {
    const { user, token } = await createTestUser();
    await createTestNote(user.id, "Export Note");

    const response = await request(app)
      .get("/api/export/notes/csv")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toContain("csv");
  });

  test("GET /api/export/backup/json - should export backup", async () => {
    const { user, token } = await createTestUser();
    await createTestNote(user.id);

    const response = await request(app)
      .get("/api/export/backup/json")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
  });
});
```

---

## Writing Tests

### AAA Pattern (Arrange-Act-Assert)

```javascript
test("should create note successfully", async () => {
  // Arrange - Setup test data
  const { user, token } = await createTestUser();
  const noteData = {
    title: "Test Note",
    content: "Test content",
  };

  // Act - Execute the action
  const response = await request(app)
    .post("/api/notes")
    .set("Authorization", `Bearer ${token}`)
    .send(noteData);

  // Assert - Verify results
  expect(response.status).toBe(201);
  expect(response.body.success).toBe(true);
  expect(response.body.data.title).toBe(noteData.title);
});
```

---

### Test Helpers

**Create Test User:**

```javascript
const { user, token, password } = await createTestUser(
  "test@example.com", // email
  "password123", // password
  "Test User" // name
);
```

**Create Test Note:**

```javascript
const note = await createTestNote(
  user.id, // user_id
  "Note Title", // title
  "Note content" // content
);
```

**Create Test Tag:**

```javascript
const tag = await createTestTag(
  user.id, // user_id
  "work" // name
);
```

**Cleanup:**

```javascript
await cleanupTestData(); // Delete all test data
```

---

## Best Practices

### 1. Isolate Tests

```javascript
// ✅ GOOD - Each test is independent
describe('Notes', () => {
  beforeEach(async () => {
    await cleanupTestData();
    ({ user, token } = await createTestUser());
  });

  test('create note', async () => { /* ... */ });
  test('update note', async () => { /* ... */ });
});

// ❌ BAD - Tests depend on each other
test('create note', async () => {
  noteId = ...
});
test('update same note', async () => {
  // Uses noteId from previous test
});
```

---

### 2. Cleanup Properly

```javascript
// ✅ GOOD - Cleanup before AND after
beforeAll(async () => {
  await cleanupTestData();
});

afterAll(async () => {
  await cleanupTestData();
  await pool.end(); // Close connection pool
});
```

---

### 3. Use Descriptive Names

```javascript
// ✅ GOOD
test("should return 401 when token is expired", async () => {});

// ❌ BAD
test("auth test", async () => {});
```

---

### 4. Test Error Cases

```javascript
// Test success case
test("should create note successfully", async () => {
  /* ... */
});

// Test validation errors
test("should fail without title", async () => {
  /* ... */
});

// Test authorization
test("should fail without token", async () => {
  /* ... */
});

// Test not found
test("should return 404 for non-existent note", async () => {
  /* ... */
});
```

---

### 5. Use Matchers Correctly

```javascript
// ✅ Specific matchers
expect(response.status).toBe(200);
expect(response.body).toHaveProperty("data");
expect(array).toHaveLength(5);
expect(string).toContain("hello");

// ❌ Loose matchers
expect(response.status).toBeTruthy(); // Too vague
```

---

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: personal_notes
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v2

      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: "18"

      - name: Install dependencies
        run: npm install

      - name: Run tests
        run: npm run test:coverage
        env:
          DB_HOST: localhost
          DB_PORT: 5432
          DB_NAME: personal_notes
          DB_USER: postgres
          DB_PASSWORD: postgres
          JWT_SECRET: test-secret

      - name: Upload coverage
        uses: codecov/codecov-action@v2
```

---

## Troubleshooting

### Tests Hanging

**Problem:** Tests tidak selesai

**Solution:**

```javascript
// Add timeout
jest.setTimeout(10000);

// Ensure pool closes
afterAll(async () => {
  await pool.end();
});
```

---

### Database Errors

**Problem:** Connection refused

**Solution:**

```bash
# Check PostgreSQL running
pg_isready -h localhost -p 5432

# Check .env configuration
cat .env | grep DB_
```

---

### Port Already in Use

**Problem:** EADDRINUSE

**Solution:**

```bash
# Kill process on port 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac:
lsof -ti:3000 | xargs kill
```

---

## Summary

✅ **39+ automated tests** covering all endpoints  
✅ **Integration testing** dengan real database  
✅ **Fast execution** (~5-6 seconds total)  
✅ **High coverage** (>80% code coverage)  
✅ **Easy to extend** dengan test helpers  
✅ **CI/CD ready** untuk automation

**Next Steps:**

1. Run `npm test` untuk melihat semua tests passing
2. Run `npm run test:coverage` untuk check coverage
3. Add more tests saat menambah features baru

---

<div align="center">

**Created with ❤️ by Abdul Kharis**

MIT License © 2026

</div>
