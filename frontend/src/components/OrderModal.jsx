import { useState } from 'react';

export default function OrderModal({ requisicao, onClose, onConfirm }) {
  const [fornecedor, setFornecedor] = useState('');
  const [prazo, setPrazo] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function handleConfirm() {
    if (!fornecedor.trim() || !prazo.trim()) return;
    setEnviando(true);
    try {
      await onConfirm(fornecedor.trim(), prazo.trim());
      onClose();
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="overlay">
      <div className="modal">
        <h2>Gerar pedido de compra</h2>
        <p className="sub">{requisicao.codigo} · {requisicao.item}</p>

        <div className="field">
          <label>Fornecedor</label>
          <input
            autoFocus
            value={fornecedor}
            onChange={(e) => setFornecedor(e.target.value)}
            placeholder="Ex: Fornecedor Padrão Ltda"
          />
        </div>
        <div className="field">
          <label>Prazo de entrega</label>
          <input
            value={prazo}
            onChange={(e) => setPrazo(e.target.value)}
            placeholder="Ex: 7 dias úteis"
          />
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose} disabled={enviando}>Cancelar</button>
          <button className="btn btn-primary" onClick={handleConfirm} disabled={!fornecedor.trim() || !prazo.trim() || enviando}>
            {enviando ? 'Gerando...' : 'Confirmar pedido'}
          </button>
        </div>
      </div>
    </div>
  );
}
