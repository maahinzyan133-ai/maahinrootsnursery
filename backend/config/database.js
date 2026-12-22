import mysql from 'mysql2/promise';

export function createDatabasePool(databaseConfig) {
  if (databaseConfig.url) {
    return mysql.createPool(databaseConfig.url);
  }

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

  const [columns] = await pool.query(
    "SHOW COLUMNS FROM blogs LIKE 'video_url'"
  );

  if (!columns.length) {
    await pool.query(
      'ALTER TABLE blogs ADD COLUMN video_url TEXT NULL AFTER image_url'
    );
  }

  console.log('Database initialization completed.');
}
