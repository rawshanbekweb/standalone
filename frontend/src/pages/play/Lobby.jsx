import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client.js';

function StatusBadge({ scenario }) {
  if (scenario.status === 'active') return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)',
      borderRadius: 20, padding: '3px 10px', fontSize: 10, color: '#4ade80', fontWeight: 700,
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#22c55e', display: 'inline-block', animation: 'pulseDot 2s infinite' }} />
      JONLI
    </span>
  );
  if (scenario.status === 'scheduled') {
    const started = scenario.scheduledStartAt && new Date(scenario.scheduledStartAt) <= new Date();
    if (started) return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 20, padding: '3px 10px', fontSize: 10, color: '#4ade80', fontWeight: 700 }}>
        ⚡ BOSHLANDI
      </span>
    );
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 20, padding: '3px 10px', fontSize: 10, color: '#60a5fa', fontWeight: 700 }}>
        🕐 REJALASHTIRILGAN
      </span>
    );
  }
  return null;
}

export default function Lobby() {
  const navigate = useNavigate();
  const [name, setName] = useState(() => sessionStorage.getItem('studentName') || '');
  const [nameSubmitted, setNameSubmitted] = useState(() => !!sessionStorage.getItem('studentName'));
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hoveredId, setHoveredId] = useState(null);

  useEffect(() => {
    if (!nameSubmitted) return;
    setLoading(true);
    api.listScenarios({ published: true })
      .then(setScenarios)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [nameSubmitted]);

  const handleNameSubmit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    sessionStorage.setItem('studentName', trimmed);
    setNameSubmitted(true);
  };

  const handlePlay = (scenario) => {
    const isLocked = scenario.status === 'scheduled' &&
      scenario.scheduledStartAt &&
      new Date(scenario.scheduledStartAt) > new Date();
    if (isLocked) return;
    navigate(`/play/${scenario.id}`);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#060c18',
      fontFamily: "'Georgia', serif",
      position: 'relative',
      overflow: 'hidden',
    }}>
      <style>{`
        @keyframes pulseDot { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        .name-input {
          width:100%; background:rgba(255,255,255,0.05);
          border:1px solid rgba(255,255,255,0.12); border-radius:12px;
          padding:15px 18px; color:#fff; font-size:16px;
          font-family:'Georgia',serif; outline:none; box-sizing:border-box;
          transition:border-color 0.2s, background 0.2s;
        }
        .name-input:focus { border-color:rgba(59,130,246,0.7); background:rgba(59,130,246,0.07); }
        .name-input::placeholder { color:rgba(255,255,255,0.2); }
        .submit-btn {
          width:100%; padding:15px; border-radius:12px; border:none;
          background:linear-gradient(135deg,#1d4ed8,#4f46e5);
          color:#fff; font-weight:700; font-size:16px;
          font-family:'Georgia',serif; cursor:pointer;
          transition:all 0.2s; letter-spacing:0.03em;
        }
        .submit-btn:hover:not(:disabled) {
          background:linear-gradient(135deg,#2563eb,#6366f1);
          transform:translateY(-2px);
          box-shadow:0 12px 28px rgba(37,99,235,0.35);
        }
        .submit-btn:disabled { opacity:0.5; cursor:not-allowed; }
        .scenario-card {
          background:linear-gradient(135deg,rgba(15,30,60,0.8),rgba(30,20,60,0.6));
          border:1px solid rgba(255,255,255,0.09);
          border-radius:18px; padding:22px;
          cursor:pointer; transition:all 0.25s;
          position:relative; overflow:hidden;
        }
        .scenario-card:hover {
          transform:translateY(-5px);
          border-color:rgba(59,130,246,0.4);
          box-shadow:0 20px 50px rgba(0,0,0,0.5), 0 0 0 1px rgba(59,130,246,0.15);
        }
        .scenario-card.locked { cursor:not-allowed; opacity:0.55; }
        .scenario-card.locked:hover { transform:none; box-shadow:none; border-color:rgba(255,255,255,0.09); }
        .play-bar {
          margin-top:18px;
          background:linear-gradient(135deg,#3b82f6,#6366f1);
          border-radius:10px; padding:10px 0; text-align:center;
          font-size:13px; font-weight:700; color:#fff;
          transition:all 0.2s;
        }
      `}</style>

      {/* Background layers */}
      <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse at 20% 20%, rgba(59,130,246,0.07) 0%, transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(99,102,241,0.06) 0%, transparent 50%)', pointerEvents:'none' }} />
      <div style={{ position:'absolute', inset:0, backgroundImage:'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,0.008) 3px, rgba(255,255,255,0.008) 4px)', pointerEvents:'none' }} />

      {/* Header */}
      <header style={{
        display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'16px 28px', borderBottom:'1px solid rgba(255,255,255,0.07)',
        background:'rgba(6,12,24,0.8)', backdropFilter:'blur(8px)',
        position:'sticky', top:0, zIndex:50,
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{
            width:38, height:38, borderRadius:11,
            background:'linear-gradient(135deg,#3b82f6,#6366f1)',
            display:'flex', alignItems:'center', justifyContent:'center',
            animation:'float 3s ease-in-out infinite',
          }}>
            <svg viewBox="0 0 24 24" width={20} height={20} fill="white">
              <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
            </svg>
          </div>
          <div>
            <div style={{ fontWeight:700, fontSize:15, color:'#fff' }}>Detektiv O'yini</div>
            <div style={{ fontSize:11, color:'#60a5fa' }}>Ta'limiy platforma</div>
          </div>
        </div>
        <button
          onClick={() => navigate('/admin/login')}
          style={{ background:'none', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, padding:'6px 14px', color:'rgba(255,255,255,0.3)', fontSize:12, cursor:'pointer', fontFamily:"'Georgia',serif" }}
        >
          O'qituvchi →
        </button>
      </header>

      <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 24px', minHeight:'calc(100vh - 70px)' }}>

        {/* ── NAME SCREEN ── */}
        {!nameSubmitted ? (
          <div style={{ width:'100%', maxWidth:440, animation:'fadeUp 0.6s ease-out' }}>
            {/* Big icon */}
            <div style={{ textAlign:'center', marginBottom:40 }}>
              <div style={{
                width:90, height:90, borderRadius:'50%',
                background:'rgba(59,130,246,0.1)',
                border:'1px solid rgba(59,130,246,0.25)',
                display:'flex', alignItems:'center', justifyContent:'center',
                margin:'0 auto 24px',
              }}>
                <svg viewBox="0 0 24 24" width={44} height={44} fill="#60a5fa">
                  <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                </svg>
              </div>
              <h1 style={{ fontSize:30, fontWeight:700, color:'#fff', marginBottom:10, letterSpacing:'-0.01em' }}>
                Xush kelibsiz!
              </h1>
              <p style={{ color:'rgba(255,255,255,0.4)', fontSize:14, lineHeight:1.6 }}>
                Detektiv sifatida ishlash uchun<br />ismingizni kiriting
              </p>
            </div>

            <div style={{
              background:'rgba(255,255,255,0.03)',
              border:'1px solid rgba(255,255,255,0.08)',
              borderRadius:20, padding:28,
            }}>
              <label style={{ display:'block', fontSize:10, fontWeight:700, color:'rgba(255,255,255,0.35)', textTransform:'uppercase', letterSpacing:'0.12em', marginBottom:10 }}>
                Ismingiz
              </label>
              <input
                className="name-input"
                value={name}
                onChange={e => setName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleNameSubmit()}
                placeholder="Masalan: Alisher Karimov"
                autoFocus
              />
              <div style={{ height:14 }} />
              <button className="submit-btn" onClick={handleNameSubmit} disabled={!name.trim()}>
                Tergovni boshlash →
              </button>
            </div>
          </div>

        ) : (
          /* ── SCENARIOS SCREEN ── */
          <div style={{ width:'100%', maxWidth:980, animation:'fadeIn 0.5s ease-out' }}>
            <div style={{ textAlign:'center', marginBottom:36 }}>
              <p style={{ color:'#60a5fa', fontSize:14, marginBottom:6 }}>
                Salom, <strong style={{ color:'#fff' }}>{name}</strong>!
              </p>
              <h2 style={{ fontSize:28, fontWeight:700, color:'#fff', marginBottom:6, letterSpacing:'-0.01em' }}>
                Qaysi ish sizga topshirildi?
              </h2>
              <p style={{ color:'rgba(255,255,255,0.3)', fontSize:14 }}>
                Tergov qilmoqchi bo'lgan stsenariyni tanlang
              </p>
            </div>

            {loading ? (
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:20 }}>
                {[1,2,3].map(i => (
                  <div key={i} style={{ background:'rgba(255,255,255,0.03)', borderRadius:18, height:200, border:'1px solid rgba(255,255,255,0.06)', animation:'pulseDot 1.5s infinite' }} />
                ))}
              </div>
            ) : scenarios.length === 0 ? (
              <div style={{ textAlign:'center', padding:'80px 0', color:'rgba(255,255,255,0.3)' }}>
                <div style={{ fontSize:48, marginBottom:16 }}>🔒</div>
                <p style={{ fontSize:16 }}>Hozircha faol stsenariy yo'q</p>
                <p style={{ fontSize:13, marginTop:6, color:'rgba(255,255,255,0.2)' }}>O'qituvchi stsenariy qo'shishini kuting</p>
              </div>
            ) : (
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(290px,1fr))', gap:20 }}>
                {scenarios.map(s => {
                  const isLocked = s.status === 'scheduled' && s.scheduledStartAt && new Date(s.scheduledStartAt) > new Date();
                  return (
                    <div
                      key={s.id}
                      className={`scenario-card${isLocked ? ' locked' : ''}`}
                      onClick={() => handlePlay(s)}
                      onMouseEnter={() => setHoveredId(s.id)}
                      onMouseLeave={() => setHoveredId(null)}
                    >
                      {/* Background image overlay */}
                      {s.backgroundImageUrl && (
                        <div style={{
                          position:'absolute', inset:0, borderRadius:18, zIndex:0,
                          backgroundImage:`url(${s.backgroundImageUrl})`,
                          backgroundSize:'cover', backgroundPosition:'center',
                          opacity: hoveredId === s.id ? 0.18 : 0.1,
                          transition:'opacity 0.3s',
                        }} />
                      )}

                      <div style={{ position:'relative', zIndex:1 }}>
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14 }}>
                          <StatusBadge scenario={s} />
                          <span style={{
                            background:'rgba(0,0,0,0.4)', border:'1px solid rgba(255,255,255,0.1)',
                            borderRadius:20, padding:'3px 10px', fontSize:11, color:'rgba(255,255,255,0.4)',
                          }}>
                            {s.totalQuestionsAllowed} savol
                          </span>
                        </div>

                        <p style={{ fontSize:10, color:'rgba(255,255,255,0.35)', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:6 }}>
                          {s.setting}
                        </p>
                        <h3 style={{ fontSize:18, fontWeight:700, color:'#fff', marginBottom:10, lineHeight:1.3 }}>
                          {s.title}
                        </h3>
                        <p style={{
                          fontSize:13, color:'rgba(255,255,255,0.45)', lineHeight:1.6,
                          display:'-webkit-box', WebkitLineClamp:3, WebkitBoxOrient:'vertical', overflow:'hidden',
                          marginBottom:0,
                        }}>
                          {s.description}
                        </p>

                        {!isLocked && <div className="play-bar">Tergovga kirish →</div>}
                        {isLocked && (
                          <div style={{ marginTop:18, background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, padding:'10px 0', textAlign:'center', fontSize:13, color:'rgba(255,255,255,0.3)' }}>
                            🔒 Hali boshlanmagan
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div style={{ textAlign:'center', marginTop:28 }}>
              <button
                onClick={() => { sessionStorage.removeItem('studentName'); setNameSubmitted(false); }}
                style={{ background:'none', border:'none', color:'rgba(255,255,255,0.25)', cursor:'pointer', fontSize:13, fontFamily:"'Georgia',serif" }}
              >
                ← Ismni o'zgartirish
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}