const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function withRetry(action, options) {
  const { retries, delay } = options;
  let attempt = 0;
  let lastError;
  while (attempt < retries) {
    try {
      return await action();
    } catch (error) {
      lastError = error;
      attempt += 1;
      if (attempt >= retries) {
        break;
      }
      await wait(delay * attempt);
    }
  }
  throw lastError;
}

module.exports = withRetry;

