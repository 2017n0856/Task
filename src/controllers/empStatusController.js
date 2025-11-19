class EmpStatusController {
  constructor(processStatus, validator, logger) {
    this.processStatus = processStatus;
    this.validator = validator;
    this.logger = logger;
  }

  async handle(req, res) {
    try {
      const nationalNumber = this.validator.validateRequest(req.body);
      const result = await this.processStatus.execute(nationalNumber);
      return res.status(200).json(result);
    } catch (error) {
      const status = error.statusCode || 500;
      if (status >= 500) {
        await this.logger.error('GetEmpStatus internal error', {
          nationalNumber: req.body?.NationalNumber,
          message: error.message,
        });
      }
      if (status < 500) {
        await this.logger.info('GetEmpStatus validation error', {
          nationalNumber: req.body?.NationalNumber,
          message: error.message,
          status,
        });
      }
      const payload =
        status >= 500
          ? { error: 'Internal Server Error' }
          : { error: error.message };
      return res.status(status).json(payload);
    }
  }
}

module.exports = EmpStatusController;


