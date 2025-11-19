const withRetry = require('../utils/retry');
const config = require('../config/env');

class DataAccess {
  constructor(db) {
    this.db = db;
  }

  async getUserByNationalNumber(nationalNumber) {
    return withRetry(
      () => this.db('Users').where('NationalNumber', nationalNumber).first(),
      { retries: config.maxRetries, delay: config.retryDelayMs },
    );
  }

  async getSalariesByUserId(userId) {
    return withRetry(
      () =>
        this.db('Salaries')
          .where('UserID', userId)
          .orderBy([
            { column: 'Year', order: 'asc' },
            { column: 'Month', order: 'asc' },
          ]),
      { retries: config.maxRetries, delay: config.retryDelayMs },
    );
  }

  async insertLog(entry) {
    return withRetry(
      () =>
        this.db('Logs').insert({
          Level: entry.level,
          Message: entry.message,
          Context: entry.context,
          CreatedAt: entry.createdAt || new Date().toISOString(),
        }),
      { retries: config.maxRetries, delay: config.retryDelayMs },
    );
  }
}

module.exports = DataAccess;


