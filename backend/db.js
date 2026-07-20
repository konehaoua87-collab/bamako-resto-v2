const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:root@localhost:5432/bamako_resto_db'
});

pool.on('connect', () => {
  console.log('Connecté à la base de données PostgreSQL avec succès !');
});

module.exports = pool;