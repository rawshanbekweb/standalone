import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../api/client.js';

// ─── Reusable UI ────────────────────────────────────────────────────────────

function Label({ children }) {
  return (
    <div style={{ fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 8 }}>
      {children}
    </div>
  );
}

function Field({ label, children, hint }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <Label>{label}</Label>
      {children}
      {hint && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', marginTop: 5 }}>{hint}</div>}
    </div>
  );
}

const inputStyle = {
  width: '100%', background: 'rgba(255,255,255,0.04)',
  border: '1px solid rgba(255,255,255,0.1)', borderRadius: 9,
  padding: '10px 14px', color: '#fff', fontSize: 14,
  fontFamily: "'Georgia', serif", outline: 'none', boxSizing: 'border-box',
  transition: 'border-color 0.2s',
};

function Input({ value, onChange, placeholder, type = 'text', onFocus, onBlur }) {
  return (
    <input
      type={type} value={value || ''} onChange={e => onChange(e.target.value)}
      placeholder={placeholder} style={inputStyle}
      onFocus={e => { e.target.style.borderColor = 'rgba(59,130,246,0.6)'; onFocus?.(); }}
      onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; onBlur?.(); }}
    />
  );
}

function Textarea({ value, onChange, placeholder, rows = 3 }) {
  return (
    <textarea
      value={value || ''} onChange={e => onChange(e.target.value)}
      placeholder={placeholder} rows={rows}
      style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }}
      onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.6)'}
      onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
    />
  );
}

function Select({ value, onChange, options, placeholder }) {
  return (
    <select
      value={value || ''} onChange={e => onChange(e.target.value)}
      style={{ ...inputStyle, cursor: 'pointer' }}
      onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.6)'}
      onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

function NumberInput({ value, onChange, min = 1, max = 100 }) {
  return (
    <input
      type="number" value={value || ''} min={min} max={max}
      onChange={e => onChange(parseInt(e.target.value) || min)}
      style={{ ...inputStyle, width: 100 }}
      onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.6)'}
      onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
    />
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div
        onClick={() => onChange(!checked)}
        style={{
          width: 42, height: 24, borderRadius: 12, cursor: 'pointer',
          background: checked ? '#3b82f6' : 'rgba(255,255,255,0.1)',
          border: `1px solid ${checked ? '#2563eb' : 'rgba(255,255,255,0.15)'}`,
          position: 'relative', transition: 'all 0.2s', flexShrink: 0,
        }}
      >
        <div style={{
          width: 18, height: 18, borderRadius: '50%', background: '#fff',
          position: 'absolute', top: 2, left: checked ? 20 : 2,
          transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
        }} />
      </div>
      {label && <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{label}</span>}
    </div>
  );
}

function PrimaryBtn({ children, onClick, loading, disabled, danger }) {
  return (
    <button onClick={onClick} disabled={loading || disabled} style={{
      padding: '10px 22px', borderRadius: 9, border: 'none',
      background: danger ? '#dc2626' : loading || disabled ? 'rgba(59,130,246,0.3)' : 'linear-gradient(135deg,#1d4ed8,#4f46e5)',
      color: '#fff', fontWeight: 700, fontSize: 13,
      cursor: loading || disabled ? 'not-allowed' : 'pointer',
      fontFamily: "'Georgia', serif", transition: 'all 0.2s',
    }}>
      {loading ? 'Saqlanmoqda...' : children}
    </button>
  );
}

function SecBtn({ children, onClick, small }) {
  return (
    <button onClick={onClick} style={{
      padding: small ? '6px 12px' : '9px 18px', borderRadius: 8,
      background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)',
      color: 'rgba(255,255,255,0.7)', fontWeight: 600,
      fontSize: small ? 12 : 13, cursor: 'pointer',
      fontFamily: "'Georgia', serif", transition: 'all 0.2s',
    }}
      onMouseEnter={e => { e.target.style.background = 'rgba(255,255,255,0.09)'; e.target.style.color = '#fff'; }}
      onMouseLeave={e => { e.target.style.background = 'rgba(255,255,255,0.05)'; e.target.style.color = 'rgba(255,255,255,0.7)'; }}
    >
      {children}
    </button>
  );
}

function DangerBtn({ children, onClick, small }) {
  return (
    <button onClick={onClick} style={{
      padding: small ? '5px 10px' : '8px 16px', borderRadius: 8,
      background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
      color: 'rgba(239,68,68,0.8)', fontWeight: 600,
      fontSize: small ? 11 : 13, cursor: 'pointer',
      fontFamily: "'Georgia', serif", transition: 'all 0.2s',
    }}>
      {children}
    </button>
  );
}

// ─── Modal ──────────────────────────────────────────────────────────────────

function Modal({ open, onClose, title, children, width = 520 }) {
  if (!open) return null;
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
    }} onClick={onClose}>
      <div style={{
        background: '#0d1929', border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 18, padding: 28, width: '100%', maxWidth: width,
        maxHeight: '88vh', overflowY: 'auto',
        animation: 'slideIn 0.2s ease-out',
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
          <h3 style={{ color: '#fff', fontWeight: 700, fontSize: 17, margin: 0 }}>{title}</h3>
          <button onClick={onClose} style={{
            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 8, width: 30, height: 30, color: 'rgba(255,255,255,0.5)',
            cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Section card ────────────────────────────────────────────────────────────

function SectionCard({ title, count, action, children, accent = '#3b82f6' }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.02)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 14, overflow: 'hidden',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)',
        background: 'rgba(255,255,255,0.02)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 3, height: 18, borderRadius: 2, background: accent }} />
          <span style={{ fontWeight: 700, color: '#fff', fontSize: 14 }}>{title}</span>
          {count !== undefined && (
            <span style={{
              background: `${accent}20`, border: `1px solid ${accent}40`,
              borderRadius: 20, padding: '1px 9px', fontSize: 11, color: accent, fontWeight: 700,
            }}>{count}</span>
          )}
        </div>
        {action}
      </div>
      <div style={{ padding: 20 }}>{children}</div>
    </div>
  );
}

// ─── Sprite preview ──────────────────────────────────────────────────────────

function SpritePreview({ style: spriteStyle, imageUrl }) {
  if (imageUrl) {
    return <img src={imageUrl} alt="" style={{ width: 48, height: 64, objectFit: 'cover', borderRadius: 8 }} />;
  }
  const colors = {
    detective: '#3b82f6', suspect: '#f59e0b', witness: '#22c55e',
    villain: '#ef4444', official: '#8b5cf6', default: '#6b7280',
  };
  const c = colors[spriteStyle] || colors.default;
  return (
    <div style={{ width: 44, height: 58, position: 'relative', display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: 18, height: 18, borderRadius: '50%', background: c, position: 'absolute', top: 0 }} />
      <div style={{ width: 28, height: 28, borderRadius: '6px 6px 0 0', background: c, opacity: 0.8, position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)' }} />
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function ScenarioEditor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [scenario, setScenario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('info');
  const [notification, setNotification] = useState(null);

  const [characters, setCharacters] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [clues, setClues] = useState([]);
  const [answers, setAnswers] = useState({});
  const [expandedQ, setExpandedQ] = useState(null);

  // Modal states
  const [charModal, setCharModal] = useState(null);
  const [qModal, setQModal] = useState(null);
  const [ansModal, setAnsModal] = useState(null);
  const [clueModal, setClueModal] = useState(false);

  // Form states
  const [charForm, setCharForm] = useState({});
  const [qForm, setQForm] = useState({});
  const [ansForm, setAnsForm] = useState({});
  const [clueForm, setClueForm] = useState({ clueText: '' });

  // Scenario form
  const [form, setForm] = useState({});

  const notify = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const load = async () => {
    try {
      const sc = await api.getScenario(id);
      setScenario(sc);
      setCharacters(sc.characters || []);
      setQuestions(sc.questions || []);
      setClues(sc.clues || []);
      setForm({
        title: sc.title, description: sc.description, setting: sc.setting,
        totalQuestionsAllowed: sc.totalQuestionsAllowed,
        finalExplanation: sc.finalExplanation || '',
        correctReasoning: sc.correctReasoning || '',
        backgroundImageUrl: sc.backgroundImageUrl || '',
        status: sc.status || 'passive',
        culpritCharacterId: sc.culpritCharacterId || '',
        published: sc.published || false,
      });
    } catch { notify('Yuklanmadi', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    api.adminCheck().catch(() => navigate('/admin/login'));
    load();
  }, [id]);

  const loadAnswers = async (qId) => {
    if (answers[qId]) return;
    const ans = await api.listAnswers(qId).catch(() => []);
    setAnswers(prev => ({ ...prev, [qId]: ans }));
  };

  // ── Save scenario ────────────────────────────────────────────────────────

  const handleSaveScenario = async () => {
    setSaving(true);
    try {
      await api.updateScenario(id, {
        ...form,
        culpritCharacterId: form.culpritCharacterId || null,
      });
      notify('Stsenariy saqlandi ✓');
    } catch { notify('Saqlanmadi', 'error'); }
    finally { setSaving(false); }
  };

  // ── Characters ───────────────────────────────────────────────────────────

  const openCharModal = (char = null) => {
    setCharForm(char ? { ...char } : { name: '', role: '', bio: '', spriteStyle: 'detective', imageUrl: '', isCulprit: false });
    setCharModal(char || 'new');
  };

  const handleSaveChar = async () => {
    if (!charForm.name?.trim()) { notify('Ism kiritilmagan', 'error'); return; }
    try {
      if (charModal?.id) {
        const updated = await api.updateCharacter(id, charModal.id, charForm);
        setCharacters(prev => prev.map(c => c.id === charModal.id ? updated : c));
      } else {
        const created = await api.createCharacter(id, charForm);
        setCharacters(prev => [...prev, created]);
      }
      setCharModal(null);
      notify('Shaxs saqlandi ✓');
    } catch { notify('Saqlanmadi', 'error'); }
  };

  const handleDeleteChar = async (cid) => {
    try {
      await api.deleteCharacter(id, cid);
      setCharacters(prev => prev.filter(c => c.id !== cid));
      notify("O'chirildi");
    } catch { notify("O'chirib bo'lmadi", 'error'); }
  };

  // ── Questions ────────────────────────────────────────────────────────────

  const openQModal = (q = null) => {
    setQForm(q ? { ...q } : { questionText: '', isUniversal: false, targetCharacterId: '' });
    setQModal(q || 'new');
  };

  const handleSaveQ = async () => {
    if (!qForm.questionText?.trim()) { notify('Savol matni kiritilmagan', 'error'); return; }
    try {
      const payload = { ...qForm, scenarioId: parseInt(id), targetCharacterId: qForm.targetCharacterId || null };
      if (qModal?.id) {
        const updated = await api.updateQuestion(qModal.id, payload);
        setQuestions(prev => prev.map(q => q.id === qModal.id ? updated : q));
      } else {
        const created = await api.createQuestion(payload);
        setQuestions(prev => [...prev, created]);
      }
      setQModal(null);
      notify('Savol saqlandi ✓');
    } catch { notify('Saqlanmadi', 'error'); }
  };

  const handleDeleteQ = async (qid) => {
    try {
      await api.deleteQuestion(qid);
      setQuestions(prev => prev.filter(q => q.id !== qid));
      notify("O'chirildi");
    } catch { notify("O'chirib bo'lmadi", 'error'); }
  };

  // ── Answers ──────────────────────────────────────────────────────────────

  const openAnsModal = (questionId, ans = null) => {
    setAnsForm(ans ? { ...ans } : { characterId: '', responseText: '', revealsClue: false, clueId: '' });
    setAnsModal({ questionId, answerId: ans?.id || null });
    loadAnswers(questionId);
  };

  const handleSaveAns = async () => {
    if (!ansForm.characterId) { notify('Shaxs tanlanmagan', 'error'); return; }
    if (!ansForm.responseText?.trim()) { notify('Javob matni kiritilmagan', 'error'); return; }
    try {
      const payload = {
        ...ansForm,
        questionId: ansModal.questionId,
        clueId: ansForm.revealsClue && ansForm.clueId ? ansForm.clueId : null,
      };
      if (ansModal.answerId) {
        const updated = await api.updateAnswer(ansModal.answerId, payload);
        setAnswers(prev => ({ ...prev, [ansModal.questionId]: (prev[ansModal.questionId] || []).map(a => a.id === ansModal.answerId ? updated : a) }));
      } else {
        const created = await api.createAnswer(payload);
        setAnswers(prev => ({ ...prev, [ansModal.questionId]: [...(prev[ansModal.questionId] || []), created] }));
      }
      setAnsModal(null);
      notify('Javob saqlandi ✓');
    } catch { notify('Saqlanmadi', 'error'); }
  };

  const handleDeleteAns = async (questionId, answerId) => {
    try {
      await api.deleteAnswer(answerId);
      setAnswers(prev => ({ ...prev, [questionId]: (prev[questionId] || []).filter(a => a.id !== answerId) }));
      notify("O'chirildi");
    } catch { notify("O'chirib bo'lmadi", 'error'); }
  };

  // ── Clues ────────────────────────────────────────────────────────────────

  const handleSaveClue = async () => {
    if (!clueForm.clueText?.trim()) { notify('Ip matni kiritilmagan', 'error'); return; }
    try {
      const created = await api.createClue({ scenarioId: parseInt(id), clueText: clueForm.clueText });
      setClues(prev => [...prev, created]);
      setClueModal(false);
      setClueForm({ clueText: '' });
      notify('Ip qo\'shildi ✓');
    } catch { notify('Saqlanmadi', 'error'); }
  };

  const handleDeleteClue = async (clueId) => {
    try {
      await api.deleteClue(clueId);
      setClues(prev => prev.filter(c => c.id !== clueId));
      notify("O'chirildi");
    } catch { notify("O'chirib bo'lmadi", 'error'); }
  };

  // ─────────────────────────────────────────────────────────────────────────

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#060c18', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
        <p>Yuklanmoqda...</p>
      </div>
    </div>
  );

  const tabs = [
    { key: 'info', label: 'Asosiy' },
    { key: 'chars', label: `Shaxslar (${characters.length})` },
    { key: 'questions', label: `Savollar (${questions.length})` },
    { key: 'clues', label: `Iplar (${clues.length})` },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#060c18', fontFamily: "'Georgia', serif" }}>
      <style>{`
        @keyframes slideIn { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
        .tab-btn { background:none; border:none; cursor:pointer; font-family:'Georgia',serif; transition:all 0.2s; }
      `}</style>

      {/* Notification */}
      {notification && (
        <div style={{
          position: 'fixed', top: 20, right: 20, zIndex: 9999,
          background: notification.type === 'error' ? 'rgba(239,68,68,0.15)' : 'rgba(34,197,94,0.15)',
          border: `1px solid ${notification.type === 'error' ? 'rgba(239,68,68,0.4)' : 'rgba(34,197,94,0.4)'}`,
          borderRadius: 12, padding: '12px 20px',
          color: notification.type === 'error' ? '#f87171' : '#4ade80',
          fontSize: 14, fontWeight: 600, animation: 'slideIn 0.3s ease-out',
        }}>
          {notification.type === 'error' ? '✕ ' : '✓ '}{notification.msg}
        </div>
      )}

      {/* Character Modal */}
      <Modal open={!!charModal} onClose={() => setCharModal(null)} title={charModal?.id ? 'Shaxsni tahrirlash' : 'Yangi shaxs'}>
        <Field label="Ism *"><Input value={charForm.name} onChange={v => setCharForm(p => ({ ...p, name: v }))} placeholder="Masalan: Ahmad Karimov" /></Field>
        <Field label="Rol"><Input value={charForm.role} onChange={v => setCharForm(p => ({ ...p, role: v }))} placeholder="Masalan: Kutubxonachi" /></Field>
        <Field label="Tarjimai hol"><Textarea value={charForm.bio} onChange={v => setCharForm(p => ({ ...p, bio: v }))} placeholder="Qisqacha ma'lumot..." rows={2} /></Field>
        <Field label="Ko'rinish">
          <Select value={charForm.spriteStyle} onChange={v => setCharForm(p => ({ ...p, spriteStyle: v }))} options={[
            { value: 'detective', label: '🔍 Detektiv' },
            { value: 'suspect', label: '🎭 Shubhali' },
            { value: 'witness', label: '👁 Guvoh' },
            { value: 'villain', label: '😈 Yovuz' },
            { value: 'official', label: '🎓 Rasmiy' },
            { value: 'default', label: '👤 Oddiy' },
          ]} />
        </Field>
        <Field label="Rasm URL" hint="Ixtiyoriy — bo'sh qoldirsangiz sprite ishlatiladi">
          <Input value={charForm.imageUrl} onChange={v => setCharForm(p => ({ ...p, imageUrl: v }))} placeholder="https://..." />
        </Field>
        <div style={{ marginBottom: 24 }}>
          <Toggle
            checked={charForm.isCulprit}
            onChange={v => setCharForm(p => ({ ...p, isCulprit: v }))}
            label="Bu shaxs aybdor"
          />
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <SecBtn onClick={() => setCharModal(null)}>Bekor</SecBtn>
          <PrimaryBtn onClick={handleSaveChar}>Saqlash</PrimaryBtn>
        </div>
      </Modal>

      {/* Question Modal */}
      <Modal open={!!qModal} onClose={() => setQModal(null)} title={qModal?.id ? 'Savolni tahrirlash' : 'Yangi savol'}>
        <Field label="Savol matni *">
          <Textarea value={qForm.questionText} onChange={v => setQForm(p => ({ ...p, questionText: v }))} placeholder="Masalan: O'sha kechasi qayerda edingiz?" rows={2} />
        </Field>
        <div style={{ marginBottom: 20 }}>
          <Toggle
            checked={qForm.isUniversal}
            onChange={v => setQForm(p => ({ ...p, isUniversal: v, targetCharacterId: v ? '' : p.targetCharacterId }))}
            label="Umumiy savol (barcha shaxslarga beriladi)"
          />
        </div>
        {!qForm.isUniversal && (
          <Field label="Maqsad shaxs" hint="Faqat shu shaxs uchun ko'rinadi">
            <Select
              value={qForm.targetCharacterId}
              onChange={v => setQForm(p => ({ ...p, targetCharacterId: v ? parseInt(v) : '' }))}
              placeholder="Shaxs tanlang..."
              options={characters.map(c => ({ value: c.id, label: c.name }))}
            />
          </Field>
        )}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <SecBtn onClick={() => setQModal(null)}>Bekor</SecBtn>
          <PrimaryBtn onClick={handleSaveQ}>Saqlash</PrimaryBtn>
        </div>
      </Modal>

      {/* Answer Modal */}
      <Modal open={!!ansModal} onClose={() => setAnsModal(null)} title="Javob qo'shish / tahrirlash">
        <Field label="Javob beruvchi shaxs *">
          <Select
            value={ansForm.characterId}
            onChange={v => setAnsForm(p => ({ ...p, characterId: v ? parseInt(v) : '' }))}
            placeholder="Shaxs tanlang..."
            options={characters.map(c => ({ value: c.id, label: c.name }))}
          />
        </Field>
        <Field label="Javob matni *">
          <Textarea value={ansForm.responseText} onChange={v => setAnsForm(p => ({ ...p, responseText: v }))} placeholder="Bu shaxsning javobi..." rows={3} />
        </Field>
        <div style={{ marginBottom: 20 }}>
          <Toggle
            checked={ansForm.revealsClue}
            onChange={v => setAnsForm(p => ({ ...p, revealsClue: v, clueId: v ? p.clueId : '' }))}
            label="Bu javob ip ochadi"
          />
        </div>
        {ansForm.revealsClue && (
          <Field label="Qaysi ip?" hint="Ip avval Iplar bo'limida yaratilgan bo'lishi kerak">
            <Select
              value={ansForm.clueId}
              onChange={v => setAnsForm(p => ({ ...p, clueId: v ? parseInt(v) : '' }))}
              placeholder="Ip tanlang..."
              options={clues.map(c => ({ value: c.id, label: `#${c.id}: ${c.clueText?.slice(0, 50)}` }))}
            />
          </Field>
        )}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <SecBtn onClick={() => setAnsModal(null)}>Bekor</SecBtn>
          <PrimaryBtn onClick={handleSaveAns}>Saqlash</PrimaryBtn>
        </div>
      </Modal>

      {/* Clue Modal */}
      <Modal open={clueModal} onClose={() => setClueModal(false)} title="Yangi ip">
        <Field label="Ip matni *" hint="O'quvchi topishi uchun muhim dalil">
          <Textarea value={clueForm.clueText} onChange={v => setClueForm({ clueText: v })} placeholder="Masalan: Devorga qon izlari topildi..." rows={3} />
        </Field>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <SecBtn onClick={() => setClueModal(false)}>Bekor</SecBtn>
          <PrimaryBtn onClick={handleSaveClue}>Qo'shish</PrimaryBtn>
        </div>
      </Modal>

      {/* ── Header ── */}
      <header style={{
        display: 'flex', alignItems: 'center', gap: 14, padding: '13px 24px',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        background: 'rgba(6,12,24,0.95)', backdropFilter: 'blur(8px)',
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <button onClick={() => navigate('/admin')} style={{
          width: 34, height: 34, borderRadius: 9,
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
          color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: 16,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>←</button>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#fff' }}>{scenario?.title || 'Stsenariy'}</div>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>Tahrirlash rejimi</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>Nashr:</div>
          <Toggle checked={form.published} onChange={v => {
            setForm(p => ({ ...p, published: v }));
            api.publishScenario(id, v).catch(() => {});
          }} />
        </div>
        <PrimaryBtn onClick={handleSaveScenario} loading={saving}>
          💾 Saqlash
        </PrimaryBtn>
      </header>

      {/* ── Tabs ── */}
      <div style={{
        display: 'flex', gap: 2, padding: '16px 24px 0',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        {tabs.map(tab => (
          <button key={tab.key} className="tab-btn" onClick={() => setActiveTab(tab.key)} style={{
            padding: '9px 18px', fontSize: 13, fontWeight: 600, borderRadius: '9px 9px 0 0',
            background: activeTab === tab.key ? 'rgba(59,130,246,0.15)' : 'transparent',
            color: activeTab === tab.key ? '#93c5fd' : 'rgba(255,255,255,0.4)',
            borderBottom: activeTab === tab.key ? '2px solid #3b82f6' : '2px solid transparent',
          }}>
            {tab.label}
          </button>
        ))}
      </div>

      <div style={{ padding: '24px', maxWidth: 900, margin: '0 auto' }}>

        {/* ── INFO TAB ── */}
        {activeTab === 'info' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <SectionCard title="Asosiy ma'lumotlar" accent="#3b82f6">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <Field label="Sarlavha *">
                      <Input value={form.title} onChange={v => setForm(p => ({ ...p, title: v }))} placeholder="Stsenariy nomi" />
                    </Field>
                  </div>
                  <Field label="Joylashuv">
                    <Input value={form.setting} onChange={v => setForm(p => ({ ...p, setting: v }))} placeholder="Masalan: 1920-yillar Toshkent" />
                  </Field>
                  <Field label="Savol soni">
                    <NumberInput value={form.totalQuestionsAllowed} onChange={v => setForm(p => ({ ...p, totalQuestionsAllowed: v }))} min={1} max={50} />
                  </Field>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <Field label="Tavsif">
                      <Textarea value={form.description} onChange={v => setForm(p => ({ ...p, description: v }))} placeholder="O'yinchilar ko'radigan voqea tavsifi..." rows={3} />
                    </Field>
                  </div>
                  <Field label="Holat">
                    <Select value={form.status} onChange={v => setForm(p => ({ ...p, status: v }))} options={[
                      { value: 'passive', label: '⚫ Passiv' },
                      { value: 'active', label: '🟢 Jonli' },
                      { value: 'scheduled', label: '🔵 Rejalashtirilgan' },
                    ]} />
                  </Field>
                  <Field label="Aybdor shaxs">
                    <Select
                      value={form.culpritCharacterId}
                      onChange={v => setForm(p => ({ ...p, culpritCharacterId: v ? parseInt(v) : '' }))}
                      placeholder="Tanlang..."
                      options={characters.map(c => ({ value: c.id, label: c.name }))}
                    />
                  </Field>
                </div>
              </SectionCard>
            </div>

            <SectionCard title="Qo'shimcha" accent="#8b5cf6">
              <Field label="Fon rasmi URL">
                <Input value={form.backgroundImageUrl} onChange={v => setForm(p => ({ ...p, backgroundImageUrl: v }))} placeholder="https://..." />
              </Field>
              <Field label="To'g'ri mantiq" hint="Ball hisoblash uchun kalit so'zlar">
                <Textarea value={form.correctReasoning} onChange={v => setForm(p => ({ ...p, correctReasoning: v }))} placeholder="To'g'ri mantiq matni..." rows={3} />
              </Field>
            </SectionCard>

            <SectionCard title="Final" accent="#f59e0b">
              <Field label="Final tushuntirish" hint="O'yin tugagach ko'rsatiladi">
                <Textarea value={form.finalExplanation} onChange={v => setForm(p => ({ ...p, finalExplanation: v }))} placeholder="Haqiqiy voqea qanday bo'lgan..." rows={5} />
              </Field>
            </SectionCard>
          </div>
        )}

        {/* ── CHARACTERS TAB ── */}
        {activeTab === 'chars' && (
          <SectionCard
            title="Shaxslar"
            count={characters.length}
            accent="#f59e0b"
            action={<SecBtn onClick={() => openCharModal()} small>+ Shaxs qo'shish</SecBtn>}
          >
            {characters.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'rgba(255,255,255,0.3)' }}>
                <div style={{ fontSize: 36, marginBottom: 10 }}>👤</div>
                <p style={{ fontSize: 14 }}>Hali shaxs qo'shilmagan</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {characters.map(c => (
                  <div key={c.id} style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
                    borderRadius: 12, padding: '12px 16px',
                    ...(c.isCulprit ? { borderColor: 'rgba(239,68,68,0.25)' } : {}),
                  }}>
                    <SpritePreview style={c.spriteStyle} imageUrl={c.imageUrl} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontWeight: 700, color: '#fff', fontSize: 14 }}>{c.name}</span>
                        {c.isCulprit && (
                          <span style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 20, padding: '1px 8px', fontSize: 10, color: '#f87171', fontWeight: 700 }}>
                            AYBDOR
                          </span>
                        )}
                      </div>
                      {c.role && <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>{c.role}</div>}
                      {c.bio && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', marginTop: 3, fontStyle: 'italic' }}>{c.bio}</div>}
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <SecBtn onClick={() => openCharModal(c)} small>✏ Tahrir</SecBtn>
                      <DangerBtn onClick={() => handleDeleteChar(c.id)} small>🗑</DangerBtn>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        )}

        {/* ── QUESTIONS TAB ── */}
        {activeTab === 'questions' && (
          <SectionCard
            title="Savollar va javoblar"
            count={questions.length}
            accent="#22c55e"
            action={<SecBtn onClick={() => openQModal()} small>+ Savol qo'shish</SecBtn>}
          >
            {questions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'rgba(255,255,255,0.3)' }}>
                <div style={{ fontSize: 36, marginBottom: 10 }}>❓</div>
                <p style={{ fontSize: 14 }}>Hali savol qo'shilmagan</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {questions.map(q => {
                  const isOpen = expandedQ === q.id;
                  const qAnswers = answers[q.id] || [];
                  const targetChar = characters.find(c => c.id === q.targetCharacterId);
                  return (
                    <div key={q.id} style={{
                      background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
                      borderRadius: 12, overflow: 'hidden',
                      ...(isOpen ? { borderColor: 'rgba(34,197,94,0.25)' } : {}),
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px' }}>
                        <button
                          onClick={() => {
                            const next = isOpen ? null : q.id;
                            setExpandedQ(next);
                            if (next) loadAnswers(next);
                          }}
                          style={{
                            width: 26, height: 26, borderRadius: 7,
                            background: isOpen ? 'rgba(34,197,94,0.15)' : 'rgba(255,255,255,0.06)',
                            border: `1px solid ${isOpen ? 'rgba(34,197,94,0.3)' : 'rgba(255,255,255,0.1)'}`,
                            color: isOpen ? '#4ade80' : 'rgba(255,255,255,0.5)',
                            cursor: 'pointer', fontSize: 13, flexShrink: 0,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}
                        >
                          {isOpen ? '▼' : '▶'}
                        </button>
                        <div style={{ flex: 1 }}>
                          <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>{q.questionText}</span>
                          <div style={{ marginTop: 4, display: 'flex', gap: 6 }}>
                            {q.isUniversal
                              ? <span style={{ fontSize: 10, background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 20, padding: '1px 8px', color: '#60a5fa', fontWeight: 700 }}>UMUMIY</span>
                              : targetChar && <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)' }}>→ {targetChar.name}</span>
                            }
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <SecBtn onClick={() => openQModal(q)} small>✏</SecBtn>
                          <SecBtn onClick={() => { openAnsModal(q.id); }} small>+ Javob</SecBtn>
                          <DangerBtn onClick={() => handleDeleteQ(q.id)} small>🗑</DangerBtn>
                        </div>
                      </div>

                      {isOpen && (
                        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '12px 16px 16px 54px', background: 'rgba(0,0,0,0.2)' }}>
                          <div style={{ fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
                            Javoblar ({qAnswers.length})
                          </div>
                          {qAnswers.length === 0 ? (
                            <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: 13, marginBottom: 10 }}>Hali javob yo'q</p>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }}>
                              {qAnswers.map(a => {
                                const aChar = characters.find(c => c.id === a.characterId);
                                return (
                                  <div key={a.id} style={{
                                    display: 'flex', alignItems: 'flex-start', gap: 12,
                                    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
                                    borderRadius: 10, padding: '10px 12px',
                                  }}>
                                    <div style={{ fontSize: 11, color: '#60a5fa', fontWeight: 700, minWidth: 90 }}>{aChar?.name || `#${a.characterId}`}</div>
                                    <div style={{ flex: 1, fontSize: 13, color: 'rgba(255,255,255,0.7)', lineHeight: 1.5 }}>{a.responseText}</div>
                                    {a.revealsClue && (
                                      <span style={{ background: 'rgba(251,191,36,0.15)', border: '1px solid rgba(251,191,36,0.35)', borderRadius: 20, padding: '2px 8px', fontSize: 10, color: '#fbbf24', fontWeight: 700, flexShrink: 0 }}>
                                        🔑 Ip #{a.clueId}
                                      </span>
                                    )}
                                    <div style={{ display: 'flex', gap: 5 }}>
                                      <SecBtn onClick={() => openAnsModal(q.id, a)} small>✏</SecBtn>
                                      <DangerBtn onClick={() => handleDeleteAns(q.id, a.id)} small>🗑</DangerBtn>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                          <SecBtn onClick={() => openAnsModal(q.id)} small>+ Javob qo'shish</SecBtn>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>
        )}

        {/* ── CLUES TAB ── */}
        {activeTab === 'clues' && (
          <SectionCard
            title="Iplar (dalillar)"
            count={clues.length}
            accent="#fbbf24"
            action={<SecBtn onClick={() => setClueModal(true)} small>+ Ip qo'shish</SecBtn>}
          >
            {clues.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'rgba(255,255,255,0.3)' }}>
                <div style={{ fontSize: 36, marginBottom: 10 }}>🔑</div>
                <p style={{ fontSize: 14 }}>Hali ip qo'shilmagan</p>
                <p style={{ fontSize: 12, marginTop: 4, color: 'rgba(255,255,255,0.2)' }}>Iplar javoblar orqali o'quvchilarga ochiladi</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {clues.map(c => (
                  <div key={c.id} style={{
                    display: 'flex', alignItems: 'flex-start', gap: 12,
                    background: 'rgba(251,191,36,0.05)', border: '1px solid rgba(251,191,36,0.15)',
                    borderRadius: 12, padding: '12px 16px',
                  }}>
                    <span style={{ background: 'rgba(251,191,36,0.2)', border: '1px solid rgba(251,191,36,0.35)', borderRadius: 8, padding: '3px 10px', fontSize: 11, color: '#fbbf24', fontWeight: 700, flexShrink: 0 }}>
                      #{c.id}
                    </span>
                    <span style={{ flex: 1, color: 'rgba(255,255,255,0.8)', fontSize: 14, lineHeight: 1.6 }}>{c.clueText}</span>
                    <DangerBtn onClick={() => handleDeleteClue(c.id)} small>🗑</DangerBtn>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        )}
      </div>
    </div>
  );
}