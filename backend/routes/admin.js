import { Router } from 'express';
import bcrypt from 'bcrypt';
import { pool } from '../db.js';
import { toCamel } from '../utils.js';

const router = Router();

// Auth check middleware (used by other routes too)
export function requireAdmin(req, res, next) {
  if (req.session?.adminId) return next();
  res.status(401).json({ error: 'Ruxsat yo\'q', code: 'UNAUTHORIZED' });
}

// GET /api/admin/me
router.get('/me', (req, res) => {
  if (!req.session?.adminId) {
    return res.status(401).json({ error: 'Kirish talab etiladi', code: 'UNAUTHORIZED' });
  }
  res.json({ id: req.session.adminId, username: req.session.adminUsername });
});

// POST /api/admin/login
router.post('/login', async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) return res.status(400).json({ error: 'Parol kiritilmagan' });

    const { rows } = await pool.query('SELECT * FROM admins WHERE username = $1', ['admin']);
    const admin = rows[0];
    if (!admin) return res.status(401).json({ error: 'Noto\'g\'ri parol', code: 'INVALID_PASSWORD' });

    const ok = await bcrypt.compare(password, admin.password);
    if (!ok) return res.status(401).json({ error: 'Noto\'g\'ri parol', code: 'INVALID_PASSWORD' });

    req.session.adminId = admin.id;
    req.session.adminUsername = admin.username;
    res.json({ ok: true, username: admin.username });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server xatosi' });
  }
});

// POST /api/admin/logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => {});
  res.json({ ok: true });
});

// GET /api/admin/sessions  (all sessions with scenario title)
router.get('/sessions', requireAdmin, async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT
        s.*,
        sc.title AS scenario_title
      FROM sessions s
      LEFT JOIN scenarios sc ON s.scenario_id = sc.id
      ORDER BY s.created_at DESC
    `);
    res.json(rows.map(toCamel));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server xatosi' });
  }
});

export default router;