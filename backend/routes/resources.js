import { Router } from 'express';
import { pool } from '../db.js';
import { toCamel } from '../utils.js';
import { requireAdmin } from './admin.js';


export const charactersRouter = Router({ mergeParams: true });

charactersRouter.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM characters WHERE scenario_id=$1 ORDER BY id',
      [parseInt(req.params.scenarioId)]
    );
    res.json(rows.map(toCamel));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

charactersRouter.post('/', requireAdmin, async (req, res) => {
  try {
    const { name, role, bio, spriteStyle, imageUrl, isCulprit } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO characters (scenario_id, name, role, bio, sprite_style, image_url, is_culprit)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [parseInt(req.params.scenarioId), name, role || null, bio || null,
       spriteStyle || 'detective', imageUrl || null, isCulprit || false]
    );
    res.status(201).json(toCamel(rows[0]));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

charactersRouter.patch('/:charId', requireAdmin, async (req, res) => {
  try {
    const { name, role, bio, spriteStyle, imageUrl, isCulprit } = req.body;
    const { rows } = await pool.query(
      `UPDATE characters SET
         name=$1, role=$2, bio=$3, sprite_style=$4, image_url=$5, is_culprit=$6
       WHERE id=$7 AND scenario_id=$8 RETURNING *`,
      [name, role || null, bio || null, spriteStyle || 'detective',
       imageUrl || null, isCulprit || false,
       parseInt(req.params.charId), parseInt(req.params.scenarioId)]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Topilmadi' });
    res.json(toCamel(rows[0]));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

charactersRouter.delete('/:charId', requireAdmin, async (req, res) => {
  try {
    await pool.query(
      'DELETE FROM characters WHERE id=$1 AND scenario_id=$2',
      [parseInt(req.params.charId), parseInt(req.params.scenarioId)]
    );
    res.status(204).end();
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── Questions ───────────────────────────────────────────────────────────────

export const questionsRouter = Router({ mergeParams: true });

questionsRouter.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM questions WHERE scenario_id=$1 ORDER BY id',
      [parseInt(req.params.scenarioId)]
    );
    res.json(rows.map(toCamel));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export const questionsStandaloneRouter = Router();

questionsStandaloneRouter.post('/', requireAdmin, async (req, res) => {
  try {
    const { scenarioId, questionText, isUniversal, targetCharacterId } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO questions (scenario_id, question_text, is_universal, target_character_id)
       VALUES ($1,$2,$3,$4) RETURNING *`,
      [scenarioId, questionText, isUniversal || false, targetCharacterId || null]
    );
    res.status(201).json(toCamel(rows[0]));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

questionsStandaloneRouter.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const { questionText, isUniversal, targetCharacterId } = req.body;
    const { rows } = await pool.query(
      `UPDATE questions SET
         question_text=$1, is_universal=$2, target_character_id=$3
       WHERE id=$4 RETURNING *`,
      [questionText, isUniversal || false, targetCharacterId || null, parseInt(req.params.id)]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Topilmadi' });
    res.json(toCamel(rows[0]));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

questionsStandaloneRouter.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM questions WHERE id=$1', [parseInt(req.params.id)]);
    res.status(204).end();
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── Answers ─────────────────────────────────────────────────────────────────

export const answersRouter = Router();

answersRouter.get('/', async (req, res) => {
  try {
    const { questionId } = req.query;
    if (!questionId) return res.status(400).json({ error: 'questionId kerak' });
    const { rows } = await pool.query(
      'SELECT * FROM answers WHERE question_id=$1 ORDER BY id',
      [parseInt(questionId)]
    );
    res.json(rows.map(toCamel));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

answersRouter.post('/', requireAdmin, async (req, res) => {
  try {
    const { questionId, characterId, responseText, revealsClue, clueId } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO answers (question_id, character_id, response_text, reveals_clue, clue_id)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [questionId, characterId, responseText, revealsClue || false,
       revealsClue && clueId ? clueId : null]
    );
    res.status(201).json(toCamel(rows[0]));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

answersRouter.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const { responseText, revealsClue, clueId } = req.body;
    const { rows } = await pool.query(
      `UPDATE answers SET
         response_text=$1, reveals_clue=$2, clue_id=$3
       WHERE id=$4 RETURNING *`,
      [responseText, revealsClue || false,
       revealsClue && clueId ? clueId : null,
       parseInt(req.params.id)]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Topilmadi' });
    res.json(toCamel(rows[0]));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

answersRouter.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM answers WHERE id=$1', [parseInt(req.params.id)]);
    res.status(204).end();
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── Clues ───────────────────────────────────────────────────────────────────

export const cluesRouter = Router({ mergeParams: true });

cluesRouter.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM clues WHERE scenario_id=$1 ORDER BY id',
      [parseInt(req.params.scenarioId)]
    );
    res.json(rows.map(toCamel));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export const cluesStandaloneRouter = Router();

cluesStandaloneRouter.post('/', requireAdmin, async (req, res) => {
  try {
    const { scenarioId, clueText } = req.body;
    const { rows } = await pool.query(
      'INSERT INTO clues (scenario_id, clue_text) VALUES ($1,$2) RETURNING *',
      [scenarioId, clueText]
    );
    res.status(201).json(toCamel(rows[0]));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

cluesStandaloneRouter.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM clues WHERE id=$1', [parseInt(req.params.id)]);
    res.status(204).end();
  } catch (err) { res.status(500).json({ error: err.message }); }
});