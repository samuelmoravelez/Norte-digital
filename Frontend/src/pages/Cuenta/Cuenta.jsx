import { Link } from 'react-router-dom'
import { useAuth } from '../../context/auth-context'

export default function Cuenta() {
  const { user, logout } = useAuth()

  return (
    <main className="mx-auto max-w-3xl px-4 py-14">
      <section className="rounded-[2rem] bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-bold tracking-[0.18em] text-accent-strong uppercase">Mi cuenta</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold">{user?.nombre} {user?.apellido}</h1>
        <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-muted">Correo</dt><dd className="font-semibold">{user?.correo}</dd></div>
          <div><dt className="text-muted">Rol</dt><dd className="font-semibold">{user?.rol}</dd></div>
          <div><dt className="text-muted">Documento</dt><dd className="font-semibold">{user?.tipo_documento} {user?.numero_documento}</dd></div>
          <div><dt className="text-muted">Teléfono</dt><dd className="font-semibold">{user?.telefono}</dd></div>
          <div className="sm:col-span-2"><dt className="text-muted">Dirección</dt><dd className="font-semibold">{user?.direccion}</dd></div>
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/" className="rounded-full bg-accent px-5 py-3 font-semibold text-white">Volver al inicio</Link>
          <button type="button" onClick={logout} className="rounded-full border border-slate-300 px-5 py-3 font-semibold">Cerrar sesión</button>
        </div>
      </section>
    </main>
  )
}
