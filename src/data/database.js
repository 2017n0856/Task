const fs = require('fs');
const path = require('path');
const knex = require('knex');
const config = require('../config/env');

const db = knex({
  client: 'sqlite3',
  connection: {
    filename: config.databasePath,
  },
  useNullAsDefault: true,
  pool: {
    afterCreate: (conn, done) => {
      conn.run('PRAGMA foreign_keys = ON', done);
    },
  },
});

async function runScript(filePath) {
  const contents = fs.readFileSync(filePath, 'utf8');
  const statements = contents
    .split(/;\s*(?:\r?\n|$)/g)
    .map((s) => s.trim())
    .filter((s) => s.length);

  for (const statement of statements) {
    // eslint-disable-next-line no-await-in-loop
    await db.raw(statement);
  }
}

async function initializeDatabase() {
  const hasUsers = await db.schema.hasTable('Users');
  if (!hasUsers) {
    const scriptPath = path.join(__dirname, '../../db/init.sql');
    await runScript(scriptPath);
  }
}

module.exports = {
  db,
  initializeDatabase,
};

