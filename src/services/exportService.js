/**
 * ====================================================
 * EXPORT SERVICE
 * ====================================================
 * Business logic untuk export data (CSV, JSON).
 */

const { createObjectCsvWriter } = require('csv-writer');
const { query } = require('../config/db');
const path = require('path');
const fs = require('fs');

/**
 * Export notes to CSV
 */
const exportNotesToCSV = async (userId, options = {}) => {
  const { includeArchived = false } = options;

  // Get notes
  const conditions = ['user_id = $1', 'deleted_at IS NULL'];
  if (!includeArchived) {
    conditions.push('is_archived = false');
  }

  const result = await query(
    `SELECT n.id, n.title, n.content, n.is_pinned, n.is_archived,
            n.created_at, n.updated_at,
            STRING_AGG(t.name, ', ') as tags
     FROM notes n
     LEFT JOIN note_tags nt ON n.id = nt.note_id
     LEFT JOIN tags t ON nt.tag_id = t.id
     WHERE ${conditions.join(' AND ')}
     GROUP BY n.id
     ORDER BY n.created_at DESC`,
    [userId]
  );

  // Create CSV
  const timestamp = Date.now();
  const fileName = `notes_export_${timestamp}.csv`;
  const filePath = path.join(process.cwd(), 'exports', fileName);

  // Ensure exports directory exists
  const exportsDir = path.join(process.cwd(), 'exports');
  if (!fs.existsSync(exportsDir)) {
    fs.mkdirSync(exportsDir, { recursive: true });
  }

  const csvWriter = createObjectCsvWriter({
    path: filePath,
    header: [
      { id: 'id', title: 'ID' },
      { id: 'title', title: 'Title' },
      { id: 'content', title: 'Content' },
      { id: 'tags', title: 'Tags' },
      { id: 'is_pinned', title: 'Pinned' },
      { id: 'is_archived', title: 'Archived' },
      { id: 'created_at', title: 'Created At' },
      { id: 'updated_at', title: 'Updated At' }
    ]
  });

  const records = result.rows.map(note => ({
    ...note,
    tags: note.tags || '',
    is_pinned: note.is_pinned ? 'Yes' : 'No',
    is_archived: note.is_archived ? 'Yes' : 'No',
    created_at: note.created_at.toISOString(),
    updated_at: note.updated_at.toISOString()
  }));

  await csvWriter.writeRecords(records);

  return {
    filePath,
    fileName,
    recordCount: result.rows.length
  };
};

/**
 * Export tags to CSV
 */
const exportTagsToCSV = async (userId) => {
  // Get tags with note count
  const result = await query(
    `SELECT t.id, t.name, t.created_at,
            COUNT(nt.note_id) as note_count
     FROM tags t
     LEFT JOIN note_tags nt ON t.id = nt.tag_id
     LEFT JOIN notes n ON nt.note_id = n.id AND n.deleted_at IS NULL
     WHERE t.user_id = $1
     GROUP BY t.id
     ORDER BY t.name ASC`,
    [userId]
  );

  // Create CSV
  const timestamp = Date.now();
  const fileName = `tags_export_${timestamp}.csv`;
  const filePath = path.join(process.cwd(), 'exports', fileName);

  // Ensure exports directory exists
  const exportsDir = path.join(process.cwd(), 'exports');
  if (!fs.existsSync(exportsDir)) {
    fs.mkdirSync(exportsDir, { recursive: true });
  }

  const csvWriter = createObjectCsvWriter({
    path: filePath,
    header: [
      { id: 'id', title: 'ID' },
      { id: 'name', title: 'Name' },
      { id: 'note_count', title: 'Note Count' },
      { id: 'created_at', title: 'Created At' }
    ]
  });

  const records = result.rows.map(tag => ({
    ...tag,
    created_at: tag.created_at.toISOString()
  }));

  await csvWriter.writeRecords(records);

  return {
    filePath,
    fileName,
    recordCount: result.rows.length
  };
};

/**
 * Export all data to JSON (backup)
 */
const exportToJSON = async (userId) => {
  // Get all notes with tags
  const notesResult = await query(
    `SELECT n.id, n.title, n.content, n.is_pinned, n.is_archived,
            n.created_at, n.updated_at,
            ARRAY_AGG(json_build_object('id', t.id, 'name', t.name)) FILTER (WHERE t.id IS NOT NULL) as tags
     FROM notes n
     LEFT JOIN note_tags nt ON n.id = nt.note_id
     LEFT JOIN tags t ON nt.tag_id = t.id
     WHERE n.user_id = $1 AND n.deleted_at IS NULL
     GROUP BY n.id
     ORDER BY n.created_at DESC`,
    [userId]
  );

  // Get all tags
  const tagsResult = await query(
    `SELECT id, name, created_at FROM tags WHERE user_id = $1 ORDER BY name ASC`,
    [userId]
  );

  // Get user info
  const userResult = await query(
    'SELECT id, email, name, created_at FROM users WHERE id = $1',
    [userId]
  );

  const exportData = {
    export_date: new Date().toISOString(),
    user: userResult.rows[0],
    notes: notesResult.rows.map(note => ({
      ...note,
      tags: note.tags || []
    })),
    tags: tagsResult.rows,
    statistics: {
      total_notes: notesResult.rows.length,
      total_tags: tagsResult.rows.length,
      pinned_notes: notesResult.rows.filter(n => n.is_pinned).length,
      archived_notes: notesResult.rows.filter(n => n.is_archived).length
    }
  };

  // Save to file
  const timestamp = Date.now();
  const fileName = `backup_${timestamp}.json`;
  const filePath = path.join(process.cwd(), 'exports', fileName);

  // Ensure exports directory exists
  const exportsDir = path.join(process.cwd(), 'exports');
  if (!fs.existsSync(exportsDir)) {
    fs.mkdirSync(exportsDir, { recursive: true });
  }

  fs.writeFileSync(filePath, JSON.stringify(exportData, null, 2));

  return {
    filePath,
    fileName,
    ...exportData.statistics
  };
};

module.exports = {
  exportNotesToCSV,
  exportTagsToCSV,
  exportToJSON
};
