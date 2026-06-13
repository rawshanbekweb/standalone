import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client.js';

function StatCard({ label, value, color = '#60a5fa', icon }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: 14, padding: '18px 22px',
      display: 'flex', alignItems: 'center', gap: 16,
    }}>
      <div style={{
        width: 44, height: 44, borderRadius: 12,
        background: `${color}18`,
        border: `1px solid ${color}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 20,
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 26, fontWeight: 900, color, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginTop: 3 }}>{label}</div>
      </div>
    </div>
  );
}

function StatusBadge({ status, scheduledStartAt }) {
  if (status === 'active') return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.35)', borderRadius: 20, padding: '3px 10px', fontSize: 11, color: '#4ade80', fontWeight: 700 }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
      Jonli
    </span>
  );
  if (status === 'scheduled') {
    const started = scheduledStartAt && new Date(scheduledStartAt) <= new Date();
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: started ? 'rgba(34,197,94,0.15)' : 'rgba(59,130,246,0.15)', border: `1px solid ${started ? 'rgba(34,197,94,0.35)' : 'rgba(59,130,246,0.35)'}`, borderRadius: 20, padding: '3px 10px', fontSize: 11, color: started ? '#4ade80' : '#60a5fa', fontWeight: 700 }}>
        {started ? '⚡ Boshlandi' : '🕐 Rejalashtirilgan'}
      </span>
    );
  }
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 20, padding: '3px 10px', fontSize: 11, color: 'rgba(255,255,255,0.35)', fontWeight: 700 }}>
      Passiv
    </span>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <div
      onClick={() => onChange(!checked)}
      style={{
        width: 42, height: 24, borderRadius: 12, cursor: 'pointer',
        background: checked ? '#3b82f6' : 'rgba(255,255,255,0.1)',
        border: `1px solid ${checked ? '#2563eb' : 'rgba(255,255,255,0.15)'}`,
        position: 'relative', transition: 'all 0.2s',
      }}
    >
      <div style={{
        width: 18, height: 18, borderRadius: '50%', background: '#fff',
        position: 'absolute', top: 2,
        left: checked ? 20 : 2,
        transition: 'left 0.2s',
        boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
      }} />
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [scenarios, setScenarios] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loadingS, setLoadingS] = useState(true);
  const [loadingSess, setLoadingSess] = useState(true);
  const [activeTab, setActiveTab] = useState('scenarios');
  const [creating, setCreating] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [notification, setNotification] = useState(null);

  const notify = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  useEffect(() => {
    api.adminCheck().catch(() => navigate('/admin/login'));
    api.listScenarios().then(setScenarios).finally(() => setLoadingS(false));
    api.adminSessions().then(setSessions).finally(() => setLoadingSess(false));
  }, []);

  const handleLogout = async () => {
    await api.adminLogout().catch(() => {});
    navigate('/admin/login');
  };

  const handleCreate = async () => {
    setCreating(true);
    try {
      const s = await api.createScenario({ title: 'Yangi stsenariy', description: '...', setting: '...', totalQuestionsAllowed: 10 });
      navigate(`/admin/scenario/${s.id}`);
    } catch { notify("Yaratib bo'lmadi", 'error'); }
    finally { setCreating(false); }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteScenario(id);
      setScenarios(prev => prev.filter(s => s.id !== id));
      setDeleteConfirm(null);
      notify("O'chirildi");
    } catch { notify("O'chirib bo'lmadi", 'error'); }
  };

  const handlePublish = async (id, published) => {
    try {
      const updated = await api.publishScenario(id, published);
      setScenarios(prev => prev.map(s => s.id === id ? updated : s));
    } catch { notify('Yangilanmadi', 'error'); }
  };

  const correctCount = sessions.filter(s => s.isCorrect).length;
  const submittedSessions = sessions.filter(s => s.submittedAt);
  const avgScore = submittedSessions.length
    ? Math.round(submittedSessions.reduce((a, s) => a + (s.score || 0), 0) / submittedSessions.length)
    : 0;

  return (
    <div style={{ minHeight: '100vh', background: '#060c18', fontFamily: "'Georgia', serif", position: 'relative' }}>
      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; } to { opacity: 1; }
        }
        .row-hover:hover { background: rgba(255,255,255,0.04) !important; }
        .tab-btn { background: none; border: none; cursor: pointer; font-family: 'Georgia', serif; transition: all 0.2s; }
        .action-btn {
          background: none; border: 1px solid rgba(255,255,255,0.12); border-radius: 7px;
          padding: 5px 12px; cursor: pointer; font-size: 12px; font-family: 'Georgia', serif;
          color: rgba(255,255,255,0.6); transition: all 0.2s;
        }
        .action-btn:hover { border-color: rgba(255,255,255,0.3); color: #fff; }
        .delete-btn { border-color: rgba(239,68,68,0.3); color: rgba(239,68,68,0.7); }
        .delete-btn:hover { border-color: #ef4444; color: #f87171; background: rgba(239,68,68,0.08); }
        .icon-btn {
          width: 32px; height: 32px; border-radius: 8px;
          background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1);
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: all 0.2s; color: rgba(255,255,255,0.5);
          font-size: 14px;
        }
        .icon-btn:hover { background: rgba(255,255,255,0.08); color: #fff; }
      `}</style>

      {/* Notification */}
      {notification && (
        <div style={{
          position: 'fixed', top: 20, right: 20, zIndex: 9999,
          background: notification.type === 'error' ? 'rgba(239,68,68,0.15)' : 'rgba(34,197,94,0.15)',
          border: `1px solid ${notification.type === 'error' ? 'rgba(239,68,68,0.4)' : 'rgba(34,197,94,0.4)'}`,
          borderRadius: 12, padding: '12px 20px',
          color: notification.type === 'error' ? '#f87171' : '#4ade80',
          fontSize: 14, fontWeight: 600,
          animation: 'slideIn 0.3s ease-out',
        }}>
          {notification.type === 'error' ? '✕ ' : '✓ '}{notification.msg}
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100,
          background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          animation: 'fadeIn 0.2s ease-out',
        }} onClick={() => setDeleteConfirm(null)}>
          <div style={{
            background: '#0d1929', border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: 16, padding: 28, maxWidth: 380, width: '90%',
            animation: 'slideIn 0.2s ease-out',
          }} onClick={e => e.stopPropagation()}>
            <h3 style={{ color: '#f87171', fontWeight: 700, marginBottom: 8, fontSize: 18 }}>O'chirishni tasdiqlang</h3>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
              <strong style={{ color: '#fff' }}>"{deleteConfirm.title}"</strong> stsenariysi va unga bog'liq barcha ma'lumotlar o'chiriladi. Bu amalni qaytarib bo'lmaydi.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setDeleteConfirm(null)} className="action-btn" style={{ flex: 1, padding: '10px 0', textAlign: 'center', fontSize: 13 }}>
                Bekor qilish
              </button>
              <button onClick={() => handleDelete(deleteConfirm.id)} style={{
                flex: 1, padding: '10px 0', borderRadius: 8, border: 'none',
                background: '#dc2626', color: '#fff', cursor: 'pointer',
                fontWeight: 700, fontSize: 13, fontFamily: "'Georgia', serif",
              }}>
                Ha, o'chirish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 28px', borderBottom: '1px solid rgba(255,255,255,0.07)',
        background: 'rgba(6,12,24,0.9)', backdropFilter: 'blur(8px)',
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg,#3b82f6,#6366f1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg viewBox="0 0 24 24" width={18} height={18} fill="white">
              <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
            </svg>
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#fff' }}>O'qituvchi paneli</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>Boshqaruv tizimi</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleCreate} disabled={creating} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 16px', borderRadius: 9, border: 'none',
            background: 'linear-gradient(135deg,#1d4ed8,#4f46e5)',
            color: '#fff', fontWeight: 700, fontSize: 13,
            cursor: creating ? 'not-allowed' : 'pointer',
            fontFamily: "'Georgia', serif", opacity: creating ? 0.7 : 1,
            transition: 'all 0.2s',
          }}>
            <span style={{ fontSize: 16 }}>+</span>
            {creating ? 'Yaratilmoqda...' : 'Yangi stsenariy'}
          </button>
          <button onClick={handleLogout} style={{
            padding: '8px 14px', borderRadius: 9,
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
            color: '#f87171', fontWeight: 600, fontSize: 13,
            cursor: 'pointer', fontFamily: "'Georgia', serif",
          }}>
            Chiqish
          </button>
        </div>
      </header>

      <div style={{ padding: '24px 28px', maxWidth: 1200, margin: '0 auto' }}>
        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 28 }}>
          <StatCard icon="📋" label="Jami stsenariy" value={scenarios.length} color="#60a5fa" />
          <StatCard icon="⚡" label="Faol stsenariy" value={scenarios.filter(s => s.status === 'active').length} color="#4ade80" />
          <StatCard icon="🎮" label="Jami sessiya" value={sessions.length} color="#a78bfa" />
          <StatCard icon="🏆" label="To'g'ri topdi" value={correctCount} color="#fbbf24" />
          <StatCard icon="📊" label="O'rtacha ball" value={avgScore} color="#f472b6" />
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex', gap: 2, marginBottom: 20,
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 12, padding: 4, width: 'fit-content',
        }}>
          {[
            { key: 'scenarios', label: `Stsenariylar (${scenarios.length})` },
            { key: 'sessions', label: `Natijalar (${sessions.length})` },
          ].map(tab => (
            <button
              key={tab.key}
              className="tab-btn"
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: '8px 18px', borderRadius: 9, fontSize: 13, fontWeight: 600,
                background: activeTab === tab.key ? 'rgba(59,130,246,0.2)' : 'transparent',
                color: activeTab === tab.key ? '#93c5fd' : 'rgba(255,255,255,0.4)',
                border: activeTab === tab.key ? '1px solid rgba(59,130,246,0.35)' : '1px solid transparent',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Scenarios Table */}
        {activeTab === 'scenarios' && (
          <div style={{
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 14, overflow: 'hidden',
          }}>
            {loadingS ? (
              <div style={{ padding: 48, textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>Yuklanmoqda...</div>
            ) : scenarios.length === 0 ? (
              <div style={{ padding: 64, textAlign: 'center' }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
                <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 14 }}>Hali stsenariy yo'q</p>
                <button onClick={handleCreate} style={{
                  marginTop: 16, padding: '10px 24px', borderRadius: 9,
                  background: 'rgba(59,130,246,0.2)', border: '1px solid rgba(59,130,246,0.4)',
                  color: '#60a5fa', cursor: 'pointer', fontWeight: 600, fontSize: 14,
                  fontFamily: "'Georgia', serif",
                }}>+ Birinchi stsenariy yaratish</button>
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    {['ID', 'Nomi', 'Holat', 'Savollar', 'Nashr', 'Harakatlar'].map(h => (
                      <th key={h} style={{
                        padding: '12px 16px', textAlign: 'left',
                        fontSize: 10, fontWeight: 700,
                        color: 'rgba(255,255,255,0.3)',
                        textTransform: 'uppercase', letterSpacing: '0.1em',
                        fontFamily: "'Georgia', serif",
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {scenarios.map(s => (
                    <tr key={s.id} className="row-hover" style={{
                      borderBottom: '1px solid rgba(255,255,255,0.04)',
                      transition: 'background 0.15s',
                    }}>
                      <td style={{ padding: '14px 16px', color: 'rgba(255,255,255,0.25)', fontSize: 12 }}>#{s.id}</td>
                      <td style={{ padding: '14px 16px' }}>
                        <button onClick={() => navigate(`/admin/scenario/${s.id}`)} style={{
                          background: 'none', border: 'none', cursor: 'pointer',
                          color: '#93c5fd', fontWeight: 700, fontSize: 14,
                          fontFamily: "'Georgia', serif", padding: 0,
                        }}>
                          {s.title}
                        </button>
                        {s.setting && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 2 }}>{s.setting}</div>}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <StatusBadge status={s.status} scheduledStartAt={s.scheduledStartAt} />
                      </td>
                      <td style={{ padding: '14px 16px', color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>
                        {s.totalQuestionsAllowed} ta
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <Toggle checked={s.published} onChange={v => handlePublish(s.id, v)} />
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="action-btn" onClick={() => navigate(`/admin/scenario/${s.id}`)}>
                            ✏ Tahrir
                          </button>
                          <button className="action-btn delete-btn" onClick={() => setDeleteConfirm(s)}>
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Sessions Table */}
        {activeTab === 'sessions' && (
          <div style={{
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 14, overflow: 'hidden',
          }}>
            {loadingSess ? (
              <div style={{ padding: 48, textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>Yuklanmoqda...</div>
            ) : sessions.length === 0 ? (
              <div style={{ padding: 64, textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🎮</div>
                <p>Hali natija yo'q</p>
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    {['#', "O'quvchi", 'Stsenariy', 'Ball', "To'g'ri", 'Savollar', 'Sana'].map(h => (
                      <th key={h} style={{
                        padding: '12px 16px', textAlign: 'left',
                        fontSize: 10, fontWeight: 700,
                        color: 'rgba(255,255,255,0.3)',
                        textTransform: 'uppercase', letterSpacing: '0.1em',
                        fontFamily: "'Georgia', serif",
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sessions.map(s => (
                    <tr key={s.id} className="row-hover" style={{
                      borderBottom: '1px solid rgba(255,255,255,0.04)',
                      transition: 'background 0.15s',
                    }}>
                      <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.25)', fontSize: 12 }}>{s.id}</td>
                      <td style={{ padding: '12px 16px', fontWeight: 700, color: '#fff', fontSize: 14 }}>{s.studentName}</td>
                      <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>{s.scenarioTitle || `#${s.scenarioId}`}</td>
                      <td style={{ padding: '12px 16px' }}>
                        {s.score != null ? (
                          <span style={{
                            fontWeight: 900, fontSize: 15,
                            color: s.score >= 85 ? '#4ade80' : s.score >= 65 ? '#60a5fa' : s.score >= 40 ? '#fbbf24' : '#f87171',
                          }}>{s.score}</span>
                        ) : <span style={{ color: 'rgba(255,255,255,0.2)' }}>—</span>}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {s.isCorrect == null
                          ? <span style={{ color: 'rgba(255,255,255,0.2)' }}>—</span>
                          : s.isCorrect
                          ? <span style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.35)', borderRadius: 20, padding: '2px 10px', fontSize: 11, color: '#4ade80', fontWeight: 700 }}>Ha</span>
                          : <span style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.35)', borderRadius: 20, padding: '2px 10px', fontSize: 11, color: '#f87171', fontWeight: 700 }}>Yo'q</span>
                        }
                      </td>
                      <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>
                        {s.questionsUsed}/{s.questionsAllowed}
                      </td>
                      <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.3)', fontSize: 12 }}>
                        {s.createdAt ? new Date(s.createdAt).toLocaleString('uz-UZ', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}