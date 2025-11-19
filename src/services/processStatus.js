const AppError = require('../utils/appError');
const EmpInfo = require('../models/empInfo');

const roundCurrency = (value) => Math.round(value * 100) / 100;

class ProcessStatus {
  constructor({ dataAccess, cache, logger }) {
    this.dataAccess = dataAccess;
    this.cache = cache;
    this.logger = logger;
  }

  applyAdjustments(record) {
    let adjusted = record.Salary;
    if (record.Month === 12) {
      adjusted *= 1.1;
    }
    if ([6, 7, 8].includes(record.Month)) {
      adjusted *= 0.95;
    }
    return roundCurrency(adjusted);
  }

  calculateMetrics(values) {
    const count = values.length;
    const totalBeforeTax = roundCurrency(values.reduce((acc, val) => acc + val, 0));
    const highest = roundCurrency(Math.max(...values));
    let totalAdjusted = totalBeforeTax;
    let taxApplied = false;
    const taxRate = 0.07;
    if (totalBeforeTax > 10000) {
      totalAdjusted = roundCurrency(totalBeforeTax * (1 - taxRate));
      taxApplied = true;
    }
    const average = roundCurrency(totalAdjusted / count);
    return {
      records: count,
      totalBeforeTax,
      totalAdjusted,
      averageAdjusted: average,
      highestAdjusted: highest,
      taxApplied,
      taxRate: taxApplied ? taxRate : 0,
    };
  }

  resolveStatus(average) {
    if (average > 2000) {
      return 'GREEN';
    }
    if (average === 2000) {
      return 'ORANGE';
    }
    return 'RED';
  }

  async execute(nationalNumber) {
    const cached = this.cache.get(nationalNumber);
    if (cached) {
      await this.logger.info('GetEmpStatus cache hit', { nationalNumber });
      return cached;
    }

    const user = await this.dataAccess.getUserByNationalNumber(nationalNumber);
    if (!user) {
      throw new AppError('Invalid National Number', 404);
    }
    if (!user.IsActive) {
      throw new AppError('User is not Active', 406);
    }

    const salaryRows = await this.dataAccess.getSalariesByUserId(user.ID);
    if (!salaryRows || salaryRows.length < 3) {
      throw new AppError('INSUFFICIENT_DATA', 422);
    }

    const salaryDetails = salaryRows.map((row) => ({
      year: row.Year,
      month: row.Month,
      originalSalary: row.Salary,
      adjustedSalary: this.applyAdjustments(row),
    }));

    const metrics = this.calculateMetrics(salaryDetails.map((item) => item.adjustedSalary));
    const status = this.resolveStatus(metrics.averageAdjusted);
    const lastUpdated = new Date().toISOString();
    const empInfo = new EmpInfo(user, salaryDetails)
      .setMetrics(metrics)
      .setStatus(status)
      .setLastUpdated(lastUpdated);
    const response = empInfo.toJSON();

    this.cache.set(nationalNumber, response);
    await this.logger.info('GetEmpStatus calculated', {
      nationalNumber,
      status,
      taxApplied: metrics.taxApplied,
    });

    return response;
  }
}

module.exports = ProcessStatus;


