import('./backend/server.js').catch((error) => {
  console.error('Backend startup failed:', error);
  process.exit(1);
});
