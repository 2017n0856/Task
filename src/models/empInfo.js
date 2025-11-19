class EmpInfo {
  constructor(user, salaryRecords) {
    this.id = user.ID;
    this.username = user.Username;
    this.nationalNumber = user.NationalNumber;
    this.email = user.Email;
    this.phone = user.Phone;
    this.isActive = Boolean(user.IsActive);
    this.salaries = salaryRecords;
    this.metrics = null;
    this.status = null;
    this.lastUpdated = null;
  }

  setMetrics(metrics) {
    this.metrics = metrics;
    return this;
  }

  setStatus(status) {
    this.status = status;
    return this;
  }

  setLastUpdated(timestamp) {
    this.lastUpdated = timestamp;
    return this;
  }

  toJSON() {
    return {
      user: {
        id: this.id,
        username: this.username,
        nationalNumber: this.nationalNumber,
        email: this.email,
        phone: this.phone,
        isActive: this.isActive,
      },
      salaries: this.salaries,
      metrics: this.metrics,
      status: this.status,
      lastUpdated: this.lastUpdated,
    };
  }
}

module.exports = EmpInfo;


