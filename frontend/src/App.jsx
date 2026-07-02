import { useState } from 'react';
import Login from './pages/Login.jsx';
import Board from './pages/Board.jsx';

function sessaoSalva() {
  const token = localStorage.getItem('token');
  const usuarioBruto = localStorage.getItem('usuario');
  if (!token || !usuarioBruto) return null;
  try {
    return JSON.parse(usuarioBruto);
  } catch {
    return null;
  }
}

export default function App() {
  const [usuario, setUsuario] = useState(sessaoSalva);

  function handleLogin(dados) {
    localStorage.setItem('usuario', JSON.stringify(dados));
    setUsuario(dados);
  }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  }

  if (!usuario) {
    return <Login onLogin={handleLogin} />;
  }

  return <Board usuario={usuario} onLogout={handleLogout} />;
}
