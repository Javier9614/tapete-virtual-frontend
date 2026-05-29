// Página de inicio — dos botones grandes y acceso a mazos guardados
import { Link, useNavigate } from 'react-router-dom'
import useAuthStore from '../store/useAuthStore'

export default function HomePage() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-green-950 flex flex-col items-center justify-center px-4">

      {/* Logo / título */}
      <div className="mb-10 text-center">
        <h1 className="text-5xl font-bold text-white tracking-tight mb-2">
          Tapete Virtual
        </h1>
        <p className="text-green-300 text-lg">Magic: The Gathering · tapete digital</p>
      </div>

      {/* Saludo si hay sesión */}
      {user && (
        <p className="text-green-300 text-sm mb-6">
          Hola, <strong className="text-white">{user.nickname}</strong> ·{' '}
          <Link to="/mis-mazos" className="underline hover:text-white">Mis mazos</Link>{' '}
          ·{' '}
          <button onClick={logout} className="underline hover:text-white">Cerrar sesión</button>
        </p>
      )}

      {/* Botones principales */}
      <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm">
        <button
          onClick={() => navigate('/lobby?mode=create')}
          className="flex-1 py-5 rounded-2xl bg-green-600 hover:bg-green-500 text-white font-bold text-xl shadow-lg transition-colors"
        >
          ⚔️ Nueva partida
        </button>
        <button
          onClick={() => navigate('/lobby?mode=join')}
          className="flex-1 py-5 rounded-2xl bg-blue-700 hover:bg-blue-600 text-white font-bold text-xl shadow-lg transition-colors"
        >
          🔗 Unirse
        </button>
      </div>

      {/* Enlace sutil a auth */}
      {!user && (
        <p className="mt-10 text-green-700 text-sm text-center">
          <Link to="/login" className="hover:text-green-400 underline">Inicia sesión</Link>
          {' '}o{' '}
          <Link to="/register" className="hover:text-green-400 underline">regístrate</Link>
          {' '}para guardar tus mazos
        </p>
      )}
    </div>
  )
}
