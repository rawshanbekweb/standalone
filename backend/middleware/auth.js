export function requireAuth(req, res, next) {
  if (!req.session?.teacherId) {
    return res.status(401).json({ error: 'Kirish talab qilinadi', code: 'UNAUTHORIZED' });
  }
  next();
}