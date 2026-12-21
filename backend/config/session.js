import session from 'express-session';
import MySQLSessionStoreFactory from 'express-mysql-session';

export function createSessionStore(pool) {
  const MySQLSessionStore = MySQLSessionStoreFactory(session);
  return new MySQLSessionStore({
    createDatabaseTable: true,
    clearExpired: true,
    checkExpirationInterval: 15 * 60 * 1000,
    endConnectionOnClose: false,
  }, pool);
}

export function createSessionMiddleware(sessionStore, config) {
  return session({
    store: sessionStore,
    name: 'maahinsgreenloft.sid',
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: config.nodeEnv === 'production',
      sameSite: 'lax',
      maxAge: 8 * 60 * 60 * 1000,
    },
  });
}
