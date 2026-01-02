/**
 * ====================================================
 * EXPORT CONTROLLER
 * ====================================================
 * HTTP request handlers untuk export endpoints.
 */

const exportService = require('../services/exportService');
const fs = require('fs');

/**
 * @route   GET /api/export/notes/csv
 * @desc    Export notes to CSV
 * @access  Private
 */
const exportNotesToCSV = async (req, res, next) => {
  try {
    const options = {
      includeArchived: req.query.includeArchived === 'true'
    };

    const result = await exportService.exportNotesToCSV(req.user.id, options);

    // Send file
    res.download(result.filePath, result.fileName, (err) => {
      if (err) {
        next(err);
      }
      
      // Delete file after sending
      fs.unlinkSync(result.filePath);
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/export/tags/csv
 * @desc    Export tags to CSV
 * @access  Private
 */
const exportTagsToCSV = async (req, res, next) => {
  try {
    const result = await exportService.exportTagsToCSV(req.user.id);

    // Send file
    res.download(result.filePath, result.fileName, (err) => {
      if (err) {
        next(err);
      }
      
      // Delete file after sending
      fs.unlinkSync(result.filePath);
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/export/backup/json
 * @desc    Export all data to JSON
 * @access  Private
 */
const exportToJSON = async (req, res, next) => {
  try {
    const result = await exportService.exportToJSON(req.user.id);

    // Send file
    res.download(result.filePath, result.fileName, (err) => {
      if (err) {
        next(error);
      }
      
      // Delete file after sending
      fs.unlinkSync(result.filePath);
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  exportNotesToCSV,
  exportTagsToCSV,
  exportToJSON
};
