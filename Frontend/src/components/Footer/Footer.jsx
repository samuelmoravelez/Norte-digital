import { NavLink } from 'react-router-dom'
import { site } from '../../config/site'
import Logo from '../Logo'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  const year = CURRENT_YEAR
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&z=16&output=embed`

  return (
    <footer className="mt-auto bg-ink text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-2 xl:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-6 text-sky-100">
            Soluciones digitales para empresas que quieren crecer con tecnología, diseño y estrategia.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-bold">Páginas</h2>
          <ul className="mt-4 grid gap-2 text-sm">
            <li><NavLink className="hover:text-sky-200" to="/">Inicio</NavLink></li>
            <li><NavLink className="hover:text-sky-200" to="/nosotros">Quiénes somos</NavLink></li>
            <li><NavLink className="hover:text-sky-200" to="/contacto">Contacto</NavLink></li>
            <li><NavLink className="hover:text-sky-200" to="/login">Iniciar sesión</NavLink></li>
          </ul>
        </div>

        <div>
          <h2 className="font-display text-lg font-bold">Contacto</h2>
          <ul className="mt-4 grid gap-2 text-sm text-sky-100">
            <li>{site.address}</li>
            <li>{site.extraAddress}</li>
            <li>{site.city}</li>
            <li><a className="hover:text-white" href={`mailto:${site.email}`}>{site.email}</a></li>
            <li><a className="hover:text-white" href={`tel:${site.phoneTel}`}>{site.phoneDisplay}</a></li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            {site.social.map((network) => (
              <a
                key={network.name}
                href={network.href}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-white/20 px-3 py-1 text-xs font-semibold hover:bg-white hover:text-ink"
              >
                {network.name}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-display text-lg font-bold">Ubicación</h2>
          <iframe
            title="Mapa de Norte Digital en Bogotá"
            src={mapSrc}
            className="mt-4 h-44 w-full rounded-2xl border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-sky-100">
        <p>
          © {year} Norte Digital. Todos los derechos reservados. La marca, los contenidos y el
          diseño de esta aplicación son propiedad intelectual de Norte Digital.
        </p>
      </div>
    </footer>
  )
}
