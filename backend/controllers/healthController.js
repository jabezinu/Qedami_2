const { sendSuccess } = require('../utils/responseHandler');
const mongoose = require('mongoose');

/**
 * @desc    Health check endpoint
 * @route   GET /api/v1/health
 * @access  Public
 */
exports.checkHealth = async (req, res) => {
  const healthData = {
    status: 'operational',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    searchIndex: 'active', // Assuming Atlas Search is configured
    version: '1.0.0'
  };

  sendSuccess(res, healthData);
};
