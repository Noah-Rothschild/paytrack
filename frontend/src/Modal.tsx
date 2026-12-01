import { useEffect, useRef, type ReactNode } from "react"
import "./Modal.css"

type Props = {
  title: string
  onClose: () => void
  children: ReactNode
}

export function Modal({ title, onClose, children }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) {
      dialog.showModal()
    }
  }, [])

  return (
    <dialog ref={dialogRef} aria-label={title} onClose={onClose}>
      {children}
    </dialog>
  )
}