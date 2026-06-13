import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router({ mergeParams: true });

router.get('/', async (req, res) => {
  try {
    const result = await query(
      "SELECT * FROM clues WHERE scenario_id = $1 ORDER BY created_at",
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
    const { clueText } = req.body;
    if (!clueText) return res.status(400).json({ error: "Ip matni majburiy" });

    const result = await query(
      "INSERT INTO clues (scenario_id, clue_text) VALUES ($1, $2) RETURNING *",
      [parseInt(req.params.scenarioId, 10), clueText]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

router.delete('/:clueId', requireAuth, async (req, res) => {
  try {
    const result = await query(
      "DELETE FROM clues WHERE id = $1 AND scenario_id = $2 RETURNING id",
      [parseInt(req.params.clueId, 10), parseInt(req.params.scenarioId, 10)]
    );
    if (!result.rows[0]) return res.status(404).json({ error: "Ip topilmadi" });
    res.sendStatus(204);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

export default router;