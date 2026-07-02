import { useEffect, useState } from 'react';
import { api } from '../api';
import { useToast } from './Toast.jsx';

const ROLE_LABEL = { solicitante: 'Solicitante', aprovador: 'Aprovador', comprador: 'Comprador' };

export default function AdminPanel({ usuarioAtual, onClose }) {
  const toast = useToast();
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvandoId, setSalvandoId] = useState(null);

  const [novo, setNovo] = useState({ nome: '', email: '', senha: '', role: 'solicitante' });
  const [criando, setCriando] = useState(false);

  async function carregar() {
    setCarregando(true);
    try {
      const data = await api.listarUsuarios();
      setUsuarios(data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => { carregar(); }, []);

  async function handleRoleChange(usuario, role) {
    setSalvandoId(usuario.id);
    try {
      const atualizado = await api.atualizarUsuario(usuario.id, { role });
      setUsuarios((lista) => lista.map((u) => (u.id === atualizado.id ? atualizado : u)));
      toast.success(`${usuario.nome} agora é ${ROLE_LABEL[role].toLowerCase()}.`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSalvandoId(null);
    }
  }

  async function handleMasterToggle(usuario) {
    setSalvandoId(usuario.id);
    try {
      const atualizado = await api.atualizarUsuario(usuario.id, { is_admin: !usuario.is_admin });
      setUsuarios((lista) => lista.map((u) => (u.id === atualizado.id ? atualizado : u)));
      toast.success(atualizado.is_admin ? `${usuario.nome} agora é master.` : `Acesso master removido de ${usuario.nome}.`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSalvandoId(null);
    }
  }

  async function handleCriar(e) {
    e.preventDefault();
    if (!novo.nome.trim() || !novo.email.trim() || !novo.senha) {
      toast.error('Preencha nome, email e senha do novo usuário.');
      return;
    }
    setCriando(true);
    try {
      const criado = await api.criarUsuario(novo);
      setUsuarios((lista) => [...lista, criado].sort((a, b) => a.nome.localeCompare(b.nome)));
      setNovo({ nome: '', email: '', senha: '', role: 'solicitante' });
      toast.success(`Usuário ${criado.nome} criado com sucesso.`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCriando(false);
    }
  }

  return (
    <div className="overlay">
      <div className="modal modal-lg">
        <div className="modal-head">
          <div>
            <h2>Administração de acessos</h2>
            <p className="sub">Só você, como master, pode decidir quem aprova, compra ou solicita.</p>
          </div>
          <button className="btn btn-ghost" onClick={onClose}>Fechar</button>
        </div>

        {carregando ? (
          <p style={{ color: 'var(--ink-soft)' }}>Carregando usuários...</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Email</th>
                  <th>Papel</th>
                  <th>Master</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.id}>
                    <td>{u.nome}</td>
                    <td className="mono">{u.email}</td>
                    <td>
                      <select
                        value={u.role}
                        disabled={salvandoId === u.id}
                        onChange={(e) => handleRoleChange(u, e.target.value)}
                      >
                        {Object.entries(ROLE_LABEL).map(([value, label]) => (
                          <option key={value} value={value}>{label}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <label className="switch">
                        <input
                          type="checkbox"
                          checked={!!u.is_admin}
                          disabled={salvandoId === u.id || u.id === usuarioAtual.id}
                          onChange={() => handleMasterToggle(u)}
                        />
                        <span className="switch-track" />
                      </label>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <form className="admin-new-user" onSubmit={handleCriar}>
          <h3>Adicionar novo usuário</h3>
          <div className="admin-new-user-grid">
            <div className="field">
              <label>Nome</label>
              <input value={novo.nome} onChange={(e) => setNovo({ ...novo, nome: e.target.value })} placeholder="Nome completo" />
            </div>
            <div className="field">
              <label>Email</label>
              <input type="email" value={novo.email} onChange={(e) => setNovo({ ...novo, email: e.target.value })} placeholder="nome@empresa.com" />
            </div>
            <div className="field">
              <label>Senha inicial</label>
              <input type="password" value={novo.senha} onChange={(e) => setNovo({ ...novo, senha: e.target.value })} placeholder="Senha provisória" />
            </div>
            <div className="field">
              <label>Papel</label>
              <select value={novo.role} onChange={(e) => setNovo({ ...novo, role: e.target.value })}>
                {Object.entries(ROLE_LABEL).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          </div>
          <button className="btn btn-primary" disabled={criando} type="submit">
            {criando ? 'Criando...' : '+ Criar usuário'}
          </button>
        </form>
      </div>
    </div>
  );
}
