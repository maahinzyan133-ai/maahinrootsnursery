import ApiError from '../errors/ApiError.js';

export function requireAdmin(req, _res, next) {
  if (!req.session?.admin) {
    return next(new ApiError(401, 'Please sign in as an administrator.'));
  }
  next();
}
