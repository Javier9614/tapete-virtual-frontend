import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import useAuthStore from './store/useAuthStore'

import HomePage        from './pages/HomePage'
import LoginPage       from './pages/LoginPage'
import RegisterPage    from './pages/RegisterPage'
import LobbyPage       from './pages/LobbyPage'
import GamePage        from './pages/GamePage'
import DeckManagerPage from './pages/DeckManagerPage'

// Ruta privada: redirige a /login si no hay sesión
function Private({ children }) {
  const { user } = useAuthStore()
  return user ? children : <Navigate to="/login" replace />
}

export default function App() {
  const { loadUser } = useAuthStore()

  // Verificar sesión al arrancar la app
  useEffect(() => { loadUser() }, [])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"           element={<HomePage />} />
        <Route path="/login"      element={<LoginPage />} />
        <Route path="/register"   element={<RegisterPage />} />
        <Route path="/lobby"      element={<LobbyPage />} />
        <Route path="/game"       element={<GamePage />} />
        <Route path="/mis-mazos"  element={<Private><DeckManagerPage /></Private>} />
        <Route path="*"           element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
