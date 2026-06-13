import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router({ mergeParams: true });

router.get('/', async (req, res) => {
  try {
    const result = await query(
      "SELECT * FROM questions WHERE scenario_id = $1 ORDER BY created_at",
      [parseInt(req.params.scenarioId, 10)]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const scenarioId = parseInt(req.params.scenarioId, 10);
    const { questionText, targetCharacterId, isUniversal } = req.body;
    if (!questionText) return res.status(400).json({ error: "Savol matni majburiy" });

    const result = await query(
      `INSERT INTO questions (scenario_id, question_text, target_character_id, is_universal)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [scenarioId, questionText, targetCharacterId || null, isUniversal || false]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

router.patch('/:questionId', requireAuth, async (req, res) => {
  try {
    const scenarioId = parseInt(req.params.scenarioId, 10);
    const questionId = parseInt(req.params.questionId, 10);
    const { questionText, targetCharacterId, isUniversal } = req.body;

    const result = await query(
      `UPDATE questions SET
        question_text       = COALESCE($1, question_text),
        target_character_id = COALESCE($2, target_character_id),
        is_universal        = COALESCE($3, is_universal)
       WHERE id = $4 AND scenario_id = $5 RETURNING *`,
      [questionText, targetCharacterId, isUniversal, questionId, scenarioId]
    );
    if (!result.rows[0]) return res.status(404).json({ error: "Savol topilmadi" });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

router.delete('/:questionId', requireAuth, async (req, res) => {
  try {
    const result = await query(
      "DELETE FROM questions WHERE id = $1 AND scenario_id = $2 RETURNING id",
      [parseInt(req.params.questionId, 10), parseInt(req.params.scenarioId, 10)]
    );
    if (!result.rows[0]) return res.status(404).json({ error: "Savol topilmadi" });
    res.sendStatus(204);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

export default router;