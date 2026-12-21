import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';

export function createDatabasePool(databaseConfig) {
  return mysql.createPool({
    host: databaseConfig.host,
    port: databaseConfig.port,
    database: databaseConfig.name,
    user: databaseConfig.user,
    password: databaseConfig.password,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4',
    connectTimeout: 10000,
  });
}

export async function initializeDatabase(pool) {
  await pool.query('SELECT 1');

  const [columns] = await pool.query("SHOW COLUMNS FROM blogs LIKE 'video_url'");
  if (!columns.length) {
    try {
      await pool.query('ALTER TABLE blogs ADD COLUMN video_url TEXT NULL AFTER image_url');
    } catch (error) {
      if (error.code !== 'ER_DUP_FIELDNAME') throw error;
    }
  }

  const curatedProductsSql = await readFile(
    new URL('../migrations/20261221_curated_products.sql', import.meta.url),
    'utf8',
  );
  await pool.query(curatedProductsSql);
}
