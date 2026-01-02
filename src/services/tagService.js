/**
 * ====================================================
 * TAG SERVICE
 * ====================================================
 * Business logic untuk tag management.
 */

const { query } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');

/**
 * Create new tag
 */
const createTag = async (userId, name) => {
  try {
    const result = await query(
      `INSERT INTO tags (user_id, name)
       VALUES ($1, $2)
       RETURNING id, user_id, name, created_at`,
      [userId, name.trim()]
    );

    return result.rows[0];
  } catch (error) {
    if (error.code === '23505') {
      throw new AppError('Tag already exists', 400);
    }
    throw error;
  }
};

/**
 * Get all tags for user
 */
const getTags = async (userId) => {
  const result = await query(
    `SELECT t.id, t.name, t.created_at,
            COUNT(nt.note_id) as note_count
     FROM tags t
     LEFT JOIN note_tags nt ON t.id = nt.tag_id
     WHERE t.user_id = $1
     GROUP BY t.id
     ORDER BY t.name ASC`,
    [userId]
  );

  return result.rows.map(tag => ({
    ...tag,
    note_count: parseInt(tag.note_count)
  }));
};

/**
 * Get tag by ID
 */
const getTagById = async (userId, tagId) => {
  const result = await query(
    `SELECT t.id, t.name, t.created_at,
            COUNT(nt.note_id) as note_count
     FROM tags t
     LEFT JOIN note_tags nt ON t.id = nt.tag_id
     WHERE t.id = $1 AND t.user_id = $2
     GROUP BY t.id`,
    [tagId, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Tag not found', 404);
  }

  const tag = result.rows[0];
  tag.note_count = parseInt(tag.note_count);

  return tag;
};

/**
 * Update tag
 */
const updateTag = async (userId, tagId, newName) => {
  try {
    const result = await query(
      `UPDATE tags 
       SET name = $1
       WHERE id = $2 AND user_id = $3
       RETURNING id, name, created_at`,
      [newName.trim(), tagId, userId]
    );

    if (result.rows.length === 0) {
      throw new AppError('Tag not found', 404);
    }

    return result.rows[0];
  } catch (error) {
    if (error.code === '23505') {
      throw new AppError('Tag name already exists', 400);
    }
    throw error;
  }
};

/**
 * Delete tag
 */
const deleteTag = async (userId, tagId) => {
  const result = await query(
    'DELETE FROM tags WHERE id = $1 AND user_id = $2 RETURNING id',
    [tagId, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Tag not found', 404);
  }

  return { message: 'Tag deleted successfully' };
};

/**
 * Get notes by tag
 */
const getNotesByTag = async (userId, tagId, options = {}) => {
  const { page = 1, limit = 10 } = options;
  const offset = (page - 1) * limit;

  // Verify tag belongs to user
  await getTagById(userId, tagId);

  // Get notes
  const notesResult = await query(
    `SELECT n.id, n.title, n.content, n.is_pinned, n.is_archived,
            n.created_at, n.updated_at,
            ARRAY_AGG(json_build_object('id', t.id, 'name', t.name)) FILTER (WHERE t.id IS NOT NULL) as tags
     FROM notes n
     JOIN note_tags nt ON n.id = nt.note_id
     LEFT JOIN note_tags nt2 ON n.id = nt2.note_id
     LEFT JOIN tags t ON nt2.tag_id = t.id
     WHERE nt.tag_id = $1 AND n.user_id = $2 AND n.deleted_at IS NULL
     GROUP BY n.id
     ORDER BY n.created_at DESC
     LIMIT $3 OFFSET $4`,
    [tagId, userId, limit, offset]
  );

  // Get total count
  const countResult = await query(
    `SELECT COUNT(DISTINCT n.id) FROM notes n
     JOIN note_tags nt ON n.id = nt.note_id
     WHERE nt.tag_id = $1 AND n.user_id = $2 AND n.deleted_at IS NULL`,
    [tagId, userId]
  );

  const notes = notesResult.rows.map(note => ({
    ...note,
    tags: note.tags || []
  }));

  return {
    notes,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: parseInt(countResult.rows[0].count),
      totalPages: Math.ceil(countResult.rows[0].count / limit)
    }
  };
};

/**
 * Get tag statistics
 */
const getTagStats = async (userId) => {
  const result = await query(
    `SELECT t.id, t.name, 
            COUNT(nt.note_id) as note_count,
            MAX(n.created_at) as last_used
     FROM tags t
     LEFT JOIN note_tags nt ON t.id = nt.tag_id
     LEFT JOIN notes n ON nt.note_id = n.id AND n.deleted_at IS NULL
     WHERE t.user_id = $1
     GROUP BY t.id
     ORDER BY note_count DESC, t.name ASC`,
    [userId]
  );

  return result.rows.map(tag => ({
    ...tag,
    note_count: parseInt(tag.note_count)
  }));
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
