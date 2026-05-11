const PREFIX = 'hr_';

export class Storage {
  static get(key, defaultValue = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  static set(key, value) {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  }

  static getAll(prefix = '') {
    const fullPrefix = PREFIX + prefix;
    const result = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(fullPrefix)) {
        result[key.slice(PREFIX.length)] = this.get(key.slice(PREFIX.length));
      }
    }
    return result;
  }

  static remove(key) {
    localStorage.removeItem(PREFIX + key);
  }

  static clear() {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(PREFIX)) {
        keys.push(key);
      }
    }
    keys.forEach(k => localStorage.removeItem(k));
  }
}
