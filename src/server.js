const config = require('./config/env');
const createApp = require('./app');
const { initializeDatabase } = require('./data/database');

async function start() {
  await initializeDatabase();
  const app = createApp();
  const server = app.listen(config.port, () => {
    // eslint-disable-next-line no-console
    console.log(`GetEmpStatus service listening on port ${config.port}`);
  });
  return server;
}

start().catch((error) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server', error);
  process.exit(1);
});


