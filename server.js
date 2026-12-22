import('./backend/server.js').catch((error) => {
  console.error('Failed to start the backend:', error);
  process.exitCode = 1;
});
