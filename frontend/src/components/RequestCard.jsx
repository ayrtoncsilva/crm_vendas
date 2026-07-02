const URGENCIA_LABEL = { alta: 'Alta', media: 'Média', baixa: 'Baixa' };
const STATUS_LABEL = {
  pendente: 'Aguardando aprovação',
  aprovado: 'Aguardando pedido',
  rejeitado: 'Rejeitado',
  pedido: 'Pedido em andamento',
  concluido: 'Concluído',
};

function fmt(v) {
  return 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
}

function fmtData(iso) {
  if (!iso) return '';
  const d = new Date(iso.replace(' ', 'T') + 'Z');
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

export default function RequestCard({ r, role, onAprovar, onRejeitar, onPedido, onReceber }) {
  return (
    <div className={`card card-${r.status}`}>
      <div className="card-top">
        <div className="id">{r.codigo} · {r.solicitante_nome}</div>
        <span className={`status-pill status-${r.status}`}>{STATUS_LABEL[r.status]}</span>
      </div>
      <div className="item">{r.item} {r.qtd > 1 ? `(x${r.qtd})` : ''}</div>
      <div className="meta">
        <span className={`tag tag-${r.urgencia}`}>{URGENCIA_LABEL[r.urgencia]}</span>
        {r.created_at && <span className="data-tag">{fmtData(r.created_at)}</span>}
      </div>
      {r.justificativa && <div className="meta">{r.justificativa}</div>}
      <div className="value">{fmt(r.valor)}</div>

      {r.status === 'pedido' && (
        <div className="meta">Fornecedor: <strong>{r.fornecedor}</strong> · Prazo: {r.prazo}</div>
      )}
      {r.status === 'concluido' && r.fornecedor && (
        <div className="meta">Recebido de <strong>{r.fornecedor}</strong></div>
      )}
      {r.status === 'rejeitado' && (
        <div className="rejected-note">
          Rejeitado por {r.aprovador_nome || 'aprovador'}: {r.motivo_rejeicao}
        </div>
      )}

      {r.status === 'pendente' && role === 'aprovador' && (
        <div className="actions">
          <button className="a-approve" onClick={() => onAprovar(r.id)}>Aprovar</button>
          <button className="a-reject" onClick={() => onRejeitar(r)}>Rejeitar</button>
        </div>
      )}
      {r.status === 'aprovado' && role === 'comprador' && (
        <div className="actions">
          <button className="a-order" onClick={() => onPedido(r)}>Gerar pedido</button>
        </div>
      )}
      {r.status === 'pedido' && role === 'comprador' && (
        <div className="actions">
          <button className="a-receive" onClick={() => onReceber(r.id)}>Marcar recebido</button>
        </div>
      )}
    </div>
  );
}
