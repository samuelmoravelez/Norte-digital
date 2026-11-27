export default function Nosotros() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-14">
      <section className="max-w-3xl">
        <p className="text-sm font-bold tracking-[0.18em] text-accent-strong uppercase">Quiénes somos</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          Una empresa digital con mirada estratégica
        </h1>
        <p className="mt-4 text-lg leading-8 text-muted">
          En Norte Digital acompañamos a organizaciones que buscan transformar su presencia online con soluciones claras, creativas y sostenibles.
        </p>
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-3">
        <article className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="font-display text-2xl font-bold">Nuestra actividad</h2>
          <p className="mt-3 text-muted">
            Somos una empresa dedicada al desarrollo de sitios web, aplicaciones, identidad visual y estrategias digitales. Trabajamos de forma cercana con cada cliente para entender sus objetivos y convertirlos en productos digitales útiles, atractivos y medibles.
          </p>
        </article>
        <article className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="font-display text-2xl font-bold">Misión</h2>
          <p className="mt-3 text-muted">
            Diseñar e implementar soluciones tecnológicas que impulsen el crecimiento de las empresas, fortaleciendo su comunicación, su eficiencia operativa y su relación con los usuarios.
          </p>
        </article>
        <article className="rounded-3xl bg-navy p-6 text-white shadow-sm">
          <h2 className="font-display text-2xl font-bold">Visión</h2>
          <p className="mt-3 text-sky-100">
            Ser un referente en el desarrollo digital en Colombia, reconocido por la calidad de sus proyectos, la innovación en sus procesos y el compromiso con resultados reales para cada organización.
          </p>
        </article>
      </section>
    </main>
  )
}
