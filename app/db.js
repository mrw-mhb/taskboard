const { Pool } = require('pg');

const pool = new Pool({  //pool de connexions
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    connectionTimeoutMillis: 2000,
    idleTimeoutMillis: 30000
});

pool.on('error', (err) => {
    console.error('Erreur PostgreSQL :', err.message);
});

module.exports = pool;