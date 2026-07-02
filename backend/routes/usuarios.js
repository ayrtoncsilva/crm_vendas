const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { autenticar, somenteMaster } = require('../middleware/auth');

const router = express.Router();
router.use(autenticar, somenteMaster);

const ROLES_VALIDAS = ['solicitante', 'aprovador', 'comprador'];

function semSenha(u) {
  const { senha_hash, ...resto } = u;
  return { ...resto, is_admin: !!resto.is_admin };
}

// Lista todos os usuários — só o master (Ayrton) enxerga essa tela
router.get('/', async (req, res) => {
  try {
    const usuarios = await db.all('SELECT * FROM usuarios ORDER BY nome');
    res.json(usuarios.map(semSenha));
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: 'Erro ao listar usuários.' });
  }
});

// Cria um novo usuário com papel definido pelo master
router.post('/', async (req, res) => {
  try {
    const { nome, email, senha, role } = req.body;
    if (!nome || !email || !senha || !role) {
      return res.status(400).json({ erro: 'Informe nome, email, senha e papel.' });
    }
    if (!ROLES_VALIDAS.includes(role)) {
      return res.status(400).json({ erro: `Papel inválido. Use um de: ${ROLES_VALIDAS.join(', ')}.` });
    }

    const existente = await db.get('SELECT id FROM usuarios WHERE email = ?', [email]);
    if (existente) return res.status(409).json({ erro: 'Já existe um usuário com esse email.' });

    const senhaHash = bcrypt.hashSync(senha, 10);
    const info = await db.run(
      'INSERT INTO usuarios (nome, email, senha_hash, role, is_admin) VALUES (?,?,?,?,0)',
      [nome, email, senhaHash, role]
    );
    const criado = await db.get('SELECT * FROM usuarios WHERE id = ?', [Number(info.lastInsertRowid)]);
    res.status(201).json(semSenha(criado));
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: 'Erro ao criar usuário.' });
  }
});

// Altera papel e/ou permissão master de um usuário existente
router.patch('/:id', async (req, res) => {
  try {
    const alvo = await db.get('SELECT * FROM usuarios WHERE id = ?', [req.params.id]);
    if (!alvo) return res.status(404).json({ erro: 'Usuário não encontrado.' });

    const { role, is_admin } = req.body;

    let novoRole = alvo.role;
    if (role !== undefined) {
      if (!ROLES_VALIDAS.includes(role)) {
        return res.status(400).json({ erro: `Papel inválido. Use um de: ${ROLES_VALIDAS.join(', ')}.` });
      }
      novoRole = role;
    }

    let novoIsAdmin = alvo.is_admin;
    if (is_admin !== undefined) {
      if (Number(alvo.id) === Number(req.user.id) && !is_admin) {
        return res.status(400).json({ erro: 'Você não pode remover seu próprio acesso master.' });
      }
      novoIsAdmin = is_admin ? 1 : 0;
    }

    await db.run('UPDATE usuarios SET role = ?, is_admin = ? WHERE id = ?', [novoRole, novoIsAdmin, alvo.id]);
    const atualizado = await db.get('SELECT * FROM usuarios WHERE id = ?', [alvo.id]);
    res.json(semSenha(atualizado));
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: 'Erro ao atualizar usuário.' });
  }
});

module.exports = router;
