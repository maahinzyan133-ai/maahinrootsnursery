import express from 'express';

export default function registerAuthRoutes(app, dependencies) {
  const { ApiError, asyncRoute, authLimiter, requiredString, bcrypt } = dependencies;
  const router = express.Router();

  router.get('/api/auth/session', (req, res) => {
    res.json({ authenticated: Boolean(req.session.admin) });
  });

  router.post('/api/auth/login', authLimiter, asyncRoute(async (req, res) => {
    const email = requiredString(req.body?.email, 'email', 255).toLowerCase();
    const password = req.body?.password;
    if (typeof password !== 'string' || password.length < 12 || password.length > 200) {
      throw new ApiError(422, 'Password must be between 12 and 200 characters.');
    }
    if (
      email !== process.env.ADMIN_EMAIL.toLowerCase() ||
      !await bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH)
    ) {
      throw new ApiError(401, 'Invalid email or password.');
    }
    await new Promise((resolve, reject) => {
      req.session.regenerate((error) => error ? reject(error) : resolve());
    });
    req.session.admin = email;
    res.json({ authenticated: true });
  }));

  router.post('/api/auth/logout', (req, res, next) => {
    req.session.destroy((error) => {
      if (error) return next(error);
      res.clearCookie('maahinsgreenloft.sid', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' });
      res.json({ authenticated: false });
    });
  });

  app.use(router);
}
