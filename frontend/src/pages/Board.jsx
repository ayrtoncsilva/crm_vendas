import { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import RequestCard from '../components/RequestCard.jsx';
import NewRequestModal from '../components/NewRequestModal.jsx';
import RejectModal from '../components/RejectModal.jsx';
import OrderModal from '../components/OrderModal.jsx';
import AdminPanel from '../components/AdminPanel.jsx';
import { useToast } from '../components/Toast.jsx';

const STAGES = [
  { key: 'pendente', title: 'Aguardando aprovação', color: '#F5A524' },
  { key: 'aprovado', title: 'Aprovadas · aguardando pedido', color: 'var(--accent)' },
  { key: 'pedido', title: 'Pedido em andamento', color: 'var(--accent)' },
  { key: 'concluido', title: 'Concluído / Rejeitado', color: 'var(--ok)' },
];

const ROLE_LABEL = { solicitante: 'Solicitante', aprovador: 'Aprovador', comprador: 'Comprador' };

// Em qual etapa cada papel precisa agir — usado para destacar a coluna certa.
const ETAPA_DE_ACAO = { aprovador: ['pendente'], comprador: ['aprovado', 'pedido'] };

export default function Board({ usuario, onLogout }) {
  const toast = useToast();
  const [requisicoes, setRequisicoes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [rejeitando, setRejeitando] = useState(null);
  const [gerandoPedido, setGerandoPedido] = useState(null);
  const [carregando, setCarregando] = useState(true);

  async function carregar() {
    setCarregando(true);
    try {
      const data = await api.listar();
      setRequisicoes(data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => { carregar(); }, []);

  async function handleCriar(payload) {
    await api.criar(payload);
    toast.success('Requisição enviada para aprovação.');
    carregar();
  }

  async function handleAprovar(id) {
    try {
      await api.aprovar(id);
      toast.success('Requisição aprovada.');
      carregar();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleRejeitarConfirm(motivo) {
    try {
      await api.rejeitar(rejeitando.id, motivo);
      toast.success('Requisição rejeitada.');
      carregar();
    } catch (err) {
      toast.error(err.message);
      throw err;
    }
  }

  async function handlePedidoConfirm(fornecedor, prazo) {
    try {
      await api.pedido(gerandoPedido.id, fornecedor, prazo);
      toast.success('Pedido gerado com sucesso.');
      carregar();
    } catch (err) {
      toast.error(err.message);
      throw err;
    }
  }

  async function handleReceber(id) {
    try {
      await api.receber(id);
      toast.success('Requisição marcada como recebida.');
      carregar();
    } catch (err) {
      toast.error(err.message);
    }
  }

  function itensDoStage(key) {
    if (key === 'concluido') {
      return requisicoes.filter((r) => r.status === 'concluido' || r.status === 'rejeitado');
    }
    return requisicoes.filter((r) => r.status === key);
  }

  const acaoPendente = useMemo(() => {
    const etapas = ETAPA_DE_ACAO[usuario.role] || [];
    return requisicoes.filter((r) => etapas.includes(r.status)).length;
  }, [requisicoes, usuario.role]);

  return (
    <div className="app">
      <header>
        <div className="brand">
          <div className="mark">iC</div>
          <div>
            <h1>Compras Internas</h1>
            <p>Requisição → Aprovação → Pedido</p>
          </div>
        </div>
        <div className="session">
          {acaoPendente > 0 && (
            <div className="pill-alert">{acaoPendente} aguardando você</div>
          )}
          {usuario.is_admin && (
            <button className="btn btn-ghost" onClick={() => setShowAdmin(true)}>⚙ Administração</button>
          )}
          <div className="who">
            <div className="nome">{usuario.nome}</div>
            <div className="role">{ROLE_LABEL[usuario.role] || usuario.role}{usuario.is_admin ? ' · master' : ''}</div>
          </div>
          <button className="btn btn-ghost" onClick={onLogout}>Sair</button>
        </div>
      </header>

      <div className="stats-row">
        {STAGES.map((s) => (
          <div className="stat-tile" key={s.key}>
            <span className="dot" style={{ background: s.color }} />
            <span className="stat-count">{itensDoStage(s.key).length}</span>
            <span className="stat-label">{s.title}</span>
          </div>
        ))}
      </div>

      <div className="toolbar">
        <p className="toolbar-hint">
          {usuario.role === 'solicitante' && 'Acompanhe aqui o status de tudo que você já solicitou.'}
          {usuario.role === 'aprovador' && 'Analise as requisições pendentes e aprove ou rejeite com justificativa.'}
          {usuario.role === 'comprador' && 'Gere pedidos para as requisições aprovadas e marque como recebido ao final.'}
        </p>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Nova requisição</button>
      </div>

      {carregando ? (
        <p style={{ color: 'var(--ink-soft)' }}>Carregando...</p>
      ) : (
        <div className="board">
          {STAGES.map((s) => {
            const itens = itensDoStage(s.key);
            const destaque = (ETAPA_DE_ACAO[usuario.role] || []).includes(s.key) && itens.length > 0;
            return (
              <div className={`col ${destaque ? 'col-destaque' : ''}`} key={s.key}>
                <div className="col-bar" style={{ background: s.color }} />
                <div className="col-head">
                  <h3>{s.title}</h3>
                  <span className="count">{itens.length}</span>
                </div>
                <div className="cards">
                  {itens.length === 0 && <div className="empty">Nada por aqui</div>}
                  {itens.map((r) => (
                    <RequestCard
                      key={r.id}
                      r={r}
                      role={usuario.role}
                      onAprovar={handleAprovar}
                      onRejeitar={setRejeitando}
                      onPedido={setGerandoPedido}
                      onReceber={handleReceber}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && <NewRequestModal onClose={() => setShowModal(false)} onCreate={handleCriar} />}
      {rejeitando && (
        <RejectModal
          requisicao={rejeitando}
          onClose={() => setRejeitando(null)}
          onConfirm={handleRejeitarConfirm}
        />
      )}
      {gerandoPedido && (
        <OrderModal
          requisicao={gerandoPedido}
          onClose={() => setGerandoPedido(null)}
          onConfirm={handlePedidoConfirm}
        />
      )}
      {showAdmin && <AdminPanel usuarioAtual={usuario} onClose={() => setShowAdmin(false)} />}
    </div>
  );
}
