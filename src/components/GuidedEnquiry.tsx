import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { EnquiryForm } from './EnquiryForm'

type GuidedEnquiryTriggerProps = {
  children: ReactNode
  className: string
}

export function GuidedEnquiryTrigger({ children, className }: GuidedEnquiryTriggerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const headingId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  return (
    <>
      <button className={className} onClick={() => setIsOpen(true)} type="button">
        {children}
      </button>
      <dialog
        aria-labelledby={headingId}
        className="guided-enquiry-dialog"
        onCancel={(event) => {
          event.preventDefault()
          setIsOpen(false)
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) setIsOpen(false)
        }}
        onClose={() => setIsOpen(false)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            event.stopPropagation()
            setIsOpen(false)
          }
        }}
        ref={dialogRef}
      >
        <div className="guided-enquiry-dialog-header">
          <div>
            <p className="eyebrow">GUIDED PROJECT ENQUIRY</p>
            <h2 id={headingId}>Let’s talk about your project.</h2>
            <p>Answer a few short questions. You can review your enquiry before opening a WhatsApp draft.</p>
          </div>
          <button
            aria-label="Close guided enquiry"
            className="guided-enquiry-close"
            onClick={() => setIsOpen(false)}
            type="button"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        {isOpen && <EnquiryForm />}
      </dialog>
    </>
  )
}
