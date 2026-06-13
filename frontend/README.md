# Frontend — Detektiv O'yini

React + Vite + Ant Design + Tailwind CSS.

## Texnologiyalar

- **React** 18 + **Vite** 5
- **Ant Design** 5 — UI komponentlari
- **Tailwind CSS** 3 — utility klasslar (preflight o'chirilgan)
- **React Router** 6 — yo'naltirish
- **TanStack React Query** 5 — server holat
- **Framer Motion** — animatsiyalar

## O'rnatish va ishga tushirish

```bash
npm install
npm run dev    # http://localhost:5173
npm run build  # Ishlab chiqarish uchun yig'ish
```

## Sahifalar

### O'quvchi sahifalari
| Yo'l | Komponent | Tavsif |
|------|-----------|--------|
| `/` | Lobby | Ism kiriting, stsenariy tanlang |
| `/play/:scenarioId` | Game | Vizual roman o'yini |
| `/play/:scenarioId/hukm` | Verdict | Jinoyatchi kim? |
| `/play/:scenarioId/natija` | Result | Yakuniy natija |

### O'qituvchi sahifalari
| Yo'l | Komponent | Tavsif |
|------|-----------|--------|
| `/admin/login` | Login | Tizimga kirish |
| `/admin` | Dashboard | Stsenariylar paneli |
| `/admin/scenarios/new` | ScenarioEditor | Yangi stsenariy |
| `/admin/scenarios/:id` | ScenarioEditor | Tahrirlash (5 tab) |
| `/admin/scenarios/:id/stats` | ScenarioStats | Statistika |
| `/admin/scenarios/:id/characters/new` | CharacterImageCreator | Rasm orqali qahramon |

## Sozlamalar

`vite.config.js` da `/api` va `/uploads` so'rovlari backend portiga (`5000`) yo'naltiriladi.

Tailwind `preflight` o'chirilgan — Ant Design bilan ziddiyatsiz ishlaydi.
