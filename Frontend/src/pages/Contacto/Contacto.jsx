import { site } from '../../config/site'

export default function Contacto() {
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&z=16&output=embed`

  return (
    <main className="mx-auto max-w-6xl px-4 py-14">
      <section className="max-w-3xl">
        <p className="text-sm font-bold tracking-[0.18em] text-accent-strong uppercase">Contacto</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          Hablemos de tu próximo proyecto
        </h1>
        <p className="mt-4 text-lg leading-8 text-muted">
          Estamos disponibles para resolver dudas, agendar una asesoría o iniciar una propuesta personalizada para tu empresa.
        </p>
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-3">
        <article className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="font-display text-2xl font-bold">Correo electrónico</h2>
          <a className="mt-3 block font-semibold text-accent-strong" href={`mailto:${site.email}`}>{site.email}</a>
          <p className="mt-2 text-muted">Respuesta habitual en un plazo de 24 a 48 horas hábiles.</p>
        </article>
        <article className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="font-display text-2xl font-bold">Teléfono</h2>
          <a className="mt-3 block font-semibold text-accent-strong" href={`tel:${site.phoneTel}`}>{site.phoneDisplay}</a>
          <p className="mt-2 text-muted">{site.hours}</p>
        </article>
        <article className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="font-display text-2xl font-bold">Dirección</h2>
          <p className="mt-3 font-semibold">{site.address}</p>
          <p className="text-muted">{site.city}</p>
          <p className="text-muted">{site.extraAddress}</p>
        </article>
      </section>

      <iframe
        title="Mapa de la oficina de Norte Digital"
        src={mapSrc}
        className="mt-8 h-80 w-full rounded-[2rem] border-0 shadow-sm"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </main>
  )
}
