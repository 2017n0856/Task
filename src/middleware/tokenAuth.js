const config = require('../config/env');

function extractToken(req) {
  const headerToken = req.headers['x-api-token'];
  if (headerToken) {
    return headerToken;
  }
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return null;
  }
  const parts = authHeader.split(' ');
  if (parts.length === 2 && parts[0].toLowerCase() === 'bearer') {
    return parts[1];
  }
  return null;
}

function tokenAuth(req, res, next) {
  const token = extractToken(req);
  if (!token || token !== config.apiToken) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  return next();
}

module.exports = tokenAuth;


