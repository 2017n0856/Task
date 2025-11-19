const express = require('express');
const config = require('./config/env');
const { db } = require('./data/database');
const DataAccess = require('./data/dataAccess');
const CacheHandler = require('./utils/cache');
const Logger = require('./utils/logger');
const Validator = require('./utils/validator');
const ProcessStatus = require('./services/processStatus');
const EmpStatusController = require('./controllers/empStatusController');
const tokenAuth = require('./middleware/tokenAuth');

function createApp() {
  const app = express();
  app.use(express.json());

  const dataAccess = new DataAccess(db);
  const cache = new CacheHandler(config.cacheTtlMs);
  const logger = new Logger(dataAccess);
  const validator = new Validator();
  const processStatus = new ProcessStatus({ dataAccess, cache, logger });
  const controller = new EmpStatusController(processStatus, validator, logger);

  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.post('/api/GetEmpStatus', tokenAuth, (req, res) =>
    controller.handle(req, res),
  );
  app.use((req, res) => res.status(404).json({ error: 'Not Found' }));

  return app;
}

module.exports = createApp;


