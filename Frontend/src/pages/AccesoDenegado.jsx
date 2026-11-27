import { Link } from 'react-router-dom'
import { useAuth } from '../context/auth-context'

export default function AccesoDenegado() {
  const { user } = useAuth()

  return (
    <main className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="font-display text-4xl font-extrabold">Acceso restringido</h1>
      <p className="mt-3 text-muted">
        {user ? `La cuenta ${user.correo} tiene el rol ${user.rol} y no puede abrir el panel solicitado.` : 'Necesitas una sesión autorizada.'}
      </p>
      <Link to={user?.rol === 'Cliente' ? '/cuenta' : '/'} className="mt-6 inline-flex rounded-full bg-accent px-5 py-3 font-semibold text-white">
        Continuar
      </Link>
    </main>
  )
}
