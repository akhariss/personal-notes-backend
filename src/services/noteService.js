/**
 * ====================================================
 * NOTE SERVICE
 * ====================================================
 * Business logic untuk note management (CRUD, search, pin, archive).
 */

const { query, getClient } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');

/**
 * Create new note
 */
const createNote = async (userId, noteData) => {
  const { title, content, tags = [] } = noteData;

  const client = await getClient();

  try {
    await client.query('BEGIN');

    // Create note
    const noteResult = await client.query(
      `INSERT INTO notes (user_id, title, content)
       VALUES ($1, $2, $3)
       RETURNING id, user_id, title, content, is_pinned, is_archived, created_at, updated_at`,
      [userId, title, content || '']
    );

    const note = noteResult.rows[0];

    // Attach tags if provided
    if (tags.length > 0) {
      // Get or create tags
      const tagIds = [];
      for (const tagName of tags) {
        const tagResult = await client.query(
          `INSERT INTO tags (user_id, name)
           VALUES ($1, $2)
           ON CONFLICT (user_id, name) DO UPDATE SET name = EXCLUDED.name
           RETURNING id`,
          [userId, tagName.trim()]
        );
        tagIds.push(tagResult.rows[0].id);
      }

      // Attach tags to note
      for (const tagId of tagIds) {
        await client.query(
          'INSERT INTO note_tags (note_id, tag_id) VALUES ($1, $2)',
          [note.id, tagId]
        );
      }

      // Get tags for response
      const tagsResult = await client.query(
        `SELECT t.id, t.name FROM tags t
         JOIN note_tags nt ON t.id = nt.tag_id
         WHERE nt.note_id = $1`,
        [note.id]
      );
      note.tags = tagsResult.rows;
    } else {
      note.tags = [];
    }

    await client.query('COMMIT');
    return note;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

/**
 * Get all notes for user (dengan pagination)
 */
const getNotes = async (userId, options = {}) => {
  const {
    page = 1,
    limit = 10,
    sortBy = 'created_at',
    order = 'DESC',
    is_pinned,
    is_archived,
    tag
  } = options;

  const offset = (page - 1) * limit;
  const conditions = ['deleted_at IS NULL', 'user_id = $1'];
  const values = [userId];
  let paramCount = 2;

  // Filter by pinned status
  if (is_pinned !== undefined) {
    conditions.push(`is_pinned = $${paramCount++}`);
    values.push(is_pinned);
  }

  // Filter by archived status
  if (is_archived !== undefined) {
    conditions.push(`is_archived = $${paramCount++}`);
    values.push(is_archived);
  }

  // Filter by tag
  if (tag) {
    conditions.push(`id IN (
      SELECT nt.note_id FROM note_tags nt
      JOIN tags t ON nt.tag_id = t.id
      WHERE t.user_id = $1 AND t.name = $${paramCount}
    )`);
    values.push(tag);
    paramCount++;
  }

  const whereClause = conditions.join(' AND ');

  // Get total count
  const countResult = await query(
    `SELECT COUNT(*) FROM notes WHERE ${whereClause}`,
    values
  );
  const total = parseInt(countResult.rows[0].count);

  // Get notes
  const sortColumn = ['created_at', 'updated_at', 'title'].includes(sortBy) ? sortBy : 'created_at';
  const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
  
  values.push(limit, offset);

  const notesResult = await query(
    `SELECT n.id, n.user_id, n.title, n.content, n.is_pinned, n.is_archived,
            n.created_at, n.updated_at,
            ARRAY_AGG(json_build_object('id', t.id, 'name', t.name)) FILTER (WHERE t.id IS NOT NULL) as tags
     FROM notes n
     LEFT JOIN note_tags nt ON n.id = nt.note_id
     LEFT JOIN tags t ON nt.tag_id = t.id
     WHERE ${whereClause}
     GROUP BY n.id
     ORDER BY n.is_pinned DESC, n.${sortColumn} ${sortOrder}
     LIMIT $${paramCount} OFFSET $${paramCount + 1}`,
    values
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
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
};

/**
 * Get single note by ID
 */
const getNoteById = async (userId, noteId) => {
  const result = await query(
    `SELECT n.id, n.user_id, n.title, n.content, n.is_pinned, n.is_archived,
            n.created_at, n.updated_at,
            ARRAY_AGG(json_build_object('id', t.id, 'name', t.name)) FILTER (WHERE t.id IS NOT NULL) as tags
     FROM notes n
     LEFT JOIN note_tags nt ON n.id = nt.note_id
     LEFT JOIN tags t ON nt.tag_id = t.id
     WHERE n.id = $1 AND n.user_id = $2 AND n.deleted_at IS NULL
     GROUP BY n.id`,
    [noteId, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Note not found', 404);
  }

  const note = result.rows[0];
  note.tags = note.tags || [];

  return note;
};

/**
 * Update note
 */
const updateNote = async (userId, noteId, updates) => {
  const { title, content, tags } = updates;

  const client = await getClient();

  try {
    await client.query('BEGIN');

    // Check if note exists and belongs to user
    const checkResult = await client.query(
      'SELECT id FROM notes WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL',
      [noteId, userId]
    );

    if (checkResult.rows.length === 0) {
      throw new AppError('Note not found', 404);
    }

    // Update note fields
    const updateFields = [];
    const values = [];
    let paramCount = 1;

    if (title !== undefined) {
      updateFields.push(`title = $${paramCount++}`);
      values.push(title);
    }

    if (content !== undefined) {
      updateFields.push(`content = $${paramCount++}`);
      values.push(content);
    }

    if (updateFields.length > 0) {
      values.push(noteId, userId);
      await client.query(
        `UPDATE notes SET ${updateFields.join(', ')} WHERE id = $${paramCount} AND user_id = $${paramCount + 1}`,
        values
      );
    }

    // Update tags if provided
    if (tags !== undefined && Array.isArray(tags)) {
      // Remove existing tags
      await client.query('DELETE FROM note_tags WHERE note_id = $1', [noteId]);

      // Add new tags
      if (tags.length > 0) {
        for (const tagName of tags) {
          const tagResult = await client.query(
            `INSERT INTO tags (user_id, name)
             VALUES ($1, $2)
             ON CONFLICT (user_id, name) DO UPDATE SET name = EXCLUDED.name
             RETURNING id`,
            [userId, tagName.trim()]
          );
          
          await client.query(
            'INSERT INTO note_tags (note_id, tag_id) VALUES ($1, $2)',
            [noteId, tagResult.rows[0].id]
          );
        }
      }
    }

    await client.query('COMMIT');

    // Get updated note
    return await getNoteById(userId, noteId);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

/**
 * Delete note (soft delete)
 */
const deleteNote = async (userId, noteId) => {
  const result = await query(
    `UPDATE notes 
     SET deleted_at = CURRENT_TIMESTAMP, is_pinned = false, is_archived = false
     WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL
     RETURNING id`,
    [noteId, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Note not found', 404);
  }

  return { message: 'Note deleted successfully' };
};

/**
 * Search notes
 */
const searchNotes = async (userId, searchQuery, options = {}) => {
  const { page = 1, limit = 10 } = options;
  const offset = (page - 1) * limit;

  // Use PostgreSQL full-text search
  const searchResult = await query(
    `SELECT n.id, n.title, n.content, n.is_pinned, n.is_archived,
            n.created_at, n.updated_at,
            ts_rank(to_tsvector('indonesian', n.title || ' ' || COALESCE(n.content, '')), 
                    plainto_tsquery('indonesian', $1)) as rank,
            ARRAY_AGG(json_build_object('id', t.id, 'name', t.name)) FILTER (WHERE t.id IS NOT NULL) as tags
     FROM notes n
     LEFT JOIN note_tags nt ON n.id = nt.note_id
     LEFT JOIN tags t ON nt.tag_id = t.id
     WHERE n.user_id = $2 
       AND n.deleted_at IS NULL
       AND to_tsvector('indonesian', n.title || ' ' || COALESCE(n.content, '')) @@ plainto_tsquery('indonesian', $1)
     GROUP BY n.id
     ORDER BY rank DESC, n.created_at DESC
     LIMIT $3 OFFSET $4`,
    [searchQuery, userId, limit, offset]
  );

  // Get total count
  const countResult = await query(
    `SELECT COUNT(*) FROM notes
     WHERE user_id = $1 
       AND deleted_at IS NULL
       AND to_tsvector('indonesian', title || ' ' || COALESCE(content, '')) @@ plainto_tsquery('indonesian', $2)`,
    [userId, searchQuery]
  );

  const notes = searchResult.rows.map(note => ({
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
 * Toggle pin status
 */
const togglePin = async (userId, noteId) => {
  const result = await query(
    `UPDATE notes 
     SET is_pinned = NOT is_pinned,
         is_archived = CASE WHEN NOT is_pinned = true THEN false ELSE is_archived END
     WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL
     RETURNING is_pinned`,
    [noteId, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Note not found', 404);
  }

  return await getNoteById(userId, noteId);
};

/**
 * Toggle archive status
 */
const toggleArchive = async (userId, noteId) => {
  const result = await query(
    `UPDATE notes 
     SET is_archived = NOT is_archived,
         is_pinned = CASE WHEN NOT is_archived = true THEN false ELSE is_pinned END
     WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL
     RETURNING is_archived`,
    [noteId, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Note not found', 404);
  }

  return await getNoteById(userId, noteId);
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
