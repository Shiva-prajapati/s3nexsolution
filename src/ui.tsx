import { useEffect, useRef, type ReactNode } from 'react'
import { ArrowUpRight, X } from 'lucide-react'

export const external = { target: '_blank', rel: 'noopener noreferrer' }
export function Brand() {
  return (
    <a className="brand" href="#home" aria-label="S3NEX Technologies home">
      <img alt="" src="./mark.svg" width="50" height="45" />
      <span>
        <img alt="S3NEX" src="./wordmark.svg" width="111" height="18" />
        <span>TECHNOLOGIES</span>
      </span>
    </a>
  )
}
export function Start({
  onClick,
  children = 'Start a Project',
  subtle = false,
}: {
  onClick: () => void
  children?: ReactNode
  subtle?: boolean
}) {
  return (
    <button className={'button ' + (subtle ? 'subtle' : 'primary')} onClick={onClick}>
      {children}
      <ArrowUpRight size={18} />
    </button>
  )
}
export function Modal({
  title,
  children,
  close,
}: {
  title: string
  children: ReactNode
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    document.documentElement.classList.add('modal-open')
    return () => {
      d.close()
      document.documentElement.classList.remove('modal-open')
    }
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-label={title}
      onClick={(e) => {
        if (e.currentTarget === e.target) close()
      }}
    >
      <div className="modal-inner">
        <button className="circle close" aria-label="Close dialog" onClick={close}>
          <X size={19} />
        </button>
        <h2>{title}</h2>
        {children}
      </div>
    </dialog>
  )
}

export function ProductPhoto({ index, name }: { index: number; name: string }) {
  return (
    <div
      className="product-photo"
      role="img"
      aria-label={name}
      style={{ backgroundPosition: (index % 3) * 50 + '% ' + Math.floor(index / 3) * 100 + '%' }}
    />
  )
}
export const money = (v: number) => '₹' + v.toLocaleString('en-IN')
export const pad = (n: number) => String(n).padStart(2, '0')
