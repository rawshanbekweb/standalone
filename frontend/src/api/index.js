const BASE = '/api';

async function request(method, path, body, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    credentials: 'include',
    headers: body instanceof FormData ? undefined : { 'Content-Type': 'application/json' },
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.message || data.error || 'Server xatosi'), { data, status: res.status });
  return data;
}

export const api = {
  auth: {
    login: (body) => request('POST', '/auth/login', body),
    logout: () => request('POST', '/auth/logout'),
    me: () => request('GET', '/auth/me'),
  },
  scenarios: {
    list: (params = {}) => {
      const q = new URLSearchParams(params).toString();
      return request('GET', `/scenarios${q ? '?' + q : ''}`);
    },
    get: (id) => request('GET', `/scenarios/${id}`),
    create: (body) => request('POST', '/scenarios', body),
    update: (id, body) => request('PATCH', `/scenarios/${id}`, body),
    delete: (id) => request('DELETE', `/scenarios/${id}`),
    publish: (id, published) => request('PATCH', `/scenarios/${id}/publish`, { published }),
  },
  characters: {
    list: (scenarioId) => request('GET', `/scenarios/${scenarioId}/characters`),
    create: (scenarioId, body) => request('POST', `/scenarios/${scenarioId}/characters`, body),
    update: (scenarioId, charId, body) => request('PATCH', `/scenarios/${scenarioId}/characters/${charId}`, body),
    delete: (scenarioId, charId) => request('DELETE', `/scenarios/${scenarioId}/characters/${charId}`),
  },
  questions: {
    list: (scenarioId) => request('GET', `/scenarios/${scenarioId}/questions`),
    create: (scenarioId, body) => request('POST', `/scenarios/${scenarioId}/questions`, body),
    update: (scenarioId, qId, body) => request('PATCH', `/scenarios/${scenarioId}/questions/${qId}`, body),
    delete: (scenarioId, qId) => request('DELETE', `/scenarios/${scenarioId}/questions/${qId}`),
  },
  clues: {
    list: (scenarioId) => request('GET', `/scenarios/${scenarioId}/clues`),
    create: (scenarioId, body) => request('POST', `/scenarios/${scenarioId}/clues`, body),
    delete: (scenarioId, clueId) => request('DELETE', `/scenarios/${scenarioId}/clues/${clueId}`),
  },
  answers: {
    list: (params = {}) => {
      const q = new URLSearchParams(params).toString();
      return request('GET', `/answers${q ? '?' + q : ''}`);
    },
    create: (body) => request('POST', '/answers', body),
    update: (id, body) => request('PATCH', `/answers/${id}`, body),
    delete: (id) => request('DELETE', `/answers/${id}`),
  },
  sessions: {
    create: (body) => request('POST', '/sessions', body),
    get: (id) => request('GET', `/sessions/${id}`),
    ask: (id, body) => request('POST', `/sessions/${id}/ask`, body),
    verdict: (id, body) => request('POST', `/sessions/${id}/verdict`, body),
    listByScenario: (scenarioId) => request('GET', `/sessions/scenario/${scenarioId}`),
  },
  stats: {
    get: (scenarioId) => request('GET', `/scenarios/${scenarioId}/stats`),
  },
  upload: {
    background: async (file) => {
      const form = new FormData();
      form.append('image', file);
      return request('POST', '/upload/background', form);
    },
    character: async (file) => {
      const form = new FormData();
      form.append('image', file);
      return request('POST', '/upload/character', form);
    },
  },
};