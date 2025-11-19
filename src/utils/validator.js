const AppError = require('./appError');

class Validator {
  validateRequest(body) {
    if (!body || typeof body !== 'object') {
      throw new AppError('Invalid payload', 400);
    }
    const value = body.NationalNumber;
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new AppError('National Number is required', 400);
    }
    return value.trim();
  }
}

module.exports = Validator;


