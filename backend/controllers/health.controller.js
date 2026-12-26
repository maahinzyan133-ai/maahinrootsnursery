
export function createHealthController(getReady) {
  return async (_req, res) => {
    const ready = getReady();

    res.status(ready ? 200 : 503).json({
      status: ready ? 'ok' : 'starting',
      database: ready ? 'ready' : 'unavailable',
      sessionStore: ready ? 'ready' : 'unavailable',
      timestamp: new Date().toISOString(),
    });
  };
}
