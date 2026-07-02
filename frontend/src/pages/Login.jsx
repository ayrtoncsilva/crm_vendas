import { useState } from 'react';
import { api } from '../api';

const PASSOS = [
  { titulo: 'Solicitar', desc: 'Peça o que precisa comprar com poucos cliques.' },
  { titulo: 'Aprovar', desc: 'Seu gestor analisa e aprova ou rejeita com justificativa.' },
  { titulo: 'Comprar', desc: 'O time de compras gera o pedido e acompanha a entrega.' },
];

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    setCarregando(true);
    try {
      const data = await api.login(email.trim(), senha);
      localStorage.setItem('token', data.token);
      onLogin(data.usuario);
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-shell">
        <div className="login-side">
          <div className="brand">
            <div className="mark">iC</div>
            <span>Compras Internas</span>
          </div>
          <h2>Do pedido à entrega, em um só lugar.</h2>
          <div className="login-steps">
            {PASSOS.map((p, i) => (
              <div className="login-step" key={p.titulo}>
                <div className="login-step-num">{i + 1}</div>
                <div>
                  <strong>{p.titulo}</strong>
                  <p>{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="login-card">
          <div className="brand brand-mobile">
            <div className="mark">iC</div>
          </div>
          <h1>Bem-vindo de volta</h1>
          <p className="sub">Entre com sua conta para acompanhar suas requisições.</p>

          {erro && <div className="erro-msg" role="alert">{erro}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder="voce@empresa.com"
                autoComplete="username"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="senha">Senha</label>
              <div className="input-with-action">
                <input
                  id="senha"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  type={mostrarSenha ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setMostrarSenha((v) => !v)}
                  aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {mostrarSenha ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>
            <button className="btn btn-primary btn-block" disabled={carregando}>
              {carregando ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
