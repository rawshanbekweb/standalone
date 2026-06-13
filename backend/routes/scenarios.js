import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// GET /api/scenarios
router.get('/', async (req, res) => {
  try {
    const { published } = req.query;
    let sql = "SELECT * FROM scenarios";
    const params = [];

    if (published !== undefined) {
      // published=true: ham active, ham vaqti kelgan scheduled
      sql += ` WHERE published = TRUE AND (
        status = 'active'
        OR (status = 'scheduled' AND (scheduled_start_at IS NULL OR scheduled_start_at <= NOW()))
      )`;
    }

    sql += " ORDER BY created_at DESC";
    const result = await query(sql, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// GET /api/scenarios/:id  (characters, questions, clues birga)
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Noto'g'ri ID" });

    const [scenRes, charRes, qRes, clueRes] = await Promise.all([
      query("SELECT * FROM scenarios WHERE id = $1", [id]),
      query("SELECT * FROM characters WHERE scenario_id = $1 ORDER BY created_at", [id]),
      query("SELECT * FROM questions WHERE scenario_id = $1 ORDER BY created_at", [id]),
      query("SELECT * FROM clues WHERE scenario_id = $1 ORDER BY created_at", [id]),
    ]);

    if (!scenRes.rows[0])
      return res.status(404).json({ error: "Stsenariy topilmadi" });

    res.json({
      ...scenRes.rows[0],
      characters: charRes.rows,
      questions:  qRes.rows,
      clues:      clueRes.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// POST /api/scenarios
router.post('/', requireAuth, async (req, res) => {
  try {
    const { title, description, setting, backgroundImageUrl, totalQuestionsAllowed, finalExplanation } = req.body;
    if (!title) return res.status(400).json({ error: "Sarlavha majburiy" });

    const result = await query(
      `INSERT INTO scenarios (title, description, setting, background_image_url, total_questions_allowed, final_explanation)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [title, description || '', setting || '', backgroundImageUrl || null,
       totalQuestionsAllowed || 10, finalExplanation || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// PATCH /api/scenarios/:id
router.patch('/:id', requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const {
      title, description, setting, backgroundImageUrl,
      culpritCharacterId, totalQuestionsAllowed,
      finalExplanation, correctReasoning,
      status, scheduledStartAt, published,
    } = req.body;

    const result = await query(`
      UPDATE scenarios SET
        title                   = COALESCE($1, title),
        description             = COALESCE($2, description),
        setting                 = COALESCE($3, setting),
        background_image_url    = $4,
        culprit_character_id    = $5,
        total_questions_allowed = COALESCE($6, total_questions_allowed),
        final_explanation       = $7,
        correct_reasoning       = $8,
        status                  = COALESCE($9, status),
        scheduled_start_at      = $10,
        published               = COALESCE($11, published)
      WHERE id = $12 RETURNING *`,
      [
        title, description, setting,
        backgroundImageUrl ?? null,
        culpritCharacterId ?? null,
        totalQuestionsAllowed,
        finalExplanation ?? null,
        correctReasoning ?? null,
        status,
        scheduledStartAt ?? null,
        published ?? null,
        id,
      ]
    );
    if (!result.rows[0]) return res.status(404).json({ error: "Stsenariy topilmadi" });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// PATCH /api/scenarios/:id/publish
router.patch('/:id/publish', requireAuth, async (req, res) => {
  try {
    const { published } = req.body;
    const result = await query(
      "UPDATE scenarios SET published = $1 WHERE id = $2 RETURNING *",
      [published, parseInt(req.params.id, 10)]
    );
    if (!result.rows[0]) return res.status(404).json({ error: "Topilmadi" });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// DELETE /api/scenarios/:id
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    await query("DELETE FROM scenarios WHERE id = $1", [parseInt(req.params.id, 10)]);
    res.sendStatus(204);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

export default router;