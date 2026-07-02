require('dotenv').config({ quiet: true });
const { createClient } = require('@libsql/client');
const bcrypt = require('bcryptjs');
const path = require('path');

const url = process.env.TURSO_DATABASE_URL || `file:${path.join(__dirname, 'compras.db')}`;
// Alguns painéis exibem o token com um prefixo "libsql:" — o client espera só o JWT.
const authToken = process.env.TURSO_AUTH_TOKEN
  ? process.env.TURSO_AUTH_TOKEN.replace(/^libsql:/, '')
  : undefined;

const client = createClient(authToken ? { url, authToken } : { url });

async function run(sql, args = []) {
  return client.execute({ sql, args });
}

async function get(sql, args = []) {
  const res = await client.execute({ sql, args });
  return res.rows[0] || null;
}

async function all(sql, args = []) {
  const res = await client.execute({ sql, args });
  return res.rows;
}

async function colunaExiste(tabela, coluna) {
  const cols = await all(`PRAGMA table_info(${tabela})`);
  return cols.some((c) => c.name === coluna);
}

async function init() {
  await run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      senha_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('solicitante','aprovador','comprador')),
      gestor_id INTEGER,
      is_admin INTEGER NOT NULL DEFAULT 0
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS requisicoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      codigo TEXT NOT NULL,
      item TEXT NOT NULL,
      qtd INTEGER NOT NULL DEFAULT 1,
      valor REAL NOT NULL DEFAULT 0,
      urgencia TEXT NOT NULL DEFAULT 'media',
      justificativa TEXT,
      status TEXT NOT NULL DEFAULT 'pendente',
      solicitante_id INTEGER NOT NULL,
      aprovador_id INTEGER,
      motivo_rejeicao TEXT,
      fornecedor TEXT,
      prazo TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(solicitante_id) REFERENCES usuarios(id),
      FOREIGN KEY(aprovador_id) REFERENCES usuarios(id)
    )
  `);

  // Bancos criados antes da coluna is_admin existir precisam de migração manual.
  if (!(await colunaExiste('usuarios', 'is_admin'))) {
    await run(`ALTER TABLE usuarios ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0`);
  }

  const { c } = await get('SELECT COUNT(*) AS c FROM usuarios');
  if (c === 0) {
    const senhaPadrao = bcrypt.hashSync('123456', 10);

    const alex = await run(
      `INSERT INTO usuarios (nome, email, senha_hash, role, gestor_id, is_admin) VALUES (?,?,?,?,?,?)`,
      ['Alex', 'alex@teste.com', senhaPadrao, 'solicitante', null, 0]
    );
    await run(
      `INSERT INTO usuarios (nome, email, senha_hash, role, gestor_id, is_admin) VALUES (?,?,?,?,?,?)`,
      ['Ayrton', 'ayrton@teste.com', senhaPadrao, 'aprovador', null, 1]
    );
    await run(
      `INSERT INTO usuarios (nome, email, senha_hash, role, gestor_id, is_admin) VALUES (?,?,?,?,?,?)`,
      ['Thiago', 'thiago@teste.com', senhaPadrao, 'comprador', null, 0]
    );

    const alexId = Number(alex.lastInsertRowid);
    await run(
      `INSERT INTO requisicoes (codigo, item, qtd, valor, urgencia, justificativa, status, solicitante_id)
       VALUES (?,?,?,?,?,?,?,?)`,
      ['REQ-001', 'Cadeira ergonômica', 2, 1800, 'media', 'Substituição de cadeiras quebradas do setor comercial.', 'pendente', alexId]
    );
    await run(
      `INSERT INTO requisicoes (codigo, item, qtd, valor, urgencia, justificativa, status, solicitante_id)
       VALUES (?,?,?,?,?,?,?,?)`,
      ['REQ-002', 'Licença Adobe Creative Cloud', 1, 249, 'baixa', 'Necessário para o time de design.', 'pendente', alexId]
    );

    console.log('Banco criado e populado com dados iniciais.');
    console.log('Login de teste (senha 123456): alex@teste.com / ayrton@teste.com (master) / thiago@teste.com');
  } else {
    // Garante que o Ayrton seja master mesmo em bancos já existentes (migração).
    await run(`UPDATE usuarios SET is_admin = 1 WHERE lower(nome) = 'ayrton'`);
  }
}

module.exports = { client, run, get, all, init };
