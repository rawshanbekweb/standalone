import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../api/client.js';

function CharAvatar({ char, size = 'md' }) {
  const sz = size === 'sm' ? { outer: 36, inner: 28 } : { outer: 56, inner: 44 };
  const colors = {
    detective: '#3b82f6', suspect: '#f59e0b', witness: '#22c55e',
    villain: '#ef4444', official: '#8b5cf6', default: '#6b7280',
  };
  const c = colors[char.spriteStyle] || colors.default;

  if (char.imageUrl) return (
    <div style={{ width: sz.outer, height: sz.outer * 1.3, borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}>
      <img src={char.imageUrl} alt={char.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
  );

  return (
    <div style={{ width: sz.outer, height: sz.outer * 1.3, borderRadius: 10, background: `${c}18`, border: `1px solid ${c}30`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', padding: '0 0 6px', flexShrink: 0 }}>
      <div style={{ width: sz.inner * 0.5, height: sz.inner * 0.5, borderRadius: '50%', background: c, marginBottom: 3 }} />
      <div style={{ width: sz.inner * 0.75, height: sz.inner * 0.65, borderRadius: '5px 5px 0 0', background: c, opacity: 0.8 }} />
    </div>
  );
}

function ClueToast({ clue, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 5000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div style={{
      position: 'fixed', top: 20, right: 20, zIndex: 9999,
      background: 'rgba(6,30,20,0.95)', border: '1px solid rgba(34,197,94,0.5)',
      borderRadius: 14, padding: '14px 18px', maxWidth: 320,
      boxShadow: '0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(34,197,94,0.2)',
      animation: 'slideInRight 0.3s ease-out',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <span style={{ fontSize: 20 }}>🔑</span>
        <div style={{ flex: 1 }}>
          <p style={{ color: '#4ade80', fontWeight: 700, fontSize: 12, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Yangi ip topildi!
          </p>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, lineHeight: 1.5 }}>{clue}</p>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', fontSize: 16, padding: 0 }}>✕</button>
      </div>
    </div>
  );
}

export default function Game() {
  const { scenarioId } = useParams();
  const navigate = useNavigate();

  const [scenario, setScenario] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCharId, setSelectedCharId] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [asking, setAsking] = useState(false);
  const [clueToast, setClueToast] = useState(null);
  const [showClues, setShowClues] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const sessionId = localStorage.getItem(`session_${scenarioId}`);

  useEffect(() => {
    if (!sessionId) { navigate(`/play/${scenarioId}`); return; }
    Promise.all([api.getScenario(scenarioId), api.getSession(sessionId)])
      .then(([sc, sess]) => {
        setScenario(sc);
        setSession(sess);
        if (sess.submittedAt) navigate(`/play/${scenarioId}/result`);
        // Show intro dialog
        setDialog({ charName: 'Tizim', text: `"${sc.title}" tergoviga xush kelibsiz. Chapdan shubhali shaxsni tanlang va savol bering.`, isSystem: true });
      })
      .catch(() => navigate(`/play/${scenarioId}`))
      .finally(() => setLoading(false));
  }, [scenarioId]);

  const questionsLeft = session ? session.questionsAllowed - session.questionsUsed : 0;
  const exhausted = session ? session.questionsUsed >= session.questionsAllowed : false;
  const cluesFound = Array.isArray(session?.cluesDiscovered) ? session.cluesDiscovered : [];
  const questionsAsked = Array.isArray(session?.questionsAsked) ? session.questionsAsked : [];

  const selectedChar = scenario?.characters?.find(c => c.id === selectedCharId);
  const availableQuestions = scenario?.questions?.filter(q =>
    q.isUniversal || q.targetCharacterId === selectedCharId
  ) ?? [];
  const askedThisChar = questionsAsked
    .filter(q => q.characterId === selectedCharId)
    .map(q => q.questionId);

  const handleAsk = async (question) => {
    if (asking || exhausted) return;
    setAsking(true);
    try {
      const result = await api.askQuestion(sessionId, { questionId: question.id, characterId: selectedCharId });
      const updatedSession = await api.getSession(sessionId);
      setSession(updatedSession);
      setDialog({ charName: selectedChar?.name, text: result.responseText });
      if (result.clueText) setClueToast(result.clueText);
    } catch (err) {
      setDialog({ charName: 'Xato', text: err.message || 'Savol berilmadi', isError: true });
    } finally {
      setAsking(false);
    }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#060c18', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid rgba(59,130,246,0.3)', borderTopColor: '#3b82f6', animation: 'spin 0.8s linear infinite' }} />
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#060c18', display: 'flex', flexDirection: 'column', fontFamily: "'Georgia', serif" }}>
      <style>{`
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes slideInRight { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes dialogIn { from{opacity:0;transform:translateY(12px) scale(0.98)} to{opacity:1;transform:translateY(0) scale(1)} }
        .char-item {
          display:flex; align-items:center; gap:10; padding:10px 12px;
          border-radius:11px; cursor:pointer; transition:all 0.15s;
          border:1px solid transparent; margin-bottom:6px;
        }
        .char-item:hover { background:rgba(255,255,255,0.06); }
        .char-item.active { background:rgba(59,130,246,0.18); border-color:rgba(59,130,246,0.4); }
        .q-item {
          padding:12px 16px; border-radius:10px; cursor:pointer;
          border:1px solid rgba(59,130,246,0.2); background:rgba(59,130,246,0.07);
          display:flex; align-items:center; justify-content:space-between; gap:12;
          transition:all 0.15s; margin-bottom:8px;
        }
        .q-item:hover:not(.asked):not(.disabled) { background:rgba(59,130,246,0.18); border-color:rgba(59,130,246,0.4); }
        .q-item.asked { opacity:0.45; background:rgba(255,255,255,0.03); border-color:rgba(255,255,255,0.07); cursor:default; }
        .q-item.disabled { opacity:0.4; cursor:not-allowed; }
        .icon-btn {
          display:flex; align-items:center; gap:5; padding:6px 12px;
          border-radius:8px; border:1px solid rgba(255,255,255,0.12);
          background:rgba(255,255,255,0.05); color:rgba(255,255,255,0.6);
          cursor:pointer; font-size:12px; font-family:'Georgia',serif;
          transition:all 0.15s;
        }
        .icon-btn:hover { background:rgba(255,255,255,0.09); color:#fff; }
        .panel-overlay {
          position:fixed; inset:0; z-index:100;
          background:rgba(0,0,0,0.6); backdrop-filter:blur(4px);
          display:flex; justify-content:flex-end;
          animation:fadeIn 0.2s ease-out;
        }
        .panel-drawer {
          width:360px; height:100vh; background:#0d1929;
          border-left:1px solid rgba(255,255,255,0.1);
          padding:24px; overflow-y:auto;
          animation:slideInRight 0.25s ease-out;
        }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
      `}</style>

      {/* Clue toast */}
      {clueToast && <ClueToast clue={clueToast} onClose={() => setClueToast(null)} />}

      {/* Clues panel */}
      {showClues && (
        <div className="panel-overlay" onClick={() => setShowClues(false)}>
          <div className="panel-drawer" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ color: '#fff', fontWeight: 700, fontSize: 16, margin: 0 }}>🔑 Topilgan iplar</h3>
              <button onClick={() => setShowClues(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: 18 }}>✕</button>
            </div>
            {cluesFound.length === 0 ? (
              <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 14 }}>Hali ip topilmagan</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {scenario?.clues?.filter(c => cluesFound.includes(c.id)).map(c => (
                  <div key={c.id} style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 10, padding: '12px 14px' }}>
                    <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, lineHeight: 1.6, margin: 0 }}>{c.clueText}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* History panel */}
      {showHistory && (
        <div className="panel-overlay" onClick={() => setShowHistory(false)}>
          <div className="panel-drawer" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ color: '#fff', fontWeight: 700, fontSize: 16, margin: 0 }}>📋 So'roq tarixi</h3>
              <button onClick={() => setShowHistory(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: 18 }}>✕</button>
            </div>
            {questionsAsked.length === 0 ? (
              <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 14 }}>Hali savol berilmagan</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[...questionsAsked].reverse().map((q, i) => (
                  <div key={i} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 10, padding: '12px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <span style={{ fontSize: 11, color: '#60a5fa', fontWeight: 700 }}>{q.characterName}</span>
                      {q.clueDiscovered && <span style={{ fontSize: 9, background: 'rgba(251,191,36,0.2)', border: '1px solid rgba(251,191,36,0.35)', borderRadius: 10, padding: '1px 7px', color: '#fbbf24', fontWeight: 700 }}>Ip</span>}
                    </div>
                    <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 11, marginBottom: 5, fontStyle: 'italic' }}>{q.questionText}</p>
                    <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, lineHeight: 1.5, margin: 0 }}>"{q.responseText}"</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── HEADER ── */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 20px', borderBottom: '1px solid rgba(255,255,255,0.07)',
        background: 'rgba(6,12,24,0.95)', backdropFilter: 'blur(8px)',
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div>
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Tergov</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#fff' }}>{scenario?.title}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="icon-btn" onClick={() => setShowClues(true)}>
            🔑 Iplar
            {cluesFound.length > 0 && (
              <span style={{ background: '#fbbf24', color: '#000', borderRadius: 10, padding: '0 6px', fontSize: 10, fontWeight: 900 }}>{cluesFound.length}</span>
            )}
          </button>
          <button className="icon-btn" onClick={() => setShowHistory(true)}>
            📋 Tarix
            {questionsAsked.length > 0 && (
              <span style={{ background: '#60a5fa', color: '#000', borderRadius: 10, padding: '0 6px', fontSize: 10, fontWeight: 900 }}>{questionsAsked.length}</span>
            )}
          </button>
          <div style={{ textAlign: 'center', padding: '4px 12px', background: 'rgba(255,255,255,0.05)', borderRadius: 10, border: `1px solid ${exhausted ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.1)'}` }}>
            <div style={{ fontSize: 20, fontWeight: 900, color: exhausted ? '#f87171' : '#60a5fa', lineHeight: 1 }}>{questionsLeft}</div>
            <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>savol</div>
          </div>
          <button
            onClick={() => navigate(`/play/${scenarioId}/verdict`)}
            style={{
              padding: '8px 16px', borderRadius: 9, border: 'none',
              background: exhausted ? '#dc2626' : 'linear-gradient(135deg,#1d4ed8,#4f46e5)',
              color: '#fff', fontWeight: 700, fontSize: 13,
              cursor: 'pointer', fontFamily: "'Georgia', serif",
              transition: 'all 0.2s',
            }}
          >
            ⚖ Hukm
          </button>
        </div>
      </header>

      {/* ── BODY ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* Sidebar */}
        <div style={{
          width: 240, flexShrink: 0,
          borderRight: '1px solid rgba(255,255,255,0.07)',
          padding: '18px 14px', overflowY: 'auto',
          background: 'rgba(0,0,0,0.2)',
        }}>
          <div style={{ fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.14em', marginBottom: 12 }}>
            Shubhalilar ({scenario?.characters?.length})
          </div>
          {scenario?.characters?.map(c => (
            <div
              key={c.id}
              className={`char-item${selectedCharId === c.id ? ' active' : ''}`}
              onClick={() => { setSelectedCharId(c.id); setDialog(null); }}
            >
              <CharAvatar char={c} size="sm" />
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{c.name}</div>
                {c.role && <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', marginTop: 1 }}>{c.role}</div>}
              </div>
            </div>
          ))}
        </div>

        {/* Main area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* No char selected */}
          {!selectedCharId && (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: 'rgba(255,255,255,0.25)' }}>
              <div style={{ fontSize: 56, marginBottom: 14 }}>👤</div>
              <p style={{ fontSize: 16, fontWeight: 600 }}>Shaxs tanlang</p>
              <p style={{ fontSize: 13, marginTop: 4 }}>Chapdan shubhali shaxsni tanlang va so'roq boshlang</p>
            </div>
          )}

          {/* Char selected */}
          {selectedCharId && selectedChar && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

              {/* Char header */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 16,
                padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)',
                background: 'rgba(255,255,255,0.02)',
              }}>
                <CharAvatar char={selectedChar} size="md" />
                <div>
                  <h2 style={{ fontSize: 18, fontWeight: 700, color: '#fff', margin: 0 }}>{selectedChar.name}</h2>
                  {selectedChar.role && <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', margin: '3px 0 0' }}>{selectedChar.role}</p>}
                  {selectedChar.bio && <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', margin: '4px 0 0', fontStyle: 'italic' }}>{selectedChar.bio}</p>}
                </div>
              </div>

              {/* Scrollable content */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>

                {/* Dialog box */}
                {dialog && (
                  <div style={{
                    background: dialog.isSystem
                      ? 'rgba(59,130,246,0.08)'
                      : dialog.isError
                      ? 'rgba(239,68,68,0.08)'
                      : 'rgba(30,58,120,0.25)',
                    border: `1px solid ${dialog.isSystem ? 'rgba(59,130,246,0.25)' : dialog.isError ? 'rgba(239,68,68,0.25)' : 'rgba(59,130,246,0.2)'}`,
                    borderRadius: 14, padding: '16px 18px', marginBottom: 20,
                    animation: 'dialogIn 0.3s ease-out',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                      <p style={{ fontSize: 11, color: '#60a5fa', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0 }}>
                        {dialog.charName}
                      </p>
                      <button onClick={() => setDialog(null)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.2)', cursor: 'pointer', fontSize: 14, padding: 0 }}>✕</button>
                    </div>
                    <p style={{ color: 'rgba(229,231,235,0.88)', fontSize: 14, lineHeight: 1.75, margin: 0 }}>
                      "{dialog.text}"
                    </p>
                  </div>
                )}

                {/* Questions */}
                <div style={{ fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.14em', marginBottom: 12 }}>
                  Savollar ({availableQuestions.length})
                </div>

                {availableQuestions.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 0', color: 'rgba(255,255,255,0.25)' }}>
                    <p>Bu shaxs uchun savol yo'q</p>
                  </div>
                ) : (
                  availableQuestions.map(q => {
                    const alreadyAsked = askedThisChar.includes(q.id);
                    const isDisabled = alreadyAsked || exhausted || asking;
                    return (
                      <div
                        key={q.id}
                        className={`q-item${alreadyAsked ? ' asked' : ''}${!alreadyAsked && (exhausted || asking) ? ' disabled' : ''}`}
                        onClick={() => !isDisabled && handleAsk(q)}
                      >
                        <span style={{ fontSize: 14, color: alreadyAsked ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.85)', fontWeight: alreadyAsked ? 400 : 500, lineHeight: 1.4 }}>
                          {q.questionText}
                        </span>
                        <span style={{ fontSize: 10, color: alreadyAsked ? 'rgba(255,255,255,0.25)' : '#60a5fa', whiteSpace: 'nowrap', flexShrink: 0, fontWeight: 700 }}>
                          {alreadyAsked ? '✓ So\'raldi' : asking ? '...' : q.isUniversal ? '⟳ Umumiy' : '→'}
                        </span>
                      </div>
                    );
                  })
                )}

                {/* Exhausted warning */}
                {exhausted && (
                  <div style={{ marginTop: 20, padding: '20px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 12, textAlign: 'center' }}>
                    <p style={{ color: '#f87171', fontWeight: 700, marginBottom: 10 }}>⚠ Savollar tugadi!</p>
                    <button onClick={() => navigate(`/play/${scenarioId}/verdict`)} style={{
                      padding: '10px 24px', borderRadius: 9, border: 'none',
                      background: '#dc2626', color: '#fff', fontWeight: 700,
                      cursor: 'pointer', fontFamily: "'Georgia', serif",
                    }}>
                      Hukmni chiqarish →
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}