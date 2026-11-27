import { useParams } from 'react-router-dom'
import { RESOURCES } from '../../admin/resources'
import ResourcePage from '../../components/admin/ResourcePage'
import { useAuth } from '../../context/auth-context'

export default function ModulePage() {
  const { module } = useParams()
  const { hasPermission } = useAuth()
  const config = RESOURCES[module]

  if (!config) {
    return <section className="rounded-3xl bg-white p-8 shadow-sm"><h1 className="font-display text-3xl font-bold">Módulo no disponible</h1></section>
  }

  if (!hasPermission(`${config.permiso}.ver`)) {
    return (
      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="font-display text-3xl font-bold">Acceso restringido</h1>
        <p className="mt-2 text-muted">Tu rol no tiene permiso para consultar este módulo.</p>
      </section>
    )
  }

  return <ResourcePage config={config} />
}
