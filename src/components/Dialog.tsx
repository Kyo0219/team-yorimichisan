import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

type DialogProps = {
  title: string
  close: () => void
  children: ReactNode
  className?: string
}

export function Dialog({ title, close, children, className = '' }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} className={`dialog ${className}`} aria-label={title}
      onCancel={e => { e.preventDefault(); close() }}
      onClick={e => { if (e.target === e.currentTarget) close() }}>
      <div className="dialog-content">
        <div className="close-row">
          <button className="icon-button close" aria-label="閉じる" onClick={close}><X /></button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function External({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
}
