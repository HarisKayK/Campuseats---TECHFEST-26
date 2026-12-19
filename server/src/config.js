const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

function dbFromUrl(url) {
  try {
    const parsed = new URL(url);
    return {
      host: parsed.hostname,
      port: Number(parsed.port) || 3306,
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.slice(1) || process.env.DB_NAME || 'campuseats',
    };
  } catch {
    return null;
  }
}

const urlConfig = process.env.DATABASE_URL ? dbFromUrl(process.env.DATABASE_URL) : null;

module.exports = {
  port: Number(process.env.PORT) || 5000,
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  db: urlConfig || {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'campuseats',
  },
};
