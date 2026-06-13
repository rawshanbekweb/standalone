# Backend — Detektiv O'yini

Node.js + Express + PostgreSQL API serveri.

## Texnologiyalar

- **Node.js** (ESM modules)
- **Express** 4 — HTTP server
- **PostgreSQL** — pg kutubxonasi orqali
- **express-session** — sessiya boshqaruvi
- **bcryptjs** — parol hashlash
- **multer** — rasm yuklash

## O'rnatish va ishga tushirish

```bash
npm install
cp .env.example .env
# .env faylini tahrirlang
npm run init-db   # Jadvallar + admin foydalanuvchi yaratadi
npm run dev       # Ishlab chiqish rejimi
npm start         # Ishlab chiqarish rejimi
```

## .env fayli

```env
DATABASE_URL=postgresql://user:password@localhost:5432/detective_game
SESSION_SECRET=kamida_32_belgi_uzun_maxfiy_kalit
PORT=5000
FRONTEND_URL=http://localhost:5173
```

## API yo'llari

### Autentifikatsiya
- `POST /api/auth/login` — kirish
- `POST /api/auth/logout` — chiqish
- `GET /api/auth/me` — joriy foydalanuvchi

### Stsenariylar
- `GET /api/scenarios` — ro'yxat (`?published=true`)
- `POST /api/scenarios` — yaratish (auth)
- `GET /api/scenarios/:id` — batafsil (qahramonlar, savollar, iplar bilan)
- `PATCH /api/scenarios/:id` — yangilash (auth)
- `DELETE /api/scenarios/:id` — o'chirish (auth)
- `PATCH /api/scenarios/:id/publish` — nashr/yashirish (auth)

### Qahramonlar
- `GET /api/scenarios/:scenarioId/characters`
- `POST /api/scenarios/:scenarioId/characters` (auth)
- `PATCH /api/scenarios/:scenarioId/characters/:characterId` (auth)
- `DELETE /api/scenarios/:scenarioId/characters/:characterId` (auth)

### Savollar
- `GET /api/scenarios/:scenarioId/questions`
- `POST /api/scenarios/:scenarioId/questions` (auth)
- `PATCH /api/scenarios/:scenarioId/questions/:questionId` (auth)
- `DELETE /api/scenarios/:scenarioId/questions/:questionId` (auth)

### Iplar
- `GET /api/scenarios/:scenarioId/clues`
- `POST /api/scenarios/:scenarioId/clues` (auth)
- `DELETE /api/scenarios/:scenarioId/clues/:clueId` (auth)

### Javoblar
- `GET /api/answers`
- `POST /api/answers` (auth)
- `PATCH /api/answers/:id` (auth)
- `DELETE /api/answers/:id` (auth)

### Sessiyalar
- `POST /api/sessions` — o'yin boshlash
- `GET /api/sessions/:id`
- `POST /api/sessions/:id/ask` — savol berish
- `POST /api/sessions/:id/verdict` — hukm chiqarish

### Rasm yuklash
- `POST /api/upload/background` (auth) — fon rasmi
- `POST /api/upload/character` (auth) — qahramon rasmi

### Statistika
- `GET /api/scenarios/:scenarioId/stats` (auth)

## Ma'lumotlar bazasi sxemasi

`schema.sql` faylida 6 ta jadval:
`teachers`, `scenarios`, `characters`, `questions`, `clues`, `answers`, `sessions`
