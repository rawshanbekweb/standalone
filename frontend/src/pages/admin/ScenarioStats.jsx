import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button, Statistic, Card, Spin } from 'antd';
import { ArrowLeft, Users, CheckCircle, HelpCircle, Search } from 'lucide-react';
import { api } from '../../api/index';

export default function ScenarioStats() {
  const { id } = useParams();
  const scenarioId = parseInt(id || '0', 10);

  const { data: scenario, isLoading: sl } = useQuery({
    queryKey: ['scenario', scenarioId],
    queryFn: () => api.scenarios.get(scenarioId),
    enabled: !!scenarioId,
  });

  const { data: stats, isLoading: stl } = useQuery({
    queryKey: ['stats', scenarioId],
    queryFn: () => api.stats.get(scenarioId),
    enabled: !!scenarioId,
  });

  if (sl || stl) {
    return <div className="min-h-screen flex items-center justify-center"><Spin size="large" /></div>;
  }
  if (!scenario || !stats) {
    return <div className="min-h-screen flex items-center justify-center"><p style={{ color: '#ef4444' }}>Ma'lumotlar topilmadi.</p></div>;
  }

  const successRate = stats.completedSessions > 0 ? Math.round((stats.correctVerdicts / stats.completedSessions) * 100) : 0;

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg,#eff6ff,#fff,#eef2ff)' }}>
      <header style={{ background: '#fff', borderBottom: '1px solid #dbeafe', padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        <Link to="/admin"><Button icon={<ArrowLeft size={14} />} type="text" /></Link>
        <div>
          <h1 style={{ fontWeight: 700, fontSize: 20, margin: 0 }}>Statistika</h1>
          <p style={{ color: '#3b82f6', margin: 0, fontSize: 13 }}>{scenario.title}</p>
        </div>
      </header>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 16, marginBottom: 32 }}>
          <Card style={{ borderRadius: 14, border: '1px solid #dbeafe', textAlign: 'center' }}>
            <Users size={28} color="#2563eb" style={{ marginBottom: 12 }} />
            <Statistic title="Jami sessiyalar" value={stats.totalSessions} />
          </Card>
          <Card style={{ borderRadius: 14, border: '1px solid #dbeafe', textAlign: 'center' }}>
            <CheckCircle size={28} color="#16a34a" style={{ marginBottom: 12 }} />
            <Statistic title="Muvaffaqiyat" value={successRate} suffix="%" />
            <p style={{ fontSize: 11, color: '#9ca3af', margin: 0 }}>{stats.correctVerdicts} / {stats.completedSessions} yakunlagan</p>
          </Card>
          <Card style={{ borderRadius: 14, border: '1px solid #dbeafe', textAlign: 'center' }}>
            <HelpCircle size={28} color="#2563eb" style={{ marginBottom: 12 }} />
            <Statistic title="O'rtacha savollar" value={Math.round(stats.averageQuestionsUsed * 10) / 10} />
            <p style={{ fontSize: 11, color: '#9ca3af', margin: 0 }}>max {scenario.total_questions_allowed}</p>
          </Card>
          <Card style={{ borderRadius: 14, border: '1px solid #dbeafe', textAlign: 'center' }}>
            <Search size={28} color="#2563eb" style={{ marginBottom: 12 }} />
            <Statistic title="O'rtacha iplar" value={Math.round(stats.averageCluesFound * 10) / 10} />
            <p style={{ fontSize: 11, color: '#9ca3af', margin: 0 }}>jami {scenario.clues?.length || 0}</p>
          </Card>
        </div>

        <Link to="/admin">
          <Button icon={<ArrowLeft size={14} />}>Boshqaruv paneliga</Button>
        </Link>
      </div>
    </div>
  );
}
