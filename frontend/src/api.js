// Em dev, o Vite faz proxy de /api para o backend local (vite.config.js).
// Em produção (Vercel), o frontend e o backend são projetos separados —
// defina VITE_API_URL com a URL pública do backend (ex: https://compras-api.vercel.app/api).
const BASE = import.meta.env.VITE_API_URL || '/api';

function getToken() {
  return localStorage.getItem('token');
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && path !== '/login') {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    window.location.reload();
    throw new Error('Sessão expirada. Faça login novamente.');
  }

  if (!res.ok) {
    throw new Error(data.erro || 'Erro na requisição.');
  }
  return data;
}

export const api = {
  login: (email, senha) => request('/login', { method: 'POST', body: JSON.stringify({ email, senha }) }),
  listar: () => request('/requisicoes'),
  criar: (payload) => request('/requisicoes', { method: 'POST', body: JSON.stringify(payload) }),
  aprovar: (id) => request(`/requisicoes/${id}/aprovar`, { method: 'POST' }),
  rejeitar: (id, motivo) => request(`/requisicoes/${id}/rejeitar`, { method: 'POST', body: JSON.stringify({ motivo }) }),
  pedido: (id, fornecedor, prazo) => request(`/requisicoes/${id}/pedido`, { method: 'POST', body: JSON.stringify({ fornecedor, prazo }) }),
  receber: (id) => request(`/requisicoes/${id}/receber`, { method: 'POST' }),

  listarUsuarios: () => request('/usuarios'),
  criarUsuario: (payload) => request('/usuarios', { method: 'POST', body: JSON.stringify(payload) }),
  atualizarUsuario: (id, payload) => request(`/usuarios/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
};
