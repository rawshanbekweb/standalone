import { Router } from 'express';
import { query } from '../db.js';

const router = Router();

// Reasoning ball hisoblash (0–50)
function calcReasoningScore(correctReasoning, studentReasoning) {
  if (!correctReasoning || !studentReasoning) return 0;
  const tokenize = text => new Set(
    text.toLowerCase().replace(/[^\w\s]/g, ' ').split(/\s+/).filter(w => w.length > 2)
  );
  const correct = tokenize(correctReasoning);
  const student = tokenize(studentReasoning);
  const overlap = [...student].filter(w => correct.has(w)).length;
  return Math.min(50, Math.round((overlap / Math.max(correct.size, 1)) * 50));
}

// POST /api/sessions
router.post('/', async (req, res) => {
  try {
    const { scenarioId, studentName } = req.body;
    if (!scenarioId || !studentName)
      return res.status(400).json({ error: "scenarioId va studentName majburiy" });

    const scenRes = await query("SELECT * FROM scenarios WHERE id = $1", [scenarioId]);
    const scenario = scenRes.rows[0];
    if (!scenario)
      return res.status(404).json({ code: "SCENARIO_NOT_FOUND", message: "Stsenariy topilmadi" });

    const isActive =
      scenario.status === 'active' ||
      (scenario.status === 'scheduled' &&
        scenario.scheduled_start_at &&
        new Date(scenario.scheduled_start_at) <= new Date());

    if (!isActive)
      return res.status(403).json({ code: "SCENARIO_NOT_ACTIVE", message: "Stsenariy faol emas" });

    const result = await query(
      `INSERT INTO sessions (scenario_id, student_name, questions_allowed, questions_asked)
       VALUES ($1, $2, $3, '[]') RETURNING *`,
      [scenarioId, studentName, scenario.total_questions_allowed]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// GET /api/sessions/:id
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await query("SELECT * FROM sessions WHERE id = $1", [id]);
    if (!result.rows[0])
      return res.status(404).json({ code: "SESSION_NOT_FOUND", message: "Sessiya topilmadi" });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// POST /api/sessions/:id/ask
router.post('/:id/ask', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { questionId, characterId } = req.body;
    if (!questionId || !characterId)
      return res.status(400).json({ error: "questionId va characterId majburiy" });

    const sessRes = await query("SELECT * FROM sessions WHERE id = $1", [id]);
    const session = sessRes.rows[0];
    if (!session)
      return res.status(404).json({ code: "SESSION_NOT_FOUND", message: "Sessiya topilmadi" });
    if (session.submitted_at)
      return res.status(400).json({ code: "VERDICT_ALREADY_SUBMITTED", message: "Hukm allaqachon yuborilgan" });
    if (session.questions_used >= session.questions_allowed)
      return res.status(400).json({ code: "Q_LIMIT_REACHED", message: "Barcha savollaringizdan foydalandingiz." });

    const [charRes, qRes] = await Promise.all([
      query("SELECT * FROM characters WHERE id = $1", [characterId]),
      query("SELECT * FROM questions WHERE id = $1", [questionId]),
    ]);
    const character = charRes.rows[0];
    const question  = qRes.rows[0];

    if (!character) return res.status(404).json({ error: "Qahramon topilmadi" });
    if (!question)  return res.status(404).json({ error: "Savol topilmadi" });
    if (!question.is_universal && question.target_character_id !== parseInt(characterId))
      return res.status(400).json({ code: "Q_NOT_AVAILABLE", message: "Bu savol bu shaxsga tegishli emas" });

    const answerRes = await query(
      "SELECT * FROM answers WHERE question_id = $1 AND character_id = $2",
      [questionId, characterId]
    );
    const answer = answerRes.rows[0];
    if (!answer)
      return res.status(400).json({ code: "Q_NOT_AVAILABLE", message: "Bu personajda ushbu savolga javob belgilanmagan." });

    // Ip topilishini tekshirish
    let clueDiscovered = null;
    let clueText = null;
    const existingClues = session.clues_discovered || [];

    if (answer.reveals_clue && answer.clue_id && !existingClues.includes(answer.clue_id)) {
      const clueRes = await query("SELECT * FROM clues WHERE id = $1", [answer.clue_id]);
      const clue = clueRes.rows[0];
      if (clue) {
        clueDiscovered = { id: clue.id, clueText: clue.clue_text };
        clueText = clue.clue_text;
      }
    }

    const existingAsked = Array.isArray(session.questions_asked) ? session.questions_asked : [];
    const newQuestionsAsked = [
      ...existingAsked,
      {
        questionId:   question.id,
        characterId:  character.id,
        characterName: character.name,
        questionText: question.question_text,
        responseText: answer.response_text,
        clueDiscovered: clueDiscovered?.id ?? null,
        askedAt: new Date().toISOString(),
      },
    ];

    const clueUpdate = clueDiscovered
      ? `clues_discovered = array_append(clues_discovered, ${clueDiscovered.id}),`
      : '';

    await query(
      `UPDATE sessions SET
        questions_used  = questions_used + 1,
        ${clueUpdate}
        questions_asked = $1
       WHERE id = $2`,
      [JSON.stringify(newQuestionsAsked), id]
    );

    res.json({
      characterId:   character.id,
      characterName: character.name,
      questionText:  question.question_text,
      responseText:  answer.response_text,
      clueDiscovered,
      clueText,
      questionsRemaining: session.questions_allowed - session.questions_used - 1,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// POST /api/sessions/:id/verdict
router.post('/:id/verdict', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { suspectId, selectedCulpritId, studentReasoning } = req.body;
    const culpritId = suspectId || selectedCulpritId;
    if (!culpritId) return res.status(400).json({ error: "suspectId majburiy" });

    const sessRes = await query("SELECT * FROM sessions WHERE id = $1", [id]);
    const session = sessRes.rows[0];
    if (!session)
      return res.status(404).json({ code: "SESSION_NOT_FOUND", message: "Sessiya topilmadi" });
    if (session.submitted_at)
      return res.status(400).json({ code: "VERDICT_ALREADY_SUBMITTED", message: "Hukm allaqachon yuborilgan" });

    const scenRes = await query("SELECT * FROM scenarios WHERE id = $1", [session.scenario_id]);
    const scenario = scenRes.rows[0];

    const isCorrect   = scenario.culprit_character_id === parseInt(culpritId);
    const suspectScore   = isCorrect ? 50 : 0;
    const reasoningScore = calcReasoningScore(scenario.correct_reasoning, studentReasoning);
    const totalScore     = suspectScore + reasoningScore;

    const updateRes = await query(
      `UPDATE sessions SET
        selected_culprit_id = $1,
        student_reasoning   = $2,
        is_correct          = $3,
        suspect_score       = $4,
        reasoning_score     = $5,
        score               = $6,
        submitted_at        = NOW()
       WHERE id = $7 RETURNING *`,
      [culpritId, studentReasoning || '', isCorrect,
       suspectScore, reasoningScore, totalScore, id]
    );

    res.json(updateRes.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});


router.get('/scenario/:scenarioId', async (req, res) => {
  try {
    const result = await query(
      "SELECT * FROM sessions WHERE scenario_id = $1 ORDER BY created_at DESC",
      [parseInt(req.params.scenarioId, 10)]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

export default router;