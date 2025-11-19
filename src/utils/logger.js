class Logger {
  constructor(dataAccess) {
    this.dataAccess = dataAccess;
  }

  async log(level, message, context = {}) {
    try {
      await this.dataAccess.insertLog({
        level,
        message,
        context: JSON.stringify(context),
      });
    } catch (error) {
      // Swallow logging errors to avoid breaking the flow
    }
  }

  info(message, context) {
    return this.log('INFO', message, context);
  }

  error(message, context) {
    return this.log('ERROR', message, context);
  }
}

module.exports = Logger;


