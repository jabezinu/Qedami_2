/**
 * Standard Success Response Format
 */
exports.sendSuccess = (res, data, meta = {}, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      locationUsed: meta.locationUsed || false,
      resultCount: Array.isArray(data) ? data.length : (data.resultCount || undefined),
      query: meta.query || undefined,
      ...meta
    }
  });
};

/**
 * Standard Error Response Format
 */
exports.sendError = (res, message, errorCode = 'INTERNAL_SERVER_ERROR', statusCode = 500, field = undefined) => {
  return res.status(statusCode).json({
    success: false,
    error: {
      code: errorCode,
      message,
      field
    },
    meta: {
      timestamp: new Date().toISOString()
    }
  });
};
