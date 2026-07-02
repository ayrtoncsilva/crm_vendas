const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { SECRET } = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, senha } = req.body;
  if (!email || !senha) return res.status(400).json({ erro: 'Informe email e senha.' });

  try {
    const usuario = await db.get('SELECT * FROM usuarios WHERE email = ?', [email]);
    if (!usuario) return res.status(401).json({ erro: 'Credenciais inválidas.' });

    const senhaOk = bcrypt.compareSync(senha, usuario.senha_hash);
    if (!senhaOk) return res.status(401).json({ erro: 'Credenciais inválidas.' });

    const isAdmin = !!usuario.is_admin;
    const token = jwt.sign(
      { id: usuario.id, nome: usuario.nome, role: usuario.role, is_admin: isAdmin },
      SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      token,
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, role: usuario.role, is_admin: isAdmin }
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: 'Erro ao autenticar.' });
  }
});

module.exports = router;
