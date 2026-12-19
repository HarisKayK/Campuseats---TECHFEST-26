const mysql = require('mysql2/promise');
const { db } = require('./config');

// A pool keeps a few connections open and reuses them.
module.exports = mysql.createPool({ ...db, waitForConnections: true, connectionLimit: 10 });
