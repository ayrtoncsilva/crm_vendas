const app = require('./app');

const PORTA = process.env.PORT || 3333;
app.listen(PORTA, () => {
  console.log(`API de Compras rodando em http://localhost:${PORTA}`);
  console.log(`Banco: ${process.env.TURSO_DATABASE_URL ? 'Turso (' + process.env.TURSO_DATABASE_URL + ')' : 'arquivo local (compras.db)'}`);
});
