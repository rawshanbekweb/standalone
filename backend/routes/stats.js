import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router({ mergeParams: true });


router.get('/', requireAuth, async (req, res) => {
  try {
    const scenarioId = parseInt(req.params.scenarioId, 10);

    const [totalRes, completedRes, correctRes, avgQRes, sessionsRes, avgScoreRes] =
      await Promise.all([
        query("SELECT COUNT(*) FROM sessions WHERE scenario_id = $1", [scenarioId]),
        query("SELECT COUNT(*) FROM sessions WHERE scenario_id = $1 AND submitted_at IS NOT NULL", [scenarioId]),
        query("SELECT COUNT(*) FROM sessions WHERE scenario_id = $1 AND is_correct = TRUE", [scenarioId]),
        query("SELECT AVG(questions_used) FROM sessions WHERE scenario_id = $1 AND submitted_at IS NOT NULL", [scenarioId]),
        query("SELECT clues_discovered FROM sessions WHERE scenario_id = $1 AND submitted_at IS NOT NULL", [scenarioId]),
        query("SELECT AVG(score) FROM sessions WHERE scenario_id = $1 AND submitted_at IS NOT NULL", [scenarioId]),
      ]);

    const totalCluesArr = sessionsRes.rows.map(r => (r.clues_discovered || []).length);
    const avgClues = totalCluesArr.length > 0
      ? totalCluesArr.reduce((a, b) => a + b, 0) / totalCluesArr.length
      : 0;

    res.json({
      totalSessions:       parseInt(totalRes.rows[0].count, 10),
      completedSessions:   parseInt(completedRes.rows[0].count, 10),
      correctVerdicts:     parseInt(correctRes.rows[0].count, 10),
      averageQuestionsUsed: parseFloat(avgQRes.rows[0].avg || '0'),
      averageCluesFound:   avgClues,
      averageScore:        parseFloat(avgScoreRes.rows[0].avg || '0'),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

export default router;