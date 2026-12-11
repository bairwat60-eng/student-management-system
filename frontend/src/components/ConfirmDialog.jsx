import { AlertTriangle, X } from 'lucide-react'

export default function ConfirmDialog({ title, description, confirmLabel = 'Delete student', busy = false, onCancel, onConfirm }) {
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && !busy && onCancel()}>
      <section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="dialog-title" aria-describedby="dialog-description">
        <button className="dialog-close" aria-label="Close dialog" onClick={onCancel} disabled={busy}><X size={18} /></button>
        <span className="dialog-icon"><AlertTriangle size={21} /></span><h2 id="dialog-title">{title}</h2><p id="dialog-description">{description}</p>
        <div className="dialog-actions"><button className="secondary-button" onClick={onCancel} disabled={busy}>Cancel</button><button className="danger-button" onClick={onConfirm} disabled={busy}>{busy ? 'Deleting…' : confirmLabel}</button></div>
      </section>
    </div>
  )
}
