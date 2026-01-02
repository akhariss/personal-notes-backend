/**
 * ====================================================
 * NOTE ROUTES
 * ====================================================
 * Routes untuk note management (CRUD, search, pin, archive).
 */

const express = require('express');
const router = express.Router();
const noteController = require('../controllers/noteController');
const { authenticate } = require('../middleware/auth');
const {
  createNoteValidator,
  updateNoteValidator,
  noteIdValidator,
  searchNotesValidator,
  paginationValidator
} = require('../middleware/validators');

// All note routes require authentication
router.use(authenticate);

// Search notes (must be before /:id routes)
router.get('/search', searchNotesValidator, noteController.searchNotes);

// CRUD operations
router.post('/', createNoteValidator, noteController.createNote);
router.get('/', paginationValidator, noteController.getNotes);
router.get('/:id', noteIdValidator, noteController.getNoteById);
router.put('/:id', noteIdValidator, updateNoteValidator, noteController.updateNote);
router.delete('/:id', noteIdValidator, noteController.deleteNote);

// Pin/Archive operations
router.patch('/:id/pin', noteIdValidator, noteController.togglePin);
router.patch('/:id/archive', noteIdValidator, noteController.toggleArchive);

module.exports = router;
