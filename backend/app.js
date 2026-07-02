const express = require('express');
const cors = require('cors');
const db = require('./db');

const authRoutes = require('./routes/auth');
const requisicoesRoutes = require('./routes/requisicoes');
const usuariosRoutes = require('./routes/usuarios');

const app = express();
app.use(cors());
app.use(express.json());

// Em serverless (Vercel) cada invocação pode ser um cold start novo, então
// garantimos que o schema/seed rodou antes de atender a primeira requisição.
let pronto = null;
function bancoPronto() {
  if (!pronto) pronto = db.init();
  return pronto;
}

app.use((req, res, next) => {
  bancoPronto()
    .then(() => next())
    .catch((e) => {
      console.error('Falha ao inicializar o banco de dados:', e);
      res.status(500).json({ erro: 'Banco de dados indisponível.' });
    });
});

app.use('/api', authRoutes);
app.use('/api/requisicoes', requisicoesRoutes);
app.use('/api/usuarios', usuariosRoutes);

app.get('/api/saude', (req, res) => res.json({ ok: true }));

module.exports = app;
