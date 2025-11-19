const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const dataDir = process.env.DATA_DIR || path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  apiToken: process.env.API_TOKEN || 'local-dev-token',
  databasePath: process.env.DATABASE_PATH || path.join(dataDir, 'emp.db'),
  cacheTtlMs: parseInt(process.env.CACHE_TTL_MS || '300000', 10),
  maxRetries: parseInt(process.env.DB_MAX_RETRIES || '3', 10),
  retryDelayMs: parseInt(process.env.DB_RETRY_DELAY_MS || '200', 10),
};

module.exports = config;


