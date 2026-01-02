/**
 * ====================================================
 * TAG ROUTES
 * ====================================================
 * Routes untuk tag management.
 */

const express = require('express');
const router = express.Router();
const tagController = require('../controllers/tagController');
const { authenticate } = require('../middleware/auth');
const {
  createTagValidator,
  updateTagValidator,
  tagIdValidator,
  paginationValidator
} = require('../middleware/validators');

// All tag routes require authentication
router.use(authenticate);

// Stats route (must be before /:id routes)
router.get('/stats', tagController.getTagStats);

// CRUD operations
router.post('/', createTagValidator, tagController.createTag);
router.get('/', tagController.getTags);
router.get('/:id', tagIdValidator, tagController.getTagById);
router.put('/:id', tagIdValidator, updateTagValidator, tagController.updateTag);
router.delete('/:id', tagIdValidator, tagController.deleteTag);

// Get notes by tag
router.get('/:id/notes', tagIdValidator, paginationValidator, tagController.getNotesByTag);

module.exports = router;
