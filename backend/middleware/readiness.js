export function createReadinessMiddleware(getReady) {
  return (req, res, next) => {
    if (!req.path.startsWith('/api/') || getReady()) return next();

    res.set('X-Application-Status', 'starting');
    res.set('Retry-After', '1');
    res.status(503).json({ error: 'The application is starting up.' });
  };
}
