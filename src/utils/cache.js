class CacheHandler {
  constructor(ttlMs) {
    this.ttlMs = ttlMs;
    this.store = new Map();
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) {
      return null;
    }
    if (entry.expiry <= Date.now()) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  set(key, value) {
    const expiry = Date.now() + this.ttlMs;
    this.store.set(key, { value, expiry });
  }
}

module.exports = CacheHandler;


