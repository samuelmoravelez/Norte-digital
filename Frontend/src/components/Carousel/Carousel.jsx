import { useCallback, useEffect, useState } from 'react'
import imagen1 from '../../assets/images/imagen1.jpg'
import imagen2 from '../../assets/images/imagen2.jpg'
import imagen3 from '../../assets/images/imagen3.jpg'
import imagen4 from '../../assets/images/imagen4.jpg'
import imagen5 from '../../assets/images/imagen5.jpg'
import imagen6 from '../../assets/images/imagen6.jpg'
import imagen7 from '../../assets/images/imagen7.jpg'
import imagen8 from '../../assets/images/imagen8.jpg'
import imagen9 from '../../assets/images/imagen9.jpg'
import imagen10 from '../../assets/images/imagen10.jpg'

const slides = [
  {
    id: 1,
    image: imagen1,
    title: 'Diseño web a medida',
    description:
      'Creamos sitios modernos, rápidos y adaptables que fortalecen la presencia digital de tu marca.',
  },
  {
    id: 2,
    image: imagen2,
    title: 'Desarrollo de aplicaciones',
    description:
      'Construimos aplicaciones web y móviles centradas en la experiencia del usuario y la eficiencia.',
  },
  {
    id: 3,
    image: imagen3,
    title: 'Identidad de marca',
    description:
      'Definimos una imagen visual coherente que comunica valores, personalidad y propósito empresarial.',
  },
  {
    id: 4,
    image: imagen4,
    title: 'Marketing digital',
    description:
      'Diseñamos campañas estratégicas para atraer clientes potenciales y aumentar la conversión.',
  },
  {
    id: 5,
    image: imagen5,
    title: 'Experiencia de usuario',
    description:
      'Investigamos, prototipamos y validamos interfaces claras, intuitivas y accesibles.',
  },
  {
    id: 6,
    image: imagen6,
    title: 'Fotografía corporativa',
    description:
      'Capturamos imágenes profesionales que refuerzan la credibilidad y el relato de tu organización.',
  },
  {
    id: 7,
    image: imagen7,
    title: 'Comercio electrónico',
    description:
      'Implementamos tiendas en línea seguras, atractivas y optimizadas para vender todos los días.',
  },
  {
    id: 8,
    image: imagen8,
    title: 'Automatización de procesos',
    description:
      'Integramos herramientas digitales que reducen tareas repetitivas y mejoran la productividad.',
  },
  {
    id: 9,
    image: imagen9,
    title: 'Analítica y métricas',
    description:
      'Medimos el desempeño digital para tomar decisiones basadas en datos reales del negocio.',
  },
  {
    id: 10,
    image: imagen10,
    title: 'Soporte y acompañamiento',
    description:
      'Acompañamos cada proyecto con soporte continuo, capacitación y mejora permanente.',
  },
]

export default function Carousel() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const totalSlides = slides.length
  const currentSlide = slides[currentIndex]

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev === 0 ? totalSlides - 1 : prev - 1))
  }, [totalSlides])

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev === totalSlides - 1 ? 0 : prev + 1))
  }, [totalSlides])

  useEffect(() => {
    if (paused) return undefined
    const timer = window.setInterval(goToNext, 6500)
    return () => window.clearInterval(timer)
  }, [paused, goToNext])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'ArrowLeft') goToPrevious()
      if (event.key === 'ArrowRight') goToNext()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goToPrevious, goToNext])

  return (
    <section
      className="mx-auto max-w-6xl"
      aria-roledescription="carrusel"
      aria-label="Servicios Norte Digital"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative overflow-hidden rounded-[2rem] bg-navy shadow-xl">
        <img
          key={currentSlide.id}
          src={currentSlide.image}
          alt={currentSlide.title}
          className="h-[22rem] w-full object-cover sm:h-[28rem] lg:h-[34rem]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-8">
          <p className="text-xs font-semibold tracking-[0.2em] text-sky-200">
            {String(currentIndex + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{currentSlide.title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-sky-50 sm:text-base">{currentSlide.description}</p>
        </div>
        <button
          type="button"
          onClick={goToPrevious}
          aria-label="Imagen anterior"
          className="absolute top-1/2 left-3 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-2xl text-ink shadow"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={goToNext}
          aria-label="Imagen siguiente"
          className="absolute top-1/2 right-3 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-2xl text-ink shadow"
        >
          ›
        </button>
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Indicadores del carrusel">
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={index === currentIndex}
            aria-label={`Ir a la imagen ${index + 1}: ${slide.title}`}
            onClick={() => setCurrentIndex(index)}
            className={`h-2.5 rounded-full transition-all ${
              index === currentIndex ? 'w-8 bg-accent' : 'w-2.5 bg-slate-300'
            }`}
          />
        ))}
      </div>
    </section>
  )
}
