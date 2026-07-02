import { useState } from 'react';

export default function RejectModal({ requisicao, onClose, onConfirm }) {
  const [motivo, setMotivo] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function handleConfirm() {
    if (!motivo.trim()) return;
    setEnviando(true);
    try {
      await onConfirm(motivo.trim());
      onClose();
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="overlay">
      <div className="modal">
        <h2>Rejeitar requisição</h2>
        <p className="sub">{requisicao.codigo} · {requisicao.item}</p>

        <div className="field">
          <label>Motivo da rejeição</label>
          <textarea
            autoFocus
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Explique por que essa requisição está sendo rejeitada..."
          />
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose} disabled={enviando}>Cancelar</button>
          <button className="btn btn-danger" onClick={handleConfirm} disabled={!motivo.trim() || enviando}>
            {enviando ? 'Rejeitando...' : 'Confirmar rejeição'}
          </button>
        </div>
      </div>
    </div>
  );
}
