// Same collection operations as the shared order UI, stored only in this browser.
window.guestDatabase = {
  ref(path) {
    const [collection, group, date, id] = path.split('/');
    const key = ['muday_guest', collection, group, date].filter(Boolean).join(':');
    const read = () => JSON.parse(localStorage.getItem(key) || '{}');
    const write = data => {
      if (Object.keys(data).length) localStorage.setItem(key, JSON.stringify(data));
      else localStorage.removeItem(key);
    };
    return {
      async get() {
        const data = read();
        return { exists: () => Object.keys(data).length > 0, val: () => data };
      },
      push(value) {
        const entry = crypto.randomUUID();
        if (value !== undefined) write({ ...read(), [entry]: value });
        return { key: entry };
      },
      async set(value) {
        write({ ...read(), [id]: value });
      },
      async update(changes) {
        const data = read();
        if (id) data[id] = { ...data[id], ...changes };
        else Object.assign(data, changes);
        write(data);
      },
      async remove() {
        if (!id) return localStorage.removeItem(key);
        const data = read();
        delete data[id];
        write(data);
      },
    };
  },
};
