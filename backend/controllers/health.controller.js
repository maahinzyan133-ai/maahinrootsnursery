export function createHealthController(getReady) {
  return (_req, res) => {
    const ready = getReady();
    res.status(ready ? 200 : 503).json({
      status: ready ? 'ok' : 'starting',
      database: ready ? 'ready' : 'unavailable',
    });
  };
}
