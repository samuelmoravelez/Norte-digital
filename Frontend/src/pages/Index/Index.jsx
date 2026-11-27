import Carousel from '../../components/Carousel/Carousel'

export default function Index() {
  return (
    <main>
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-[1.1fr_0.9fr] md:items-center md:py-20">
        <div>
          <p className="text-sm font-bold tracking-[0.18em] text-accent-strong uppercase">Agencia digital</p>
          <h1 className="mt-3 font-display text-5xl font-extrabold tracking-tight text-ink sm:text-6xl">
            Norte Digital
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-8 text-muted">
            Impulsamos marcas con diseño, tecnología y estrategias que conectan con las personas.
          </p>
        </div>
        <div className="rounded-[2rem] bg-navy p-8 text-white shadow-xl">
          <p className="font-display text-2xl font-bold">Brújula para crecer en digital</p>
          <p className="mt-3 text-sky-100">
            Sitios, aplicaciones, identidad y campañas con una misma dirección: resultados claros para tu empresa.
          </p>
        </div>
      </section>

      <section className="px-4 pb-16">
        <div className="mx-auto mb-6 max-w-6xl">
          <h2 className="font-display text-3xl font-bold">Nuestros servicios</h2>
          <p className="mt-2 max-w-2xl text-muted">
            Explora diez propuestas visuales con título y descripción de cada solución que ofrecemos.
          </p>
        </div>
        <Carousel />
      </section>
    </main>
  )
}
