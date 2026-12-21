import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });

const requiredVariables = [
  'SESSION_SECRET',
  'ADMIN_EMAIL',
  'ADMIN_PASSWORD_HASH',
  'DB_HOST',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD',
];

export function loadConfig(env = process.env) {
  const missingVariables = requiredVariables.filter((name) => {
    if (name === 'DB_PASSWORD' && env.NODE_ENV !== 'production') {
      return env.DB_PASSWORD === undefined;
    }
    return !env[name];
  });

  if (missingVariables.length) {
    throw new Error(`Missing required backend environment variables: ${missingVariables.join(', ')}`);
  }
  if (env.SESSION_SECRET.length < 32) {
    throw new Error('SESSION_SECRET must contain at least 32 characters.');
  }

  const port = Number(env.PORT || 3001);
  const databasePort = Number(env.DB_PORT || 3306);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid TCP port.');
  }
  if (!Number.isInteger(databasePort) || databasePort < 1 || databasePort > 65535) {
    throw new Error('DB_PORT must be a valid TCP port.');
  }

  return Object.freeze({
    nodeEnv: env.NODE_ENV || 'development',
    port,
    sessionSecret: env.SESSION_SECRET,
    adminEmail: env.ADMIN_EMAIL,
    adminPasswordHash: env.ADMIN_PASSWORD_HASH,
    database: Object.freeze({
      host: env.DB_HOST,
      port: databasePort,
      name: env.DB_NAME,
      user: env.DB_USER,
      password: env.DB_PASSWORD,
    }),
  });
}

export const config = loadConfig();
