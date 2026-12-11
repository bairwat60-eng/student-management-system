import { AlertCircle, RotateCw } from 'lucide-react'

export default function ErrorState({ message, onRetry }) {
  return <div className="error-state" role="alert"><span className="error-icon"><AlertCircle size={20} /></span><div>
    <strong>We couldn’t load this information</strong><p>{message}</p>{onRetry && <button className="text-button" onClick={onRetry}><RotateCw size={14} /> Try again</button>}
  </div></div>
}
