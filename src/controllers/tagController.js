/**
 * ====================================================
 * TAG CONTROLLER
 * ====================================================
 * HTTP request handlers untuk tag endpoints.
 */

const tagService = require('../services/tagService');

/**
 * @route   POST /api/tags
 * @desc    Create new tag
 * @access  Private
 */
const createTag = async (req, res, next) => {
  try {
    const { name } = req.body;
    const tag = await tagService.createTag(req.user.id, name);

    res.status(201).json({
      success: true,
      message: 'Tag created successfully',
      data: tag
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/tags
 * @desc    Get all tags
 * @access  Private
 */
const getTags = async (req, res, next) => {
  try {
    const tags = await tagService.getTags(req.user.id);

    res.json({
      success: true,
      data: tags
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/tags/:id
 * @desc    Get tag by ID
 * @access  Private
 */
const getTagById = async (req, res, next) => {
  try {
    const tag = await tagService.getTagById(req.user.id, req.params.id);

    res.json({
      success: true,
      data: tag
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/tags/:id
 * @desc    Update tag
 * @access  Private
 */
const updateTag = async (req, res, next) => {
  try {
    const { name } = req.body;
    const tag = await tagService.updateTag(req.user.id, req.params.id, name);

    res.json({
      success: true,
      message: 'Tag updated successfully',
      data: tag
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/tags/:id
 * @desc    Delete tag
 * @access  Private
 */
const deleteTag = async (req, res, next) => {
  try {
    const result = await tagService.deleteTag(req.user.id, req.params.id);

    res.json({
      success: true,
      message: result.message
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/tags/:id/notes
 * @desc    Get notes by tag
 * @access  Private
 */
const getNotesByTag = async (req, res, next) => {
  try {
    const options = {
      page: req.query.page,
      limit: req.query.limit
    };

    const result = await tagService.getNotesByTag(req.user.id, req.params.id, options);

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
 * @route   GET /api/tags/stats
 * @desc    Get tag statistics
 * @access  Private
 */
const getTagStats = async (req, res, next) => {
  try {
    const stats = await tagService.getTagStats(req.user.id);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTag,
  getTags,
  getTagById,
  updateTag,
  deleteTag,
  getNotesByTag,
  getTagStats
};
