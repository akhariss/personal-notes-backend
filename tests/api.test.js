/**
 * ====================================================
 * API TEST SUITE
 * ====================================================
 * Comprehensive API testing untuk Personal Notes Backend.
 * 
 * Test Categories:
 * 1. Health Check (2 tests)
 * 2. Authentication (12 tests)
 * 3. Notes CRUD (15 tests)
 * 4. Tags (8 tests)
 * 5. Export (2 tests)
 * 
 * Total: 39+ test cases
 */

require('dotenv').config();
const request = require('supertest');
const app = require('../src/app');
const { pool } = require('../src/config/db');
const {
  createTestUser,
  cleanupTestData,
  createTestNote,
  createTestTag
} = require('./setup');

// Cleanup before and after all tests
beforeAll(async () => {
  await cleanupTestData();
});

afterAll(async () => {
  await cleanupTestData();
  await pool.end();
});

// ====================================================
// 1. HEALTH CHECK TESTS
// ====================================================
describe('Health Check', () => {
  test('GET /api/health - should return healthy status', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe('healthy');
    expect(response.body.data.database).toBe('connected');
    expect(response.body.data).toHaveProperty('uptime');
  });

  test('GET /api/health - should have timestamp', async () => {
    const response = await request(app).get('/api/health');

    expect(response.body.data).toHaveProperty('timestamp');
    expect(new Date(response.body.data.timestamp)).toBeInstanceOf(Date);
  });
});

// ====================================================
// 2. AUTHENTICATION TESTS
// ====================================================
describe('Authentication', () => {
  beforeEach(async () => {
    await cleanupTestData();
  });

  // Register Tests
  describe('POST /api/auth/register', () => {
    test('should register new user successfully', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'newuser@example.com',
          password: 'password123',
          name: 'New User'
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toHaveProperty('id');
      expect(response.body.data.user.email).toBe('newuser@example.com');
      expect(response.body.data).toHaveProperty('token');
    });

    test('should fail with invalid email', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'invalid-email',
          password: 'password123',
          name: 'Test User'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should fail with short password', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          password: '123',
          name: 'Test User'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should fail with duplicate email', async () => {
      await createTestUser('duplicate@example.com');

      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'duplicate@example.com',
          password: 'password123',
          name: 'Duplicate User'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  // Login Tests
  describe('POST /api/auth/login', () => {
    test('should login successfully with correct credentials', async () => {
      await createTestUser('login@example.com', 'password123');

      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'login@example.com',
          password: 'password123'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('token');
    });

    test('should fail with wrong password', async () => {
      await createTestUser('user@example.com', 'correctpassword');

      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'user@example.com',
          password: 'wrongpassword'
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test('should fail with non-existent email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123'
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  // Profile Tests
  describe('GET /api/auth/profile', () => {
    test('should get profile with valid token', async () => {
      const { user, token } = await createTestUser();

      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(user.id);
      expect(response.body.data.email).toBe(user.email);
    });

    test('should fail without token', async () => {
      const response = await request(app).get('/api/auth/profile');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test('should fail with invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  // Update Profile Tests
  describe('PUT /api/auth/profile', () => {
    test('should update profile successfully', async () => {
      const { token } = await createTestUser();

      const response = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Updated Name'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Updated Name');
    });
  });

  // Change Password Tests
  describe('PUT /api/auth/password', () => {
    test('should change password successfully', async () => {
      const { token } = await createTestUser('passchange@example.com', 'oldpassword');

      const response = await request(app)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          currentPassword: 'oldpassword',
          newPassword: 'newpassword123'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    test('should fail with wrong current password', async () => {
      const { token } = await createTestUser('passchange2@example.com', 'correctpass');

      const response = await request(app)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          currentPassword: 'wrongpass',
          newPassword: 'newpass123'
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });
});

// ====================================================
// 3. NOTES CRUD TESTS
// ====================================================
describe('Notes Management', () => {
  let user, token;

  beforeEach(async () => {
    await cleanupTestData();
    ({ user, token } = await createTestUser());
  });

  // Create Note Tests
  describe('POST /api/notes', () => {
    test('should create note successfully', async () => {
      const response = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Test Note',
          content: 'This is a test note',
          tags: ['work', 'important']
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Test Note');
      expect(response.body.data.tags).toHaveLength(2);
    });

    test('should fail without title', async () => {
      const response = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${token}`)
        .send({
          content: 'Content without title'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should create note without content', async () => {
      const response = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Note without content'
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });
  });

  // Get Notes Tests
  describe('GET /api/notes', () => {
    test('should get all notes for user', async () => {
      await createTestNote(user.id, 'Note 1');
      await createTestNote(user.id, 'Note 2');

      const response = await request(app)
        .get('/api/notes')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      expect(response.body).toHaveProperty('pagination');
    });

    test('should support pagination', async () => {
      for (let i = 0; i < 15; i++) {
        await createTestNote(user.id, `Note ${i}`);
      }

      const response = await request(app)
        .get('/api/notes?page=1&limit=10')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(10);
      expect(response.body.pagination.total).toBe(15);
      expect(response.body.pagination.totalPages).toBe(2);
    });

    test('should filter by pinned status', async () => {
      await createTestNote(user.id, 'Pinned Note');
      const pinnedNote = await createTestNote(user.id, 'Another Note');
      
      await request(app)
        .patch(`/api/notes/${pinnedNote.id}/pin`)
        .set('Authorization', `Bearer ${token}`);

      const response = await request(app)
        .get('/api/notes?is_pinned=true')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
    });
  });

  // Get Single Note Tests
  describe('GET /api/notes/:id', () => {
    test('should get note by ID', async () => {
      const note = await createTestNote(user.id, 'Single Note');

      const response = await request(app)
        .get(`/api/notes/${note.id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(note.id);
    });

    test('should fail with invalid ID', async () => {
      const response = await request(app)
        .get('/api/notes/invalid-id')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should fail for non-existent note', async () => {
      const response = await request(app)
        .get('/api/notes/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  // Update Note Tests
  describe('PUT /api/notes/:id', () => {
    test('should update note successfully', async () => {
      const note = await createTestNote(user.id, 'Original Title');

      const response = await request(app)
        .put(`/api/notes/${note.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Updated Title',
          content: 'Updated content'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Updated Title');
    });

    test('should update tags', async () => {
      const note = await createTestNote(user.id);

      const response = await request(app)
        .put(`/api/notes/${note.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          tags: ['updated', 'tags']
        });

      expect(response.status).toBe(200);
      expect(response.body.data.tags).toHaveLength(2);
    });
  });

  // Delete Note Tests
  describe('DELETE /api/notes/:id', () => {
    test('should delete note (soft delete)', async () => {
      const note = await createTestNote(user.id);

      const response = await request(app)
        .delete(`/api/notes/${note.id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify note is not in list
      const getResponse = await request(app)
        .get('/api/notes')
        .set('Authorization', `Bearer ${token}`);

      expect(getResponse.body.data).toHaveLength(0);
    });
  });

  // Search Notes Tests
  describe('GET /api/notes/search', () => {
    test('should search notes by title', async () => {
      await createTestNote(user.id, 'JavaScript Tutorial');
      await createTestNote(user.id, 'Python Guide');

      const response = await request(app)
        .get('/api/notes/search?q=JavaScript')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].title).toContain('JavaScript');
    });

    test('should search notes by content', async () => {
      await createTestNote(user.id, 'Note 1', 'Content about React');
      await createTestNote(user.id, 'Note 2', 'Content about Vue');

      const response = await request(app)
        .get('/api/notes/search?q=React')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
    });
  });

  // Pin/Unpin Tests
  describe('PATCH /api/notes/:id/pin', () => {
    test('should pin note', async () => {
      const note = await createTestNote(user.id);

      const response = await request(app)
        .patch(`/api/notes/${note.id}/pin`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data.is_pinned).toBe(true);
    });

    test('should unpin note', async () => {
      const note = await createTestNote(user.id);

      // Pin first
      await request(app)
        .patch(`/api/notes/${note.id}/pin`)
        .set('Authorization', `Bearer ${token}`);

      // Unpin
      const response = await request(app)
        .patch(`/api/notes/${note.id}/pin`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data.is_pinned).toBe(false);
    });
  });

  // Archive/Unarchive Tests
  describe('PATCH /api/notes/:id/archive', () => {
    test('should archive note', async () => {
      const note = await createTestNote(user.id);

      const response = await request(app)
        .patch(`/api/notes/${note.id}/archive`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data.is_archived).toBe(true);
    });
  });
});

// ====================================================
// 4. TAGS TESTS
// ====================================================
describe('Tags Management', () => {
  let user, token;

  beforeEach(async () => {
    await cleanupTestData();
    ({ user, token } = await createTestUser());
  });

  // Create Tag
  test('POST /api/tags - should create tag', async () => {
    const response = await request(app)
      .post('/api/tags')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Work' });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.name).toBe('Work');
  });

  // Get All Tags
  test('GET /api/tags - should get all tags', async () => {
    await createTestTag(user.id, 'Tag1');
    await createTestTag(user.id, 'Tag2');

    const response = await request(app)
      .get('/api/tags')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
  });

  // Update Tag
  test('PUT /api/tags/:id - should update tag', async () => {
    const tag = await createTestTag(user.id, 'OldName');

    const response = await request(app)
      .put(`/api/tags/${tag.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'NewName' });

    expect(response.status).toBe(200);
    expect(response.body.data.name).toBe('NewName');
  });

  // Delete Tag
  test('DELETE /api/tags/:id - should delete tag', async () => {
    const tag = await createTestTag(user.id);

    const response = await request(app)
      .delete(`/api/tags/${tag.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  // Get Tag Stats
  test('GET /api/tags/stats - should get tag statistics', async () => {
    await createTestTag(user.id, 'StatTag');

    const response = await request(app)
      .get('/api/tags/stats')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  // Duplicate Tag Test
  test('POST /api/tags - should fail with duplicate tag name', async () => {
    await createTestTag(user.id, 'Duplicate');

    const response = await request(app)
      .post('/api/tags')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Duplicate' });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });
});

// ====================================================
// 5. EXPORT TESTS
// ====================================================
describe('Export Functionality', () => {
  let user, token;

  beforeEach(async () => {
    await cleanupTestData();
    ({ user, token } = await createTestUser());
  });

  test('GET /api/export/notes/csv - should export notes to CSV', async () => {
    await createTestNote(user.id, 'Export Note');

    const response = await request(app)
      .get('/api/export/notes/csv')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('csv');
  });

  test('GET /api/export/backup/json - should export backup', async () => {
    await createTestNote(user.id);

    const response = await request(app)
      .get('/api/export/backup/json')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
  });
});

console.log('\n✅ Test suite loaded successfully!\n');
