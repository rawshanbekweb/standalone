import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../api/client.js';

function TypewriterText({ text, speed = 22, onDone }) {
  const [displayed, setDisplayed] = useState('');
  const idx = useRef(0);

  useEffect(() => {
    idx.current = 0;
    setDisplayed('');
    const tick = () => {
      if (idx.current < text.length) {
        setDisplayed(text.slice(0, idx.current + 1));
        idx.current++;
        setTimeout(tick, speed);
      } else {
        onDone?.();
      }
    };
    const t = setTimeout(tick, 120);
    return () => clearTimeout(t);
  }, [text]);

  return (
    <span>
      {displayed}
      <span style={{ color: '#60a5fa', animation: 'cursorBlink 1s step-end infinite' }}>|</span>
    </span>
  );
}

function CharacterCard({ char, delay = 0 }) {
  const colors = {
    detective: '#3b82f6', suspect: '#f59e0b', witness: '#22c55e',
    villain: '#ef4444', official: '#8b5cf6', default: '#6b7280',
  };
  const c = colors[char.spriteStyle] || colors.default;

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
      animation: `fadeUp 0.5s ease-out ${delay}s both`,
    }}>
      <div style={{
        width: 76, height: 100, borderRadius: 14, overflow: 'hidden',
        background: `linear-gradient(to bottom, ${c}18, rgba(0,0,0,0.5))`,
        border: `1px solid ${c}35`,
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
        position: 'relative',
      }}>
        {char.imageUrl ? (
          <img src={char.imageUrl} alt={char.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div style={{ paddingBottom: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: 22, height: 22, borderRadius: '50%', background: c, marginBottom: 4 }} />
            <div style={{ width: 34, height: 32, borderRadius: '6px 6px 0 0', background: c, opacity: 0.8 }} />
          </div>
        )}
        {/* Role badge */}
        <div style={{
          position: 'absolute', bottom: 6, left: 6, right: 6,
          background: 'rgba(0,0,0,0.7)', borderRadius: 6, padding: '2px 0',
          textAlign: 'center',
        }}>
          <span style={{ fontSize: 9, color: `${c}`, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {char.spriteStyle}
          </span>
        </div>
      </div>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: 12, fontWeight: 700, color: '#fff', margin: 0 }}>{char.name}</p>
        {char.role && <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', margin: '2px 0 0' }}>{char.role}</p>}
      </div>
    </div>
  );
}

export default function Briefing() {
  const { scenarioId } = useParams();
  const navigate = useNavigate();

  const [scenario, setScenario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState('title');   // title → typewriter → chars → ready
  const [typeDone, setTypeDone] = useState(false);
  const [creating, setCreating] = useState(false);

  const storedSession = localStorage.getItem(`session_${scenarioId}`);
  const sessionId = storedSession ? parseInt(storedSession) : null;

  useEffect(() => {
    api.getScenario(scenarioId)
      .then(setScenario)
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [scenarioId]);

  // Phase transitions
  useEffect(() => {
    if (!scenario) return;
    const t = setTimeout(() => setPhase('typewriter'), 1600);
    return () => clearTimeout(t);
  }, [scenario]);

  useEffect(() => {
    if (phase === 'typewriter' && typeDone) {
      const t = setTimeout(() => setPhase('chars'), 500);
      return () => clearTimeout(t);
    }
  }, [phase, typeDone]);

  useEffect(() => {
    if (phase === 'chars') {
      const t = setTimeout(() => setPhase('ready'), 1000);
      return () => clearTimeout(t);
    }
  }, [phase]);

  const handleStart = async () => {
    if (sessionId) { navigate(`/play/${scenarioId}/game`); return; }
    setCreating(true);
    try {
      const studentName = sessionStorage.getItem('studentName') || "O'quvchi";
      const session = await api.createSession({ scenarioId: parseInt(scenarioId), studentName });
      localStorage.setItem(`session_${scenarioId}`, session.id.toString());
      navigate(`/play/${scenarioId}/game`);
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#060c18', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid rgba(59,130,246,0.3)', borderTopColor: '#3b82f6', animation: 'spin 0.8s linear infinite' }} />
    </div>
  );

  if (!scenario) return null;

  return (
    <div style={{
      minHeight: '100vh', background: '#060c18',
      fontFamily: "'Georgia', serif",
      position: 'relative', display: 'flex', flexDirection: 'column',
      overflow: 'hidden',
    }}>
      <style>{`
        @keyframes cursorBlink { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes titleReveal { from{opacity:0;transform:scale(0.95) translateY(10px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        .start-btn {
          padding:16px 56px; border-radius:14px; border:none;
          background:linear-gradient(135deg,#1d4ed8,#4f46e5);
          color:#fff; font-weight:900; font-size:17px;
          font-family:'Georgia',serif; cursor:pointer;
          transition:all 0.2s; letter-spacing:0.03em;
        }
        .start-btn:hover:not(:disabled) {
          transform:translateY(-2px);
          box-shadow:0 16px 40px rgba(37,99,235,0.4);
          background:linear-gradient(135deg,#2563eb,#6366f1);
        }
        .start-btn:disabled { opacity:0.7; cursor:not-allowed; }
      `}</style>

      {/* Background image */}
      {scenario.backgroundImageUrl && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 0,
          backgroundImage: `url(${scenario.backgroundImageUrl})`,
          backgroundSize: 'cover', backgroundPosition: 'center',
          opacity: 0.12, transition: 'opacity 1s',
        }} />
      )}

      {/* Atmospheric overlays */}
      <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,0.6)', zIndex:1, pointerEvents:'none' }} />
      <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse at 50% 0%, rgba(30,60,120,0.3), transparent 65%)', zIndex:2, pointerEvents:'none' }} />
      <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse at 50% 100%, rgba(0,0,0,0.7), transparent 60%)', zIndex:2, pointerEvents:'none' }} />
      <div style={{ position:'absolute', inset:0, backgroundImage:'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,0.006) 3px, rgba(255,255,255,0.006) 4px)', zIndex:3, pointerEvents:'none' }} />

      {/* Content */}
      <div style={{ position:'relative', zIndex:10, flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:'48px 24px' }}>

        {/* ── TITLE PHASE ── */}
        {phase === 'title' && (
          <div style={{ textAlign:'center', animation:'titleReveal 0.8s ease-out' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:14, marginBottom:24 }}>
              <div style={{ height:1, width:80, background:'linear-gradient(to right, transparent, #60a5fa)' }} />
              <span style={{ fontSize:10, color:'#60a5fa', fontWeight:700, letterSpacing:'0.3em', textTransform:'uppercase' }}>Detektiv ishi</span>
              <div style={{ height:1, width:80, background:'linear-gradient(to left, transparent, #60a5fa)' }} />
            </div>
            <h1 style={{
              fontSize:58, fontWeight:900, color:'#fff',
              letterSpacing:'-0.02em', lineHeight:1.1,
              textShadow:'0 0 80px rgba(59,130,246,0.5), 0 0 200px rgba(59,130,246,0.2)',
            }}>
              {scenario.title}
            </h1>
            <p style={{ color:'rgba(147,197,253,0.6)', fontSize:15, marginTop:12 }}>{scenario.setting}</p>
          </div>
        )}

        {/* ── MAIN PHASE ── */}
        {phase !== 'title' && (
          <div style={{ width:'100%', maxWidth:720 }}>

            {/* Title header */}
            <div style={{ textAlign:'center', marginBottom:32 }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:12, marginBottom:14 }}>
                <div style={{ height:1, flex:1, maxWidth:100, background:'rgba(255,255,255,0.1)' }} />
                <span style={{ fontSize:10, color:'rgba(59,130,246,0.8)', fontWeight:700, letterSpacing:'0.25em', textTransform:'uppercase' }}>Detektiv ishi</span>
                <div style={{ height:1, flex:1, maxWidth:100, background:'rgba(255,255,255,0.1)' }} />
              </div>
              <h1 style={{ fontSize:34, fontWeight:900, color:'#fff', marginBottom:6, letterSpacing:'-0.01em' }}>{scenario.title}</h1>
              <p style={{ color:'rgba(147,197,253,0.55)', fontSize:13 }}>{scenario.setting}</p>
            </div>

            {/* Case briefing card */}
            <div style={{
              background:'rgba(255,255,255,0.05)',
              border:'1px solid rgba(255,255,255,0.1)',
              borderRadius:18, padding:26, marginBottom:24,
              backdropFilter:'blur(8px)',
            }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}>
                <div style={{
                  display:'flex', alignItems:'center', gap:6,
                  background:'rgba(239,68,68,0.15)', border:'1px solid rgba(239,68,68,0.4)',
                  borderRadius:20, padding:'4px 12px',
                }}>
                  <div style={{ width:7, height:7, borderRadius:'50%', background:'#ef4444', animation:'pulse 1s infinite' }} />
                  <span style={{ color:'#f87171', fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.12em' }}>
                    Tergov holati: Faol
                  </span>
                </div>
              </div>
              <p style={{ color:'rgba(229,231,235,0.88)', fontSize:15, lineHeight:1.8, fontWeight:300 }}>
                {phase === 'typewriter'
                  ? <TypewriterText text={scenario.description} onDone={() => setTypeDone(true)} />
                  : scenario.description
                }
              </p>
            </div>

            {/* Characters */}
            {(phase === 'chars' || phase === 'ready') && scenario.characters?.length > 0 && (
              <div style={{ marginBottom:28 }}>
                <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:18 }}>
                  <div style={{ height:1, flex:1, background:'rgba(255,255,255,0.08)' }} />
                  <span style={{ fontSize:10, color:'rgba(255,255,255,0.3)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.12em' }}>
                    {scenario.characters.length} ta shubhali shaxs
                  </span>
                  <div style={{ height:1, flex:1, background:'rgba(255,255,255,0.08)' }} />
                </div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:16, justifyContent:'center' }}>
                  {scenario.characters.map((c, i) => (
                    <CharacterCard key={c.id} char={c} delay={i * 0.1} />
                  ))}
                </div>
              </div>
            )}

            {/* Start button */}
            {phase === 'ready' && (
              <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:14, animation:'fadeUp 0.5s ease-out' }}>
                <button
                  className="start-btn"
                  onClick={handleStart}
                  disabled={creating}
                >
                  {creating ? 'Boshlanmoqda...' : sessionId ? '▶ Davom ettirish' : '▶ Tergovni boshlash'}
                </button>
                <div style={{ display:'flex', gap:20, color:'rgba(255,255,255,0.25)', fontSize:12 }}>
                  <span>🔍 {scenario.totalQuestionsAllowed} ta savol</span>
                  <span>·</span>
                  <span>👤 {scenario.characters?.length} ta shubhali</span>
                  <span>·</span>
                  <span>🏆 100 ball</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{
        position:'relative', zIndex:10,
        display:'flex', justifyContent:'space-between', alignItems:'center',
        padding:'12px 24px', borderTop:'1px solid rgba(255,255,255,0.06)',
      }}>
        <button
          onClick={() => navigate('/')}
          style={{ background:'none', border:'none', color:'rgba(255,255,255,0.25)', fontSize:13, cursor:'pointer', fontFamily:"'Georgia',serif" }}
        >
          ← Orqaga
        </button>
        <span style={{ color:'rgba(255,255,255,0.2)', fontSize:12 }}>
          {sessionStorage.getItem('studentName') || ''}
        </span>
      </div>
    </div>
  );
}