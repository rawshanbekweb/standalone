import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client.js';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  const handleLogin = async () => {
    if (!password) return;
    setLoading(true);
    setError('');
    try {
      await api.adminLogin(password);
      navigate('/admin');
    } catch {
      setError("Noto'g'ri parol");
      setShake(true);
      setTimeout(() => setShake(false), 600);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#060c18',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      fontFamily: "'Georgia', serif",
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Atmospheric background */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse at 30% 20%, rgba(59,130,246,0.08) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(99,102,241,0.06) 0%, transparent 50%)',
        pointerEvents: 'none',
      }} />

      {/* Noise grain overlay */}
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.03,
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        backgroundSize: '200px 200px',
        pointerEvents: 'none',
      }} />

      {/* Horizontal scan lines */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.01) 2px, rgba(255,255,255,0.01) 4px)',
        pointerEvents: 'none',
      }} />

      <div style={{
        width: '100%',
        maxWidth: 400,
        position: 'relative',
        animation: shake ? 'shake 0.5s ease-in-out' : 'none',
      }}>
        <style>{`
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            15% { transform: translateX(-8px); }
            30% { transform: translateX(8px); }
            45% { transform: translateX(-6px); }
            60% { transform: translateX(6px); }
            75% { transform: translateX(-3px); }
            90% { transform: translateX(3px); }
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(16px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes pulse-dot {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.3; }
          }
          .login-input {
            width: 100%;
            background: rgba(255,255,255,0.04);
            border: 1px solid rgba(255,255,255,0.12);
            border-radius: 10px;
            padding: 14px 18px;
            color: #fff;
            font-size: 15px;
            font-family: 'Georgia', serif;
            letter-spacing: 0.05em;
            outline: none;
            transition: border-color 0.2s, background 0.2s;
            box-sizing: border-box;
          }
          .login-input:focus {
            border-color: rgba(59,130,246,0.6);
            background: rgba(59,130,246,0.06);
          }
          .login-input::placeholder { color: rgba(255,255,255,0.2); }
          .login-btn {
            width: 100%;
            padding: 14px;
            border-radius: 10px;
            border: none;
            font-size: 14px;
            font-weight: 700;
            font-family: 'Georgia', serif;
            letter-spacing: 0.12em;
            text-transform: uppercase;
            cursor: pointer;
            transition: all 0.2s;
            background: linear-gradient(135deg, #1d4ed8, #4f46e5);
            color: #fff;
          }
          .login-btn:hover:not(:disabled) {
            background: linear-gradient(135deg, #2563eb, #6366f1);
            transform: translateY(-1px);
            box-shadow: 0 8px 20px rgba(37,99,235,0.3);
          }
          .login-btn:disabled { opacity: 0.6; cursor: not-allowed; }
          .back-btn {
            background: none; border: none; cursor: pointer;
            color: rgba(255,255,255,0.25); font-size: 13px;
            font-family: 'Georgia', serif;
            transition: color 0.2s; padding: 0;
          }
          .back-btn:hover { color: rgba(255,255,255,0.5); }
        `}</style>

        <div style={{ animation: 'fadeIn 0.6s ease-out' }}>
          {/* Header badge */}
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              background: 'rgba(59,130,246,0.1)',
              border: '1px solid rgba(59,130,246,0.25)',
              borderRadius: 20, padding: '5px 14px', marginBottom: 24,
            }}>
              <div style={{
                width: 6, height: 6, borderRadius: '50%', background: '#3b82f6',
                animation: 'pulse-dot 2s ease-in-out infinite',
              }} />
              <span style={{ fontSize: 10, color: '#60a5fa', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase' }}>
                O'qituvchi tizimi
              </span>
            </div>

            {/* Lock icon */}
            <div style={{
              width: 68, height: 68, borderRadius: 18,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px',
            }}>
              <svg viewBox="0 0 24 24" width={28} height={28} fill="none" stroke="rgba(147,197,253,0.8)" strokeWidth="1.5">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>

            <h1 style={{ fontSize: 26, fontWeight: 700, color: '#fff', marginBottom: 6, letterSpacing: '-0.01em' }}>
              Xavfsiz kirish
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13, lineHeight: 1.5 }}>
              Panelga kirish uchun maxfiy parolni kiriting
            </p>
          </div>

          {/* Card */}
          <div style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 18,
            padding: 28,
          }}>
            <div style={{ marginBottom: 16 }}>
              <label style={{
                display: 'block', fontSize: 11, fontWeight: 700,
                color: 'rgba(255,255,255,0.4)', letterSpacing: '0.12em',
                textTransform: 'uppercase', marginBottom: 10,
              }}>
                Parol
              </label>
              <input
                type="password"
                className="login-input"
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
                placeholder="••••••••"
                autoFocus
              />
              {error && (
                <div style={{
                  marginTop: 8, padding: '8px 12px',
                  background: 'rgba(239,68,68,0.12)',
                  border: '1px solid rgba(239,68,68,0.3)',
                  borderRadius: 8, fontSize: 13, color: '#f87171',
                }}>
                  ⚠ {error}
                </div>
              )}
            </div>

            <button
              className="login-btn"
              onClick={handleLogin}
              disabled={!password || loading}
            >
              {loading ? 'Tekshirilmoqda...' : 'Kirish →'}
            </button>
          </div>

          {/* Footer */}
          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <button className="back-btn" onClick={() => navigate('/')}>
              ← Asosiy sahifaga qaytish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}