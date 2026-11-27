import { useEffect, useRef } from 'react'

export default function Modal({ title, onClose, children, size = 'md' }) {
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onCloseRef.current()
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/60 p-3 sm:items-center sm:p-6"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={`max-h-[92svh] w-full overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7 ${
          size === 'lg' ? 'max-w-3xl' : 'max-w-lg'
        }`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id="modal-title" className="font-display text-2xl font-bold text-ink">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mist text-xl text-ink"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
