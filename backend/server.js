import express from 'express';
import cors from 'cors';
import session from 'express-session';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import authRouter from './routes/auth.js';
import scenariosRouter from './routes/scenarios.js';
import charactersRouter from './routes/characters.js';
import questionsRouter from './routes/questions.js';
import cluesRouter from './routes/clues.js';
import answersRouter from './routes/answers.js';
import sessionsRouter from './routes/sessions.js';
import uploadRouter from './routes/upload.js';
import statsRouter from './routes/stats.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5000;

if (!process.env.SESSION_SECRET) {
  console.error('SESSION_SECRET muhit o\'zgaruvchisi kerak. .env faylini tekshiring.');
  process.exit(1);
}

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 * 7,
  },
}));

app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

app.use('/api/auth', authRouter);
app.use('/api/scenarios', scenariosRouter);
app.use('/api/scenarios/:scenarioId/characters', charactersRouter);
app.use('/api/scenarios/:scenarioId/questions', questionsRouter);
app.use('/api/scenarios/:scenarioId/clues', cluesRouter);
app.use('/api/scenarios/:scenarioId/stats', statsRouter);
app.use('/api/answers', answersRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/api/upload', uploadRouter);

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Server ishlamoqda: http://localhost:${PORT}`);
});
