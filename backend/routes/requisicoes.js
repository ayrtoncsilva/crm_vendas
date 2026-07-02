const express = require('express');
const db = require('../db');
const { autenticar, somenteRole } = require('../middleware/auth');

const router = express.Router();
router.use(autenticar);

async function proximoCodigo() {
  const { c } = await db.get('SELECT COUNT(*) AS c FROM requisicoes');
  return 'REQ-' + String(c + 1).padStart(3, '0');
}

async function comNomes(r) {
  const solicitante = await db.get('SELECT nome FROM usuarios WHERE id = ?', [r.solicitante_id]);
  const aprovador = r.aprovador_id
    ? await db.get('SELECT nome FROM usuarios WHERE id = ?', [r.aprovador_id])
    : null;
  return {
    ...r,
    solicitante_nome: solicitante ? solicitante.nome : '—',
    aprovador_nome: aprovador ? aprovador.nome : null
  };
}

// Lista requisições. Cada papel enxerga o que faz sentido pra sua etapa,
// mas todos veem o histórico (concluído/rejeitado) para acompanhamento.
router.get('/', async (req, res) => {
  try {
    const { role, id } = req.user;
    let linhas;

    if (role === 'aprovador' || role === 'comprador') {
      linhas = await db.all('SELECT * FROM requisicoes ORDER BY created_at DESC');
    } else {
      linhas = await db.all('SELECT * FROM requisicoes WHERE solicitante_id = ? ORDER BY created_at DESC', [id]);
    }

    res.json(await Promise.all(linhas.map(comNomes)));
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: 'Erro ao listar requisições.' });
  }
});

// Criar requisição — qualquer usuário autenticado pode solicitar
router.post('/', async (req, res) => {
  try {
    const { item, qtd, valor, urgencia, justificativa } = req.body;
    if (!item) return res.status(400).json({ erro: 'Informe o item.' });

    const codigo = await proximoCodigo();
    const info = await db.run(
      `INSERT INTO requisicoes (codigo, item, qtd, valor, urgencia, justificativa, status, solicitante_id)
       VALUES (?,?,?,?,?,?, 'pendente', ?)`,
      [codigo, item, qtd || 1, valor || 0, urgencia || 'media', justificativa || '', req.user.id]
    );

    const criada = await db.get('SELECT * FROM requisicoes WHERE id = ?', [Number(info.lastInsertRowid)]);
    res.status(201).json(await comNomes(criada));
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: 'Erro ao criar requisição.' });
  }
});

// Aprovar — só aprovador
router.post('/:id/aprovar', somenteRole('aprovador'), async (req, res) => {
  try {
    const r = await db.get('SELECT * FROM requisicoes WHERE id = ?', [req.params.id]);
    if (!r) return res.status(404).json({ erro: 'Requisição não encontrada.' });
    if (r.status !== 'pendente') return res.status(400).json({ erro: 'Requisição não está pendente.' });

    await db.run(`UPDATE requisicoes SET status='aprovado', aprovador_id=? WHERE id=?`, [req.user.id, r.id]);
    res.json(await comNomes(await db.get('SELECT * FROM requisicoes WHERE id = ?', [r.id])));
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: 'Erro ao aprovar requisição.' });
  }
});

// Rejeitar — só aprovador
router.post('/:id/rejeitar', somenteRole('aprovador'), async (req, res) => {
  try {
    const { motivo } = req.body;
    const r = await db.get('SELECT * FROM requisicoes WHERE id = ?', [req.params.id]);
    if (!r) return res.status(404).json({ erro: 'Requisição não encontrada.' });
    if (r.status !== 'pendente') return res.status(400).json({ erro: 'Requisição não está pendente.' });

    await db.run(
      `UPDATE requisicoes SET status='rejeitado', aprovador_id=?, motivo_rejeicao=? WHERE id=?`,
      [req.user.id, motivo || 'Não especificado', r.id]
    );
    res.json(await comNomes(await db.get('SELECT * FROM requisicoes WHERE id = ?', [r.id])));
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: 'Erro ao rejeitar requisição.' });
  }
});

// Gerar pedido — só comprador
router.post('/:id/pedido', somenteRole('comprador'), async (req, res) => {
  try {
    const { fornecedor, prazo } = req.body;
    const r = await db.get('SELECT * FROM requisicoes WHERE id = ?', [req.params.id]);
    if (!r) return res.status(404).json({ erro: 'Requisição não encontrada.' });
    if (r.status !== 'aprovado') return res.status(400).json({ erro: 'Requisição precisa estar aprovada.' });

    await db.run(`UPDATE requisicoes SET status='pedido', fornecedor=?, prazo=? WHERE id=?`, [fornecedor || '-', prazo || '-', r.id]);
    res.json(await comNomes(await db.get('SELECT * FROM requisicoes WHERE id = ?', [r.id])));
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: 'Erro ao gerar pedido.' });
  }
});

// Marcar como recebido/concluído — só comprador
router.post('/:id/receber', somenteRole('comprador'), async (req, res) => {
  try {
    const r = await db.get('SELECT * FROM requisicoes WHERE id = ?', [req.params.id]);
    if (!r) return res.status(404).json({ erro: 'Requisição não encontrada.' });
    if (r.status !== 'pedido') return res.status(400).json({ erro: 'Requisição precisa estar em pedido.' });

    await db.run(`UPDATE requisicoes SET status='concluido' WHERE id=?`, [r.id]);
    res.json(await comNomes(await db.get('SELECT * FROM requisicoes WHERE id = ?', [r.id])));
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: 'Erro ao marcar como recebido.' });
  }
});

module.exports = router;
