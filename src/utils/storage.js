// Storage fallback para quando localStorage não está disponível
let memoryStorage = {};

const storage = {
  getItem: (key) => {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      return memoryStorage[key] || null;
    }
  },
  
  setItem: (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      memoryStorage[key] = value;
    }
  },
  
  removeItem: (key) => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      delete memoryStorage[key];
    }
  },
  
  clear: () => {
    try {
      localStorage.clear();
    } catch (error) {
      memoryStorage = {};
    }
  }
};

export default storage;
