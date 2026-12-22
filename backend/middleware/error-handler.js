import ApiError from '../errors/ApiError.js';

export function notFoundHandler(req, _res, next) {
  if (req.path.startsWith('/api/') || !['GET', 'HEAD'].includes(req.method)) {
    return next(new ApiError(404, 'API endpoint not found.'));
  }
  next();
}

export function errorHandler(error, _req, res, _next) {
  if (error instanceof ApiError) {
    return res.status(error.status).json({ error: error.message });
  }
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'Blog videos must be 50 MB or smaller.' });
  }
  if (typeof error.code === 'string' && error.code.startsWith('LIMIT_')) {
    return res.status(422).json({ error: 'The blog video upload is invalid or contains too many fields.' });
  }
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'A product with this SKU already exists.' });
  }
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ error: 'A valid JSON request body is required.' });
  }
  console.error(error);
  res.status(500).json({ error: 'The server could not complete the request.' });
}
