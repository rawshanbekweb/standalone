const BASE = '/api';

async function req(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.error || data.message || `HTTP ${res.status}`);
    err.code = data.code;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  // ── Scenarios ──────────────────────────────────────────────────────────
  listScenarios:   (params = {}) => req('GET', `/scenarios?${new URLSearchParams(params)}`),
  getScenario:     (id)          => req('GET', `/scenarios/${id}`),
  createScenario:  (data)        => req('POST', '/scenarios', data),
  updateScenario:  (id, data)    => req('PATCH', `/scenarios/${id}`, data),
  deleteScenario:  (id)          => req('DELETE', `/scenarios/${id}`),
  publishScenario: (id, published) => req('PATCH', `/scenarios/${id}/publish`, { published }),

  // ── Characters ─────────────────────────────────────────────────────────
  listCharacters:   (sid)        => req('GET', `/scenarios/${sid}/characters`),
  createCharacter:  (sid, data)  => req('POST', `/scenarios/${sid}/characters`, data),
  updateCharacter:  (sid, cid, data) => req('PATCH', `/scenarios/${sid}/characters/${cid}`, data),
  deleteCharacter:  (sid, cid)   => req('DELETE', `/scenarios/${sid}/characters/${cid}`),

  // ── Questions ──────────────────────────────────────────────────────────
  listQuestions:   (sid)         => req('GET', `/scenarios/${sid}/questions`),
  createQuestion:  (data)        => req('POST', '/questions', data),
  updateQuestion:  (id, data)    => req('PATCH', `/questions/${id}`, data),
  deleteQuestion:  (id)          => req('DELETE', `/questions/${id}`),

  // ── Answers ────────────────────────────────────────────────────────────
  listAnswers:     (questionId)  => req('GET', `/answers?questionId=${questionId}`),
  createAnswer:    (data)        => req('POST', '/answers', data),
  updateAnswer:    (id, data)    => req('PATCH', `/answers/${id}`, data),
  deleteAnswer:    (id)          => req('DELETE', `/answers/${id}`),

  // ── Clues ──────────────────────────────────────────────────────────────
  listClues:       (sid)         => req('GET', `/scenarios/${sid}/clues`),
  createClue:      (data)        => req('POST', '/clues', data),
  deleteClue:      (id)          => req('DELETE', `/clues/${id}`),

  // ── Sessions ───────────────────────────────────────────────────────────
  createSession:   (data)        => req('POST', '/sessions', data),
  getSession:      (id)          => req('GET', `/sessions/${id}`),
  askQuestion:     (sid, data)   => req('POST', `/sessions/${sid}/ask`, data),
  submitVerdict:   (sid, data)   => req('POST', `/sessions/${sid}/verdict`, data),
  listSessions:    ()            => req('GET', '/sessions'),

  // ── Admin ──────────────────────────────────────────────────────────────
  adminLogin:      (password)    => req('POST', '/admin/login', { password }),
  adminLogout:     ()            => req('POST', '/admin/logout'),
  adminCheck:      ()            => req('GET', '/admin/me'),
  adminSessions:   ()            => req('GET', '/admin/sessions'),
};
