import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../api/client.js';

function CharAvatar({ char }) {
  const colors = {
    detective: '#3b82f6', suspect: '#f59e0b', witness: '#22c55e',
    villain: '#ef4444', official: '#8b5cf6', default: '#6b7280',
  };
  const c = colors[char.spriteStyle] || colors.default;

  if (char.imageUrl) return (
    <div style={{ width: 52, height: 68, borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}>
      <img src={char.imageUrl} alt={char.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
  );
  return (
    <div style={{ width: 52, height: 68, borderRadius: 10, background: `${c}18`, border: `1px solid ${c}30`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', padding: '0 0 6px', flexShrink: 0 }}>
      <div style={{ width: 18, height: 18, borderRadius: '50%', background: c, marginBottom: 3 }} />
      <div style={{ width: 26, height: 24, borderRadius: '5px 5px 0 0', background: c, opacity: 0.8 }} />
    </div>
  );
}

export default function Verdict() {
  const { scenarioId } = useParams();
  const navigate = useNavigate();

  const [scenario, setScenario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [reasoning, setReasoning] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const sessionId = localStorage.getItem(`session_${scenarioId}`);

  useEffect(() => {
    if (!sessionId) { navigate(`/play/${scenarioId}`); return; }
    api.getScenario(scenarioId)
      .then(setScenario)
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [scenarioId]);

  const handleSubmit = async () => {
    if (!selected) { setError('Aybdorni tanlang'); return; }
    if (reasoning.trim().length < 10) { setError("Mantiqingizni yozing (kamida 10 ta belgi)"); return; }
    setError('');
    setSubmitting(true);
    try {
      await api.submitVerdict(sessionId, { selectedCulpritId: selected, studentReasoning: reasoning });
      navigate(`/play/${scenarioId}/result`);
    } catch (err) {
      if (err.code === 'VERDICT_ALREADY_SUBMITTED') {
        navigate(`/play/${scenarioId}/result`);
      } else {
        setError(err.message || 'Xato yuz berdi');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#060c18', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid rgba(59,130,246,0.3)', borderTopColor: '#3b82f6', animation: 'spin 0.8s linear infinite' }} />
    </div>
  );

  if (!scenario) return null;

  const chars = scenario.characters || [];

  return (
    <div style={{
      minHeight: '100vh', background: '#060c18',
      fontFamily: "'Georgia', serif",
      display: 'flex', flexDirection: 'column',
      position: 'relative',
    }}>
      <style>{`
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        .char-option {
          display:flex; align-items:center; gap:14; padding:14px 16px;
          border-radius:12px; cursor:pointer; transition:all 0.2s;
          border:2px solid rgba(255,255,255,0.08);
          background:rgba(255,255,255,0.03);
        }
        .char-option:hover { border-color:rgba(239,68,68,0.35); background:rgba(239,68,68,0.06); }
        .char-option.selected { border-color:#ef4444; background:rgba(239,68,68,0.12); }
        .reasoning-area {
          width:100%; background:rgba(255,255,255,0.04);
          border:1px solid rgba(255,255,255,0.1); border-radius:12px;
          padding:14px 16px; color:#fff; font-size:14px;
          font-family:'Georgia',serif; outline:none; resize:vertical;
          line-height:1.7; box-sizing:border-box; min-height:120px;
          transition:border-color 0.2s;
        }
        .reasoning-area:focus { border-color:rgba(59,130,246,0.6); }
        .reasoning-area::placeholder { color:rgba(255,255,255,0.2); }
        .submit-btn {
          flex:1; padding:14px; border-radius:11px; border:none;
          font-weight:700; font-size:15px; cursor:pointer;
          font-family:'Georgia',serif; transition:all 0.2s;
        }
        .submit-btn:disabled { opacity:0.5; cursor:not-allowed; }
      `}</style>

      {/* Red vignette */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 0%, rgba(120,0,0,0.2), transparent 55%)', pointerEvents: 'none' }} />

      <div style={{ position: 'relative', zIndex: 1, flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '36px 24px' }}>
        <div style={{ width: '100%', maxWidth: 640, animation: 'fadeUp 0.5s ease-out' }}>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.35)',
              borderRadius: 20, padding: '6px 18px', marginBottom: 18,
            }}>
              <span style={{ fontSize: 14 }}>⚖</span>
              <span style={{ fontSize: 12, color: '#f87171', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                Final Hukm
              </span>
            </div>
            <h1 style={{ fontSize: 32, fontWeight: 900, color: '#fff', marginBottom: 8, letterSpacing: '-0.01em' }}>
              Aybdorni aniqlang
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 14, lineHeight: 1.6 }}>
              Tergovingiz asosida aybdorni tanlang va mantiqingizni tushuntiring
            </p>
          </div>

          {/* Suspect selection */}
          <div style={{
            background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 16, padding: 20, marginBottom: 16,
          }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 14 }}>
              Shubhalilar
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {chars.map(c => (
                <div
                  key={c.id}
                  className={`char-option${selected === c.id ? ' selected' : ''}`}
                  onClick={() => { setSelected(c.id); setError(''); }}
                >
                  {/* Radio */}
                  <div style={{
                    width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                    border: `2px solid ${selected === c.id ? '#ef4444' : 'rgba(255,255,255,0.25)'}`,
                    background: selected === c.id ? '#ef4444' : 'transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.15s',
                  }}>
                    {selected === c.id && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#fff' }} />}
                  </div>
                  <CharAvatar char={c} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: selected === c.id ? '#fca5a5' : '#fff' }}>{c.name}</div>
                    {c.role && <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>{c.role}</div>}
                  </div>
                  {selected === c.id && <span style={{ fontSize: 20 }}>🎯</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Reasoning */}
          <div style={{
            background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 16, padding: 20, marginBottom: 20,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                Sizning mantiqingiz
              </div>
              <span style={{ fontSize: 11, color: reasoning.length < 10 ? '#f87171' : 'rgba(255,255,255,0.3)' }}>
                {reasoning.length} / 500
              </span>
            </div>
            <textarea
              className="reasoning-area"
              value={reasoning}
              onChange={e => { setReasoning(e.target.value.slice(0, 500)); setError(''); }}
              placeholder="Nima uchun ushbu shaxs aybdor deb hisoblaysiz? Qanday dalillar topingiz?"
              rows={5}
            />
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', marginTop: 6 }}>
              💡 Mantiqingiz ball hisoblashda ishlatiladi (jami 50 ball)
            </div>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              padding: '10px 16px', background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10,
              color: '#f87171', fontSize: 13, marginBottom: 16,
            }}>
              ⚠ {error}
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', gap: 12 }}>
            <button
              onClick={() => navigate(`/play/${scenarioId}/game`)}
              style={{
                padding: '13px 20px', borderRadius: 11, border: '1px solid rgba(255,255,255,0.12)',
                background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.7)',
                fontWeight: 600, fontSize: 14, cursor: 'pointer',
                fontFamily: "'Georgia', serif", transition: 'all 0.2s',
              }}
            >
              ← Orqaga
            </button>
            <button
              className="submit-btn"
              onClick={handleSubmit}
              disabled={!selected || reasoning.trim().length < 10 || submitting}
              style={{
                background: !selected || reasoning.trim().length < 10 || submitting
                  ? 'rgba(239,68,68,0.3)'
                  : 'linear-gradient(135deg,#dc2626,#b91c1c)',
                color: '#fff',
              }}
            >
              {submitting ? 'Yuborilmoqda...' : '⚖ Hukmni tasdiqlash'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}