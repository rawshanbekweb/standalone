import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { questionId, characterId } = req.query;
    let sql = "SELECT * FROM answers WHERE 1=1";
    const params = [];
    let i = 1;
    if (questionId) { sql += ` AND question_id = $${i++}`;  params.push(parseInt(questionId, 10)); }
    if (characterId) { sql += ` AND character_id = $${i++}`; params.push(parseInt(characterId, 10)); }
    sql += " ORDER BY created_at";
    const result = await query(sql, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { questionId, characterId, responseText, revealsClue, clueId } = req.body;
    if (!questionId || !characterId || !responseText)
      return res.status(400).json({ error: "questionId, characterId, responseText majburiy" });

    const result = await query(
      `INSERT INTO answers (question_id, character_id, response_text, reveals_clue, clue_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [questionId, characterId, responseText,
       revealsClue || false, revealsClue && clueId ? clueId : null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

router.patch('/:id', requireAuth, async (req, res) => {
  try {
    const { responseText, revealsClue, clueId } = req.body;
    const result = await query(
      `UPDATE answers SET
        response_text = COALESCE($1, response_text),
        reveals_clue  = COALESCE($2, reveals_clue),
        clue_id       = $3
       WHERE id = $4 RETURNING *`,
      [responseText, revealsClue,
       revealsClue && clueId ? clueId : null,
       parseInt(req.params.id, 10)]
    );
    if (!result.rows[0]) return res.status(404).json({ error: "Javob topilmadi" });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const result = await query(
      "DELETE FROM answers WHERE id = $1 RETURNING id",
      [parseInt(req.params.id, 10)]
    );
    if (!result.rows[0]) return res.status(404).json({ error: "Javob topilmadi" });
    res.sendStatus(204);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

export default router;