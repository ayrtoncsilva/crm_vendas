const express = require('express');
const cors = require('cors');
const db = require('./db');

const authRoutes = require('./routes/auth');
const requisicoesRoutes = require('./routes/requisicoes');
const usuariosRoutes = require('./routes/usuarios');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api', authRoutes);
app.use('/api/requisicoes', requisicoesRoutes);
app.use('/api/usuarios', usuariosRoutes);

app.get('/api/saude', (req, res) => res.json({ ok: true }));

const PORTA = process.env.PORT || 3333;

db.init()
  .then(() => {
    app.listen(PORTA, () => {
      console.log(`API de Compras rodando em http://localhost:${PORTA}`);
      console.log(`Banco: ${process.env.TURSO_DATABASE_URL ? 'Turso (' + process.env.TURSO_DATABASE_URL + ')' : 'arquivo local (compras.db)'}`);
    });
  })
  .catch((e) => {
    console.error('Falha ao inicializar o banco de dados:', e);
    process.exit(1);
  });
