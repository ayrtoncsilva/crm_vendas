const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'chave-de-desenvolvimento-troque-em-producao';

function autenticar(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ erro: 'Token não informado.' });

  const token = header.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, SECRET);
    req.user = payload; // { id, nome, role, is_admin }
    next();
  } catch (e) {
    return res.status(401).json({ erro: 'Token inválido ou expirado.' });
  }
}

function somenteRole(...rolesPermitidas) {
  return (req, res, next) => {
    if (!rolesPermitidas.includes(req.user.role)) {
      return res.status(403).json({ erro: `Ação restrita a: ${rolesPermitidas.join(', ')}.` });
    }
    next();
  };
}

function somenteMaster(req, res, next) {
  if (!req.user.is_admin) {
    return res.status(403).json({ erro: 'Ação restrita ao administrador master.' });
  }
  next();
}

module.exports = { autenticar, somenteRole, somenteMaster, SECRET };
