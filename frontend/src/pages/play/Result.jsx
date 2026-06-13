import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../api/client.js';

function AnimatedScore({ target, delay = 0, color }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => {
      let current = 0;
      const step = Math.max(1, Math.ceil(target / 35));
      ref.current = setInterval(() => {
        current = Math.min(current + step, target);
        setVal(current);
        if (current >= target) clearInterval(ref.current);
      }, 28);
    }, delay);
    return () => { clearTimeout(t); clearInterval(ref.current); };
  }, [target, delay]);

  return <span style={{ color }}>{val}</span>;
}

function ScoreBar({ label, score, maxScore, color, delay }) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setWidth((score / maxScore) * 100), delay + 200);
    return () => clearTimeout(t);
  }, [score, maxScore, delay]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>{label}</span>
        <span style={{ fontSize: 13, fontWeight: 700, color }}>
          <AnimatedScore target={score} delay={delay} color={color} /> / {maxScore}
        </span>
      </div>
      <div style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.07)', overflow: 'hidden' }}>
        <div style={{
          height: '100%', borderRadius: 3, background: color,
          width: `${width}%`, transition: 'width 0.8s cubic-bezier(0.34,1.56,0.64,1)',
        }} />
      </div>
    </div>
  );
}

function CharCard({ char, label, highlight }) {
  const colors = {
    detective: '#3b82f6', suspect: '#f59e0b', witness: '#22c55e',
    villain: '#ef4444', official: '#8b5cf6', default: '#6b7280',
  };
  const c = colors[char?.spriteStyle] || colors.default;

  return (
    <div style={{
      background: 'rgba(255,255,255,0.04)',
      border: `1px solid ${highlight}30`,
      borderRadius: 14, padding: '16px 20px',
      textAlign: 'center', minWidth: 140,
    }}>
      <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>{label}</p>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
        {char?.imageUrl ? (
          <div style={{ width: 52, height: 68, borderRadius: 10, overflow: 'hidden' }}>
            <img src={char.imageUrl} alt={char.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        ) : (
          <div style={{ width: 52, height: 68, borderRadius: 10, background: `${c}18`, border: `1px solid ${c}30`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', padding: '0 0 6px' }}>
            <div style={{ width: 18, height: 18, borderRadius: '50%', background: c, marginBottom: 3 }} />
            <div style={{ width: 26, height: 24, borderRadius: '5px 5px 0 0', background: c, opacity: 0.8 }} />
          </div>
        )}
      </div>
      <p style={{ fontWeight: 700, color: highlight, fontSize: 15, margin: 0 }}>{char?.name || 'Noma\'lum'}</p>
    </div>
  );
}

export default function Result() {
  const { scenarioId } = useParams();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [scenario, setScenario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [revealed, setRevealed] = useState(false);

  const sessionId = localStorage.getItem(`session_${scenarioId}`);

  useEffect(() => {
    if (!sessionId) { navigate(`/play/${scenarioId}`); return; }
    Promise.all([api.getSession(sessionId), api.getScenario(scenarioId)])
      .then(([sess, sc]) => {
        if (!sess.submittedAt) { navigate(`/play/${scenarioId}/verdict`); return; }
        setSession(sess);
        setScenario(sc);
        setTimeout(() => setRevealed(true), 300);
      })
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [scenarioId]);

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#060c18', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid rgba(59,130,246,0.3)', borderTopColor: '#3b82f6', animation: 'spin 0.8s linear infinite' }} />
    </div>
  );

  if (!session || !scenario) return null;

  const correct = session.isCorrect;
  const total = session.score ?? 0;
  const suspectScore = session.suspectScore ?? (correct ? 50 : 0);
  const reasoningScore = session.reasoningScore ?? (total - suspectScore);
  const cluesFound = Array.isArray(session.cluesDiscovered) ? session.cluesDiscovered.length : 0;
  const totalClues = scenario.clues?.length || 0;

  const grade =
    total >= 85 ? { label: 'Ajoyib detektiv!', color: '#22c55e', icon: '🏆', glow: 'rgba(34,197,94,0.15)' } :
    total >= 65 ? { label: 'Yaxshi ish!',      color: '#3b82f6', icon: '🎖️', glow: 'rgba(59,130,246,0.15)' } :
    total >= 40 ? { label: 'Qoniqarli',         color: '#f59e0b', icon: '📋', glow: 'rgba(245,158,11,0.12)' } :
    {              label: 'Mashq kerak',         color: '#ef4444', icon: '📚', glow: 'rgba(239,68,68,0.12)' };

  const culpritChar = scenario.characters?.find(c => c.id === scenario.culpritCharacterId);
  const chosenChar = scenario.characters?.find(c => c.id === session.selectedCulpritId);

  return (
    <div style={{
      minHeight: '100vh', background: '#060c18',
      fontFamily: "'Georgia', serif",
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '32px 24px', position: 'relative',
    }}>
      <style>{`
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes bounceIn { 0%{transform:scale(0)} 60%{transform:scale(1.15)} 80%{transform:scale(0.95)} 100%{transform:scale(1)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      {/* Glow background */}
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 30%, ${grade.glow}, transparent 55%)`, pointerEvents: 'none' }} />

      <div style={{
        position: 'relative', zIndex: 1,
        width: '100%', maxWidth: 580,
        opacity: revealed ? 1 : 0,
        transform: revealed ? 'none' : 'translateY(12px)',
        transition: 'opacity 0.6s ease-out, transform 0.6s ease-out',
      }}>

        {/* Grade header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 64, marginBottom: 14, display: 'inline-block', animation: revealed ? 'bounceIn 0.6s ease-out 0.3s both' : 'none' }}>
            {grade.icon}
          </div>
          <h1 style={{ fontSize: 30, fontWeight: 900, color: grade.color, marginBottom: 8 }}>
            {grade.label}
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>
            {correct ? '✓ To\'g\'ri aybdorni aniqladingiz!' : '✗ Aybdor boshqa shaxs edi'}
          </p>
        </div>

        {/* Score cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 20 }}>
          {[
            { label: 'Aybdor', score: suspectScore, max: 50, color: correct ? '#4ade80' : '#f87171', delay: 400 },
            { label: 'Mantiq', score: reasoningScore, max: 50, color: '#60a5fa', delay: 650 },
            { label: 'Jami', score: total, max: 100, color: grade.color, delay: 900 },
          ].map(({ label, score, max, color, delay }) => (
            <div key={label} style={{
              background: 'rgba(255,255,255,0.04)', border: `1px solid ${color}25`,
              borderRadius: 14, padding: '16px 12px', textAlign: 'center',
            }}>
              <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 8 }}>{label}</div>
              <div style={{ fontSize: 30, fontWeight: 900, lineHeight: 1 }}>
                <AnimatedScore target={score} delay={delay} color={color} />
                <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.2)', fontWeight: 400 }}> /{max}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Score bars */}
        <div style={{
          background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 14, padding: '18px 20px', marginBottom: 16,
          display: 'flex', flexDirection: 'column', gap: 14,
        }}>
          <ScoreBar label="Aybdor (50 ball)" score={suspectScore} maxScore={50} color={correct ? '#4ade80' : '#f87171'} delay={400} />
          <ScoreBar label="Mantiq (50 ball)" score={reasoningScore} maxScore={50} color="#60a5fa" delay={650} />
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 14 }}>
            <ScoreBar label="Jami (100 ball)" score={total} maxScore={100} color={grade.color} delay={900} />
          </div>
        </div>

        {/* Characters comparison */}
        <div style={{
          background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 14, padding: 18, marginBottom: 16,
        }}>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            {!correct && chosenChar && (
              <CharCard char={chosenChar} label="Siz tanladingiz" highlight="#f87171" />
            )}
            <CharCard char={culpritChar} label="Haqiqiy aybdor" highlight={correct ? '#4ade80' : '#fbbf24'} />
          </div>
        </div>

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 11, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Topilgan iplar</span>
            <span style={{ fontSize: 15, fontWeight: 700, color: '#fbbf24' }}>{cluesFound} / {totalClues}</span>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 11, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Berilgan savollar</span>
            <span style={{ fontSize: 15, fontWeight: 700, color: '#60a5fa' }}>{session.questionsUsed} / {session.questionsAllowed}</span>
          </div>
        </div>

        {/* Final explanation */}
        {scenario.finalExplanation && (
          <div style={{
            background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 14, padding: 18, marginBottom: 20,
          }}>
            <p style={{ fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 10 }}>
              Voqeaning haqiqiy sababi
            </p>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, lineHeight: 1.8, margin: 0 }}>
              {scenario.finalExplanation}
            </p>
          </div>
        )}

        {/* Student reasoning display */}
        {session.studentReasoning && (
          <div style={{
            background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.15)',
            borderRadius: 14, padding: 18, marginBottom: 20,
          }}>
            <p style={{ fontSize: 10, fontWeight: 700, color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 10 }}>
              Sizning mantiqingiz
            </p>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13, lineHeight: 1.7, margin: 0, fontStyle: 'italic' }}>
              "{session.studentReasoning}"
            </p>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            onClick={() => { localStorage.removeItem(`session_${scenarioId}`); navigate('/'); }}
            style={{
              flex: 1, padding: '13px 0', borderRadius: 11,
              background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
              color: 'rgba(255,255,255,0.7)', fontWeight: 600, fontSize: 14,
              cursor: 'pointer', fontFamily: "'Georgia', serif",
            }}
          >
            Bosh sahifa
          </button>
          <button
            onClick={() => { localStorage.removeItem(`session_${scenarioId}`); navigate(`/play/${scenarioId}`); }}
            style={{
              flex: 1, padding: '13px 0', borderRadius: 11, border: 'none',
              background: `linear-gradient(135deg,${grade.color === '#22c55e' ? '#16a34a,#15803d' : '#1d4ed8,#4f46e5'})`,
              color: '#fff', fontWeight: 700, fontSize: 14,
              cursor: 'pointer', fontFamily: "'Georgia', serif",
            }}
          >
            🔄 Qayta o'ynash
          </button>
        </div>
      </div>
    </div>
  );
}