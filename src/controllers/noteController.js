/**
 * ====================================================
 * NOTE CONTROLLER
 * ====================================================
 * HTTP request handlers untuk note endpoints.
 */

const noteService = require('../services/noteService');

/**
 * @route   POST /api/notes
 * @desc    Create new note
 * @access  Private
 */
const createNote = async (req, res, next) => {
  try {
    const note = await noteService.createNote(req.user.id, req.body);

    res.status(201).json({
      success: true,
      message: 'Note created successfully',
      data: note
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/notes
 * @desc    Get all notes (paginated)
 * @access  Private
 */
const getNotes = async (req, res, next) => {
  try {
    const options = {
      page: req.query.page,
      limit: req.query.limit,
      sortBy: req.query.sortBy,
      order: req.query.order,
      is_pinned: req.query.is_pinned === 'true' ? true : req.query.is_pinned === 'false' ? false : undefined,
      is_archived: req.query.is_archived === 'true' ? true : req.query.is_archived === 'false' ? false : undefined,
      tag: req.query.tag
    };

    const result = await noteService.getNotes(req.user.id, options);

    res.json({
      success: true,
      data: result.notes,
      pagination: result.pagination
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/notes/:id
 * @desc    Get note by ID
 * @access  Private
 */
const getNoteById = async (req, res, next) => {
  try {
    const note = await noteService.getNoteById(req.user.id, req.params.id);

    res.json({
      success: true,
      data: note
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/notes/:id
 * @desc    Update note
 * @access  Private
 */
const updateNote = async (req, res, next) => {
  try {
    const note = await noteService.updateNote(req.user.id, req.params.id, req.body);

    res.json({
      success: true,
      message: 'Note updated successfully',
      data: note
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/notes/:id
 * @desc    Delete note (soft delete)
 * @access  Private
 */
const deleteNote = async (req, res, next) => {
  try {
    const result = await noteService.deleteNote(req.user.id, req.params.id);

    res.json({
      success: true,
      message: result.message
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/notes/search
 * @desc    Search notes
 * @access  Private
 */
const searchNotes = async (req, res, next) => {
  try {
    const { q, page, limit } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const result = await noteService.searchNotes(req.user.id, q, { page, limit });

    res.json({
      success: true,
      data: result.notes,
      pagination: result.pagination
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/notes/:id/pin
 * @desc    Toggle pin status
 * @access  Private
 */
const togglePin = async (req, res, next) => {
  try {
    const note = await noteService.togglePin(req.user.id, req.params.id);

    res.json({
      success: true,
      message: `Note ${note.is_pinned ? 'pinned' : 'unpinned'} successfully`,
      data: note
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/notes/:id/archive
 * @desc    Toggle archive status
 * @access  Private
 */
const toggleArchive = async (req, res, next) => {
  try {
    const note = await noteService.toggleArchive(req.user.id, req.params.id);

    res.json({
      success: true,
      message: `Note ${note.is_archived ? 'archived' : 'unarchived'} successfully`,
      data: note
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
  searchNotes,
  togglePin,
  toggleArchive
};
