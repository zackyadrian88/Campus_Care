import React from 'react'
import { FileText } from 'lucide-react'

export default function EmptyState({
  icon: Icon = FileText,
  title,
  description,
  action = null,
  style = undefined
}) {
  return (
    <div className="empty-state-card" style={style}>
      {Icon && <Icon size={48} className="empty-state-icon" />}
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  )
}
