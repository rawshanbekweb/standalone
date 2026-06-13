import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { requireAuth } from '../middleware/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const router = Router();

const uploadDir = path.join(__dirname, '../../public/uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const imageFilter = (allowed) => (_req, file, cb) => {
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error('Faqat rasm fayllari qabul qilinadi'));
};

const bgUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => cb(null, `bg_${Date.now()}${path.extname(file.originalname)}`),
  }),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: imageFilter(['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
});

const charUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => cb(null, `char_${Date.now()}${path.extname(file.originalname)}`),
  }),
  limits: { fileSize: 8 * 1024 * 1024 }, // 8 MB
  fileFilter: imageFilter(['image/jpeg', 'image/png', 'image/webp']),
});

// POST /api/upload/background
router.post('/background', requireAuth, bgUpload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Rasm yuklanmadi" });
  res.json({ url: `/uploads/${req.file.filename}` });
});

// POST /api/upload/character
router.post('/character', requireAuth, charUpload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Rasm yuklanmadi" });
  res.json({ url: `/uploads/${req.file.filename}` });
});

export default router;