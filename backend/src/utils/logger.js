export const logger = {
  info(message, meta) {
    if (process.env.NODE_ENV === 'test') return;
    if (meta) console.log(`[INFO] ${message}`, JSON.stringify(meta));
    else console.log(`[INFO] ${message}`);
  },
  warn(message, meta) {
    if (process.env.NODE_ENV === 'test') return;
    if (meta) console.warn(`[WARN] ${message}`, JSON.stringify(meta));
    else console.warn(`[WARN] ${message}`);
  },
  error(message, meta) {
    if (process.env.NODE_ENV === 'test') return;
    if (meta) console.error(`[ERROR] ${message}`, JSON.stringify(meta));
    else console.error(`[ERROR] ${message}`);
  }
};
