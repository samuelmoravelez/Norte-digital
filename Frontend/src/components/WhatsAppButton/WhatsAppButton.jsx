import { site } from '../../config/site'

export default function WhatsAppButton() {
  const href = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent('Hola Norte Digital, quiero información sobre sus servicios.')}`

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Escribir por WhatsApp"
      className="fixed right-4 bottom-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg shadow-emerald-900/20 transition hover:scale-105"
    >
      <svg viewBox="0 0 32 32" className="h-6 w-6 fill-current" aria-hidden="true">
        <path d="M16.01 3C9.4 3 4.03 8.37 4.03 14.98c0 2.11.55 4.17 1.6 5.99L4 29l8.22-1.58a11.9 11.9 0 0 0 3.79.61h.01c6.61 0 11.98-5.37 11.98-11.98C27.99 8.37 22.62 3 16.01 3zm6.95 17.02c-.29.82-1.7 1.57-2.35 1.67-.6.09-1.36.13-2.2-.14-.5-.16-1.15-.38-1.98-.74-3.49-1.51-5.76-5.02-5.94-5.26-.17-.23-1.42-1.89-1.42-3.61s.9-2.56 1.22-2.91c.29-.32.77-.47 1.23-.47h.88c.28 0 .66-.05.99.76.36.87 1.22 2.99 1.33 3.21.1.21.17.46.03.74-.13.27-.2.44-.39.68-.19.23-.4.52-.57.7-.19.19-.39.4-.17.77.23.38 1.01 1.66 2.16 2.69 1.49 1.32 2.74 1.73 3.13 1.93.39.19.62.16.85-.1.23-.26.99-1.15 1.25-1.55.26-.39.53-.32.88-.19.36.13 2.27 1.07 2.66 1.26.39.2.65.29.74.45.1.16.1.94-.19 1.76z" />
      </svg>
    </a>
  )
}
