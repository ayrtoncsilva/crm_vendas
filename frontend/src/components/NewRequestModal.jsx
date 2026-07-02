import { useState } from 'react';

export default function NewRequestModal({ onClose, onCreate }) {
  const [item, setItem] = useState('');
  const [qtd, setQtd] = useState(1);
  const [valor, setValor] = useState('');
  const [urgencia, setUrgencia] = useState('media');
  const [justificativa, setJustificativa] = useState('');
  const [erro, setErro] = useState('');

  async function handleSubmit() {
    if (!item.trim()) {
      setErro('Informe o item.');
      return;
    }
    try {
      await onCreate({ item, qtd: Number(qtd) || 1, valor: Number(valor) || 0, urgencia, justificativa });
      onClose();
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <div className="overlay">
      <div className="modal">
        <h2>Nova requisição de compra</h2>
        <p className="sub">Preencha os dados do que precisa comprar.</p>

        {erro && <div className="erro-msg">{erro}</div>}

        <div className="field">
          <label>Item</label>
          <input value={item} onChange={(e) => setItem(e.target.value)} placeholder='Ex: Notebook Dell 14"' />
        </div>
        <div className="field">
          <label>Quantidade</label>
          <input type="number" min="1" value={qtd} onChange={(e) => setQtd(e.target.value)} />
        </div>
        <div className="field">
          <label>Valor estimado (R$)</label>
          <input type="number" min="0" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="0,00" />
        </div>
        <div className="field">
          <label>Urgência</label>
          <select value={urgencia} onChange={(e) => setUrgencia(e.target.value)}>
            <option value="baixa">Baixa</option>
            <option value="media">Média</option>
            <option value="alta">Alta</option>
          </select>
        </div>
        <div className="field">
          <label>Justificativa</label>
          <textarea value={justificativa} onChange={(e) => setJustificativa(e.target.value)} placeholder="Por que essa compra é necessária?" />
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={handleSubmit}>Enviar para aprovação</button>
        </div>
      </div>
    </div>
  );
}
