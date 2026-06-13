import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db.js';

const router = Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ error: "Username va parol talab qilinadi" });

    const result = await query("SELECT * FROM teachers WHERE username = $1", [username]);
    const teacher = result.rows[0];
    if (!teacher)
      return res.status(401).json({ error: "Noto'g'ri login yoki parol" });

    const valid = await bcrypt.compare(password, teacher.password_hash);
    if (!valid)
      return res.status(401).json({ error: "Noto'g'ri login yoki parol" });

    req.session.teacherId = teacher.id;
    req.session.teacherUsername = teacher.username;
    req.session.teacherDisplayName = teacher.display_name;

    res.json({
      id: teacher.id,
      username: teacher.username,
      displayName: teacher.display_name,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

// GET /api/auth/me
router.get('/me', (req, res) => {
  if (!req.session?.teacherId)
    return res.status(401).json({ error: "Kirish talab qilinadi", code: 'UNAUTHORIZED' });

  res.json({
    id: req.session.teacherId,
    username: req.session.teacherUsername,
    displayName: req.session.teacherDisplayName,
  });
});

export default router;