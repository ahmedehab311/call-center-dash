// store/storage.js
let storage;

if (typeof window !== "undefined") {
  // نستخدم localStorage فقط في الـ client
  const localStorage = window.localStorage;
  storage = {
    getItem: (key) => Promise.resolve(localStorage.getItem(key)),
    setItem: (key, value) => {
      localStorage.setItem(key, value);
      return Promise.resolve();
    },
    removeItem: (key) => {
      localStorage.removeItem(key);
      return Promise.resolve();
    },
  };
} else {
  // أثناء SSR (مفيش window)
  storage = {
    getItem: () => Promise.resolve(null),
    setItem: () => Promise.resolve(),
    removeItem: () => Promise.resolve(),
  };
}

export default storage;
