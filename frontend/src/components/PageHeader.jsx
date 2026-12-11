import { ArrowLeft, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function PageHeader({ eyebrow, title, description, action, backTo }) {
  return (
    <div className="page-heading">
      <div>
        {backTo && <Link className="back-link" to={backTo}><ArrowLeft size={15} /> Back</Link>}
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="subtitle">{description}</p>}
      </div>
      {action && <Link className="primary-button" to={action.to}><Plus size={17} />{action.label}</Link>}
    </div>
  )
}
