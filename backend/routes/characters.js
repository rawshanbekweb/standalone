import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router({ mergeParams: true });

router.get('/', async (req, res) => {
  try {
    const scenarioId = parseInt(req.params.scenarioId, 10);
    const result = await query(
      "SELECT * FROM characters WHERE scenario_id = $1 ORDER BY created_at",
      [scenarioId]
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
    const { name, role, appearanceDescription, backstory, isCulprit, spriteStyle, imageUrl } = req.body;
    if (!name) return res.status(400).json({ error: "Ism majburiy" });

    const result = await query(
      `INSERT INTO characters (scenario_id, name, role, appearance_description, backstory, is_culprit, sprite_style, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [scenarioId, name, role || '', appearanceDescription || '', backstory || '',
       isCulprit || false, spriteStyle || 'detective', imageUrl || null]
    );

    // Aybdor belgilansa scenarioga yoz
    if (isCulprit) {
      await query(
        "UPDATE scenarios SET culprit_character_id = $1 WHERE id = $2",
        [result.rows[0].id, scenarioId]
      );
    }

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

router.patch('/:characterId', requireAuth, async (req, res) => {
  try {
    const scenarioId  = parseInt(req.params.scenarioId, 10);
    const characterId = parseInt(req.params.characterId, 10);
    const { name, role, appearanceDescription, backstory, isCulprit, spriteStyle, imageUrl } = req.body;

    const result = await query(
      `UPDATE characters SET
        name                   = COALESCE($1, name),
        role                   = COALESCE($2, role),
        appearance_description = COALESCE($3, appearance_description),
        backstory              = COALESCE($4, backstory),
        is_culprit             = COALESCE($5, is_culprit),
        sprite_style           = COALESCE($6, sprite_style),
        image_url              = COALESCE($7, image_url)
       WHERE id = $8 AND scenario_id = $9 RETURNING *`,
      [name, role, appearanceDescription, backstory, isCulprit,
       spriteStyle, imageUrl, characterId, scenarioId]
    );
    if (!result.rows[0]) return res.status(404).json({ error: "Qahramon topilmadi" });

    // isCulprit o'zgarsa scenarioda ham yangilash
    if (isCulprit === true) {
      await query(
        "UPDATE scenarios SET culprit_character_id = $1 WHERE id = $2",
        [characterId, scenarioId]
      );
    } else if (isCulprit === false) {
      await query(
        "UPDATE scenarios SET culprit_character_id = NULL WHERE id = $1 AND culprit_character_id = $2",
        [scenarioId, characterId]
      );
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

router.delete('/:characterId', requireAuth, async (req, res) => {
  try {
    const scenarioId  = parseInt(req.params.scenarioId, 10);
    const characterId = parseInt(req.params.characterId, 10);
    const result = await query(
      "DELETE FROM characters WHERE id = $1 AND scenario_id = $2 RETURNING id",
      [characterId, scenarioId]
    );
    if (!result.rows[0]) return res.status(404).json({ error: "Qahramon topilmadi" });
    res.sendStatus(204);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

export default router;