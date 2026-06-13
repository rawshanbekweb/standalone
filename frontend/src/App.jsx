import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Lobby        from '../src/pages/play/Lobby.jsx'; 
import Briefing      from './pages/play/Briefing.jsx';
import Game          from './pages/play/Game.jsx';
import Verdict       from './pages/play/Verdict.jsx';
import Result        from './pages/play/Result.jsx';
import AdminLogin    from './pages/admin/Login.jsx';
import AdminDashboard from './pages/admin/Dashboard.jsx';
import ScenarioEditor from './pages/admin/ScenarioEditor.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Student routes */}
        <Route path="/"                              element={<Lobby />} />
        <Route path="/play/:scenarioId"              element={<Briefing />} />
        <Route path="/play/:scenarioId/game"         element={<Game />} />
        <Route path="/play/:scenarioId/verdict"      element={<Verdict />} />
        <Route path="/play/:scenarioId/result"       element={<Result />} />

        {/* Admin routes */}
        <Route path="/admin/login"                   element={<AdminLogin />} />
        <Route path="/admin"                         element={<AdminDashboard />} />
        <Route path="/admin/scenario/:id"            element={<ScenarioEditor />} />

        {/* Fallback */}
        <Route path="*"                              element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
